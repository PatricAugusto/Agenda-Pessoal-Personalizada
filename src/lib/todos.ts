import type { SQLiteDatabase } from 'expo-sqlite';
import { parseDateKey } from './appointments';

export interface Todo {
  id: string;
  title: string;
  date: string;
  isCompleted: boolean;
  createdAt: number;
}

interface TodoRow extends Omit<Todo, 'isCompleted'> {
  isCompleted: number;
}

const maximumTodoTitleLength = 120;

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

export async function insertTodo(
  db: SQLiteDatabase,
  title: string,
  date: string,
) {
  const normalizedTitle = title.trim();
  if (!normalizedTitle) {
    throw new Error('Digite uma tarefa antes de adicionar.');
  }
  if (normalizedTitle.length > maximumTodoTitleLength) {
    throw new Error('A tarefa deve ter no máximo 120 caracteres.');
  }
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

export async function deleteTodo(db: SQLiteDatabase, todoId: string) {
  const result = await db.runAsync('DELETE FROM todos WHERE id = ?', todoId);
  if (result.changes === 0) {
    throw new Error('A tarefa não foi encontrada.');
  }
}
