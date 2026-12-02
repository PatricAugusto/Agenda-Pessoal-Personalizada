import { calculateTodoHistoryInsights } from '../todoHistory';
import type { Todo } from '../todos';

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 'todo-1',
    title: 'Estudar italiano',
    date: '2026-11-18',
    isCompleted: true,
    createdAt: 1,
    ...overrides,
  };
}

describe('to-do history insights', () => {
  it('summarizes completion by day and repeated task without counting future or old records', () => {
    const insights = calculateTodoHistoryInsights(
      [
        makeTodo({ id: 'today', date: '2026-11-18' }),
        makeTodo({
          id: 'yesterday-pending',
          date: '2026-11-17',
          isCompleted: false,
        }),
        makeTodo({
          id: 'yesterday-done',
          date: '2026-11-17',
          isCompleted: true,
        }),
        makeTodo({ id: 'old', date: '2026-10-01' }),
        makeTodo({ id: 'future', date: '2026-11-19' }),
      ],
      new Date(2026, 10, 18),
    );

    expect(insights).toMatchObject({
      total: 3,
      completed: 2,
      pending: 1,
      completionPercent: (2 / 3) * 100,
      activeDays: 2,
      repeatedTasks: [
        {
          title: 'Estudar italiano',
          total: 3,
          completed: 2,
          completionPercent: (2 / 3) * 100,
        },
      ],
    });
    expect(insights.recentDays.map((day) => day.label)).toEqual([
      '17/11',
      '18/11',
    ]);
  });

  it('offers a clear empty-state recommendation when no tasks exist', () => {
    const insights = calculateTodoHistoryInsights(
      [],
      new Date(2026, 10, 18),
    );

    expect(insights.total).toBe(0);
    expect(insights.completionPercent).toBeNull();
    expect(insights.recommendation.title).toBe(
      'Comece com uma pequena missão',
    );
  });
});
