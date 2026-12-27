import type { SQLiteDatabase } from 'expo-sqlite';
import { formatDateKey, parseDateKey } from './appointments';

export interface Todo {
  id: string;
  title: string;
  date: string;
  isCompleted: boolean;
  createdAt: number;
}

export interface TodoTemplate {
  id: string;
  title: string;
  isActive: boolean;
  createdAt: number;
}

interface TodoRow extends Omit<Todo, 'isCompleted'> {
  isCompleted: number;
}

interface TodoTemplateRow extends Omit<TodoTemplate, 'isActive'> {
  isActive: number;
}

const maximumTodoTitleLength = 120;
export const todoHistoryDays = 30;

function normalizeTitle(title: string) {
  const normalizedTitle = title.trim();
  if (!normalizedTitle) {
    throw new Error('Digite uma tarefa antes de adicionar.');
  }
  if (normalizedTitle.length > maximumTodoTitleLength) {
    throw new Error('A tarefa deve ter no máximo 120 caracteres.');
  }
  return normalizedTitle;
}

export async function getTodosForDate(db: SQLiteDatabase, date: string) {
  if (!parseDateKey(date)) {
    throw new Error('A data informada para as tarefas é inválida.');
  }

  const rows = await db.getAllAsync<TodoRow>(
    `SELECT id, title, date, is_completed AS isCompleted, created_at AS createdAt
     FROM todos
     WHERE date = ?
     ORDER BY is_completed, created_at, id`,
    date,
  );

  return rows.map((row) => ({ ...row, isCompleted: row.isCompleted === 1 }));
}

export async function getTodoHistory(
  db: SQLiteDatabase,
  throughDate: string,
) {
  const parsedDate = parseDateKey(throughDate);
  if (!parsedDate) {
    throw new Error('A data informada para o histórico é inválida.');
  }

  const firstDay = new Date(parsedDate);
  firstDay.setDate(firstDay.getDate() - todoHistoryDays + 1);
  const rows = await db.getAllAsync<TodoRow>(
    `SELECT id, title, date, is_completed AS isCompleted, created_at AS createdAt
     FROM todos
     WHERE date >= ? AND date <= ?
     ORDER BY date, created_at, id`,
    formatDateKey(firstDay),
    throughDate,
  );
  return rows.map((row) => ({ ...row, isCompleted: row.isCompleted === 1 }));
}

export async function getTodoTemplates(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<TodoTemplateRow>(
    `SELECT id, title, is_active AS isActive, created_at AS createdAt
     FROM todo_templates
     ORDER BY is_active DESC, created_at, id`,
  );
  return rows.map((row) => ({ ...row, isActive: row.isActive === 1 }));
}

