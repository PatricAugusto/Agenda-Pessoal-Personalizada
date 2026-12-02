import { calculateDecisionInsights } from '../decisionInsights';
import { makeAppointment } from '../../test/fixtures';

describe('decision insights', () => {
  it('summarizes reviewed outcomes and builds recent-day and weekday patterns', () => {
    const today = new Date(2026, 10, 18);
    const insights = calculateDecisionInsights(
      [
        makeAppointment({
          id: 'completed-1',
          date: '2026-11-18',
          time: '09:00',
          endTime: '10:00',
          outcomeStatus: 'completed',
          executedMinutes: 45,
        }),
        makeAppointment({
          id: 'completed-2',
          date: '2026-11-18',
          time: '10:00',
          endTime: '11:00',
          outcomeStatus: 'completed',
          executedMinutes: 60,
        }),
        makeAppointment({
          id: 'partial',
          date: '2026-11-17',
          time: '09:00',
          endTime: '10:00',
          outcomeStatus: 'partial',
          executedMinutes: 20,
        }),
        makeAppointment({
          id: 'undone',
          date: '2026-11-16',
          time: '09:00',
          endTime: '10:00',
          outcomeStatus: 'undone',
          executedMinutes: 0,
        }),
        makeAppointment({
          id: 'pending',
          date: '2026-11-18',
          time: '11:00',
          endTime: '12:00',
        }),
        makeAppointment({
          id: 'too-old',
          date: '2026-10-01',
          outcomeStatus: 'completed',
        }),
      ],
      today,
    );

    expect(insights).toMatchObject({
      reviewedAppointments: 4,
      reviewedDays: 3,
      completedPercent: 50,
      totalPlannedMinutes: 240,
      totalExecutedMinutes: 125,
    });
    expect(insights.recentDays.map((day) => day.dateKey)).toEqual([
      '2026-11-16',
      '2026-11-17',
      '2026-11-18',
    ]);
    expect(insights.weekdays.map((weekday) => weekday.label)).toEqual([
      'Seg',
      'Ter',
      'Qua',
    ]);
    expect(insights.recommendation.title).toBe('Construa seu histórico');
  });

  it('returns an empty-data recommendation when there are no reviewed appointments', () => {
    const insights = calculateDecisionInsights(
      [makeAppointment({ date: '2026-11-18' })],
      new Date(2026, 10, 18),
    );

    expect(insights.reviewedAppointments).toBe(0);
    expect(insights.recentDays).toEqual([]);
    expect(insights.weekdays).toEqual([]);
    expect(insights.recommendation.title).toBe('Construa seu histórico');
  });
});
