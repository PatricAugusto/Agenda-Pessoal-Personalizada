import type { SQLiteDatabase } from 'expo-sqlite';
import {
  deleteTodo,
  getTodosForDate,
  insertTodo,
  updateTodoCompletion,
} from '../todos';
import { initializeDatabase } from '../appointments';

function makeDatabase() {
  return {
    getAllAsync: jest.fn(),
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
      expect.stringContaining('PRAGMA user_version = 4'),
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
      2,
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
