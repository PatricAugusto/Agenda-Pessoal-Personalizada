import type { SQLiteDatabase } from 'expo-sqlite';
import {
  createTodoFromTemplate,
  deleteTodo,
  deleteTodoTemplate,
  ensureTodoTemplatesForDate,
  getTodoHistory,
  getTodosForDate,
  getTodoTemplates,
  insertTodo,
  insertTodoTemplate,
  setTodoTemplateActive,
  updateTodoCompletion,
  updateTodoTemplate,
} from '../todos';
import { initializeDatabase } from '../appointments';

function makeDatabase() {
  return {
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
  } as unknown as SQLiteDatabase;
}

describe('daily todo persistence', () => {
  it('adds the task table when upgrading an existing version 3 database', async () => {
    const db = {
      getFirstAsync: jest.fn().mockResolvedValue({ user_version: 3 }),
      execAsync: jest.fn().mockResolvedValue(undefined),
    } as unknown as SQLiteDatabase;

    await initializeDatabase(db);

    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS todos'),
    );
    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('PRAGMA user_version = 7'),
    );
  });

  it('creates the daily routine schema when upgrading version 5', async () => {
    const db = {
      getFirstAsync: jest.fn().mockResolvedValue({ user_version: 5 }),
      execAsync: jest.fn().mockResolvedValue(undefined),
    } as unknown as SQLiteDatabase;

    await initializeDatabase(db);

    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS todo_templates'),
    );
    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('PRAGMA user_version = 7'),
    );
  });

  it('loads one date and converts SQLite completion flags to booleans', async () => {
    const db = makeDatabase();
    jest.mocked(db.getAllAsync).mockResolvedValue([
      {
        id: 'todo-1',
        title: 'Ler',
        date: '2026-12-01',
        isCompleted: 1,
        createdAt: 10,
      },
    ]);

    await expect(getTodosForDate(db, '2026-12-01')).resolves.toEqual([
      {
        id: 'todo-1',
        title: 'Ler',
        date: '2026-12-01',
        isCompleted: true,
        createdAt: 10,
      },
    ]);
    expect(db.getAllAsync).toHaveBeenCalledWith(
      expect.stringContaining('WHERE date = ?'),
      '2026-12-01',
    );
    await expect(getTodosForDate(db, '2026-02-30')).rejects.toThrow(
      'A data informada para as tarefas é inválida.',
    );
  });

  it('loads task history for the selected 30-day window', async () => {
    const db = makeDatabase();
    jest.mocked(db.getAllAsync).mockResolvedValue([]);

    await expect(getTodoHistory(db, '2026-12-02')).resolves.toEqual([]);

    expect(db.getAllAsync).toHaveBeenCalledWith(
      expect.stringContaining('WHERE date >= ? AND date <= ?'),
      '2026-11-03',
      '2026-12-02',
    );
    await expect(getTodoHistory(db, '2026-02-30')).rejects.toThrow(
      'A data informada para o histórico é inválida.',
    );
  });

  it('trims and inserts valid titles using parameterized values', async () => {
    const db = makeDatabase();

    const todo = await insertTodo(db, '  Organizar a mesa  ', '2026-12-01');

    expect(todo.title).toBe('Organizar a mesa');
    expect(todo.date).toBe('2026-12-01');
    expect(todo.isCompleted).toBe(false);
    expect(db.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO todos'),
      todo.id,
      'Organizar a mesa',
      '2026-12-01',
      0,
      todo.createdAt,
    );
  });

  it('creates and updates reusable daily task templates', async () => {
    const db = makeDatabase();
    const template = await insertTodoTemplate(db, '  Estudar inglês  ');

    expect(template.title).toBe('Estudar inglês');
    await updateTodoTemplate(db, template.id, 'Estudar italiano', '2026-12-01');
    await setTodoTemplateActive(db, template.id, false);
    expect(db.runAsync).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('INSERT INTO todo_templates'),
      template.id,
      'Estudar inglês',
      1,
      template.createdAt,
    );
    expect(db.runAsync).toHaveBeenNthCalledWith(
      2,
      'UPDATE todo_templates SET title = ? WHERE id = ?',
      'Estudar italiano',
      template.id,
    );
    expect(db.runAsync).toHaveBeenNthCalledWith(
      3,
      expect.stringContaining('date >= ? AND is_completed = 0'),
      'Estudar italiano',
      template.id,
      '2026-12-01',
    );
    expect(db.runAsync).toHaveBeenNthCalledWith(
      4,
      'UPDATE todo_templates SET is_active = ? WHERE id = ?',
      0,
      template.id,
    );
  });

  it('materializes an active routine once per non-past date', async () => {
    const db = makeDatabase();
    const template = {
      id: 'template-1',
      title: 'Estudar italiano',
      isActive: true,
      createdAt: 1,
    };
    const date = '2099-12-01';
    const task = {
      id: `routine-${template.id}-${date}`,
      title: template.title,
      date,
      isCompleted: false,
      createdAt: 2,
    };
    jest.mocked(db.getAllAsync).mockResolvedValue([
      { ...template, isActive: 1 },
    ]);
    jest.mocked(db.getFirstAsync).mockResolvedValue({
      ...task,
      isCompleted: 0,
    });

    await ensureTodoTemplatesForDate(db, date);
    await expect(createTodoFromTemplate(db, template, date)).resolves.toEqual(
      task,
    );
    expect(db.runAsync).toHaveBeenCalledTimes(2);
    expect(db.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT OR IGNORE INTO todos'),
      task.id,
      template.title,
      date,
      0,
      expect.any(Number),
      template.id,
    );
    expect(db.getFirstAsync).toHaveBeenCalledWith(
      expect.stringContaining('WHERE template_id = ? AND date = ?'),
      template.id,
      date,
    );
  });

  it('loads routines and does not backfill dates before today', async () => {
    const db = makeDatabase();
    jest.mocked(db.getAllAsync).mockResolvedValue([
      { id: 'template-1', title: 'Ler', isActive: 1, createdAt: 1 },
    ]);

    await expect(getTodoTemplates(db)).resolves.toEqual([
      { id: 'template-1', title: 'Ler', isActive: true, createdAt: 1 },
    ]);
    await ensureTodoTemplatesForDate(db, '2000-01-01');

    expect(db.getAllAsync).toHaveBeenCalledTimes(1);
    expect(db.runAsync).not.toHaveBeenCalled();
  });

  it('rejects empty or oversized titles without writing to SQLite', async () => {
    const db = makeDatabase();

    await expect(insertTodo(db, '   ', '2026-12-01')).rejects.toThrow(
      'Digite uma tarefa antes de adicionar.',
    );
    await expect(
      insertTodo(db, 'a'.repeat(121), '2026-12-01'),
    ).rejects.toThrow('A tarefa deve ter no máximo 120 caracteres.');
    expect(db.runAsync).not.toHaveBeenCalled();
  });

  it('updates completion and deletes only the requested task', async () => {
    const db = makeDatabase();

    await updateTodoCompletion(db, 'todo-1', true);
    await deleteTodo(db, 'todo-1');

    expect(db.runAsync).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('UPDATE todos SET is_completed = ?'),
      1,
      'todo-1',
    );
    expect(db.runAsync).toHaveBeenNthCalledWith(
      3,
      'DELETE FROM todos WHERE id = ?',
      'todo-1',
    );
  });

  it('reports when a task no longer exists instead of silently succeeding', async () => {
    const db = makeDatabase();
    jest.mocked(db.runAsync).mockResolvedValue({
      changes: 0,
      lastInsertRowId: 0,
    });

    await expect(updateTodoCompletion(db, 'missing', true)).rejects.toThrow(
      'A tarefa não foi encontrada.',
    );
    await expect(deleteTodo(db, 'missing')).rejects.toThrow(
      'A tarefa não foi encontrada.',
    );
  });
});

describe('deleting a daily routine', () => {
  it('removes the routine and only its pending tasks from today on', async () => {
    const db = makeDatabase();

    await deleteTodoTemplate(db, 'template-1', '2026-12-27');

    expect(db.runAsync).toHaveBeenCalledWith(
      'DELETE FROM todo_templates WHERE id = ?',
      'template-1',
    );
    expect(db.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('date >= ? AND is_completed = 0'),
      'template-1',
      '2026-12-27',
    );
  });
});
