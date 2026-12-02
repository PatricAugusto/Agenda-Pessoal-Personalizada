import { formatDateKey, parseDateKey } from './appointments';
import type { Todo } from './todos';

export interface TodoDayInsight {
  date: string;
  label: string;
  total: number;
  completed: number;
  completionPercent: number;
}

export interface RepeatedTodoInsight {
  title: string;
  total: number;
  completed: number;
  completionPercent: number;
}

export interface TodoHistoryInsights {
  total: number;
  completed: number;
  pending: number;
  completionPercent: number | null;
  activeDays: number;
  recentDays: TodoDayInsight[];
  repeatedTasks: RepeatedTodoInsight[];
  recommendation: {
    title: string;
    detail: string;
  };
}

export function calculateTodoHistoryInsights(
  todos: readonly Todo[],
  today: Date,
): TodoHistoryInsights {
  const firstDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 29,
  );
  const firstDayKey = formatDateKey(firstDay);
  const todayKey = formatDateKey(today);
  const dayGroups = new Map<string, TodoDayInsight>();
  const taskGroups = new Map<string, RepeatedTodoInsight>();
  let total = 0;
  let completed = 0;

  for (const todo of todos) {
    if (todo.date < firstDayKey || todo.date > todayKey) {
      continue;
    }

    const parsedDate = parseDateKey(todo.date);
    if (!parsedDate) {
      continue;
    }

    const day = dayGroups.get(todo.date) ?? {
      date: todo.date,
      label: `${String(parsedDate.getDate()).padStart(2, '0')}/${String(parsedDate.getMonth() + 1).padStart(2, '0')}`,
      total: 0,
      completed: 0,
      completionPercent: 0,
    };
    day.total += 1;
    day.completed += Number(todo.isCompleted);
    day.completionPercent = (day.completed / day.total) * 100;
    dayGroups.set(todo.date, day);

    const task = taskGroups.get(todo.title) ?? {
      title: todo.title,
      total: 0,
      completed: 0,
      completionPercent: 0,
    };
    task.total += 1;
    task.completed += Number(todo.isCompleted);
    task.completionPercent = (task.completed / task.total) * 100;
    taskGroups.set(todo.title, task);

    total += 1;
    completed += Number(todo.isCompleted);
  }

  const completionPercent =
    total > 0 ? (completed / total) * 100 : null;
  let recommendation: TodoHistoryInsights['recommendation'];
  if (total === 0) {
    recommendation = {
      title: 'Comece com uma pequena missão',
      detail:
        'Registre e conclua tarefas no To-do. O painel vai revelar seu ritmo sem confundir dias vazios com tarefas pendentes.',
    };
  } else if (completionPercent !== null && completionPercent < 60) {
    recommendation = {
      title: 'Experimente uma lista mais leve',
      detail: `Você concluiu ${Math.round(completionPercent)}% das tarefas registradas. Escolha poucas prioridades por dia e mova o que não coube para um próximo ciclo.`,
    };
  } else if (completionPercent !== null && completionPercent >= 85) {
    recommendation = {
      title: 'Seu ritmo está consistente',
      detail: `Você concluiu ${Math.round(completionPercent)}% das tarefas. Preserve esse volume antes de adicionar novas metas.`,
    };
  } else {
    recommendation = {
      title: 'Observe o que cabe no seu dia',
      detail: `Você concluiu ${Math.round(completionPercent ?? 0)}% das tarefas. Compare os dias mais cheios e ajuste a lista para manter espaço para pausas.`,
    };
  }

  return {
    total,
    completed,
    pending: total - completed,
    completionPercent,
    activeDays: dayGroups.size,
    recentDays: [...dayGroups.values()]
      .sort((first, second) => second.date.localeCompare(first.date))
      .slice(0, 7)
      .reverse(),
    repeatedTasks: [...taskGroups.values()]
      .filter((task) => task.total > 1)
      .sort(
        (first, second) =>
          second.total - first.total ||
          first.completionPercent - second.completionPercent ||
          first.title.localeCompare(second.title),
      )
      .slice(0, 3),
    recommendation,
  };
}