export async function insertTodoTemplate(db: SQLiteDatabase, title: string) {
  const normalizedTitle = normalizeTitle(title);
  const createdAt = Date.now();
  const template: TodoTemplate = {
    id: `${createdAt.toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    title: normalizedTitle,
    isActive: true,
    createdAt,
  };

  await db.runAsync(
    `INSERT INTO todo_templates (id, title, is_active, created_at)
     VALUES (?, ?, ?, ?)`,
    template.id,
    template.title,
    1,
    template.createdAt,
  );
  return template;
}

export async function updateTodoTemplate(
  db: SQLiteDatabase,
  templateId: string,
  title: string,
  today: string,
) {
  const normalizedTitle = normalizeTitle(title);
  if (!parseDateKey(today)) {
    throw new Error('A data informada para a tarefa é inválida.');
  }

  const result = await db.runAsync(
    'UPDATE todo_templates SET title = ? WHERE id = ?',
    normalizedTitle,
    templateId,
  );
  if (result.changes === 0) {
    throw new Error('A rotina diária não foi encontrada.');
  }

  await db.runAsync(
    `UPDATE todos
     SET title = ?
     WHERE template_id = ? AND date >= ? AND is_completed = 0`,
    normalizedTitle,
    templateId,
    today,
  );
}

// Mantém no histórico os dias anteriores e o que já foi concluído.
export async function deleteTodoTemplate(
  db: SQLiteDatabase,
  templateId: string,
  today: string,
) {
  if (!parseDateKey(today)) {
    throw new Error('A data informada para a tarefa é inválida.');
  }

  const result = await db.runAsync(
    'DELETE FROM todo_templates WHERE id = ?',
    templateId,
  );
  if (result.changes === 0) {
    throw new Error('A rotina diária não foi encontrada.');
  }

  await db.runAsync(
    `DELETE FROM todos
     WHERE template_id = ? AND date >= ? AND is_completed = 0`,
    templateId,
    today,
  );
  await db.runAsync(
    'DELETE FROM todo_template_skips WHERE template_id = ?',
    templateId,
  );
}

export async function setTodoTemplateActive(
  db: SQLiteDatabase,
  templateId: string,
  isActive: boolean,
) {
  const result = await db.runAsync(
    'UPDATE todo_templates SET is_active = ? WHERE id = ?',
    isActive ? 1 : 0,
    templateId,
  );
  if (result.changes === 0) {
    throw new Error('A rotina diária não foi encontrada.');
  }
}

export async function createTodoFromTemplate(
  db: SQLiteDatabase,
  template: TodoTemplate,
  date: string,
) {
  if (!parseDateKey(date)) {
    throw new Error('A data informada para a tarefa é inválida.');
  }
  const id = `routine-${template.id}-${date}`;
  const createdAt = Date.now();

  await db.runAsync(
    `INSERT OR IGNORE INTO todos
       (id, title, date, is_completed, created_at, template_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    template.title,
    date,
    0,
    createdAt,
    template.id,
  );

  const row = await db.getFirstAsync<TodoRow>(
    `SELECT id, title, date, is_completed AS isCompleted, created_at AS createdAt
     FROM todos
     WHERE template_id = ? AND date = ?`,
    template.id,
    date,
  );
  if (!row) {
    throw new Error('Não foi possível criar a tarefa da rotina diária.');
  }

  return { ...row, isCompleted: row.isCompleted === 1 };
}

export async function ensureTodoTemplatesForDate(
  db: SQLiteDatabase,
  date: string,
) {
  if (!parseDateKey(date)) {
    throw new Error('A data informada para as tarefas é inválida.');
  }
  if (date < formatDateKey(new Date())) {
    return;
  }

  const templates = await db.getAllAsync<TodoTemplateRow>(
    `SELECT id, title, is_active AS isActive, created_at AS createdAt
     FROM todo_templates
     WHERE is_active = 1
       AND id NOT IN (SELECT template_id FROM todo_template_skips WHERE date = ?)`,
    date,
  );
  for (const row of templates) {
    await createTodoFromTemplate(
      db,
      { ...row, isActive: row.isActive === 1 },
      date,
    );
  }
}

export async function insertTodo(
  db: SQLiteDatabase,
  title: string,
  date: string,
) {
  const normalizedTitle = normalizeTitle(title);
  if (!parseDateKey(date)) {
    throw new Error('A data informada para a tarefa é inválida.');
  }

  const createdAt = Date.now();
  const todo: Todo = {
    id: `${createdAt.toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    title: normalizedTitle,
    date,
    isCompleted: false,
    createdAt,
  };

  await db.runAsync(
    `INSERT INTO todos (id, title, date, is_completed, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    todo.id,
    todo.title,
    todo.date,
    0,
    todo.createdAt,
  );

  return todo;
}

export async function updateTodoCompletion(
  db: SQLiteDatabase,
  todoId: string,
  isCompleted: boolean,
) {
  const result = await db.runAsync(
    'UPDATE todos SET is_completed = ? WHERE id = ?',
    isCompleted ? 1 : 0,
    todoId,
  );
  if (result.changes === 0) {
    throw new Error('A tarefa não foi encontrada.');
  }
}

export async function updateTodoTitle(
  db: SQLiteDatabase,
  todoId: string,
  title: string,
) {
  const result = await db.runAsync(
    'UPDATE todos SET title = ? WHERE id = ?',
    normalizeTitle(title),
    todoId,
  );
  if (result.changes === 0) {
    throw new Error('A tarefa não foi encontrada.');
  }
}

export async function deleteTodo(db: SQLiteDatabase, todoId: string) {
  // Lembra o dia excluído para a rotina não recriar a tarefa.
  await db.runAsync(
    `INSERT OR IGNORE INTO todo_template_skips (template_id, date)
     SELECT template_id, date FROM todos
     WHERE id = ? AND template_id IS NOT NULL`,
    todoId,
  );
  const result = await db.runAsync('DELETE FROM todos WHERE id = ?', todoId);
  if (result.changes === 0) {
    throw new Error('A tarefa não foi encontrada.');
  }
}
