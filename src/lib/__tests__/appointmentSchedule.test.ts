import { makeAppointment } from '../../test/fixtures';
import { findNextAppointment } from '../appointmentSchedule';

const now = new Date(2026, 10, 18, 8, 0);
const date = '2026-11-18';

describe('findNextAppointment', () => {
  it('skips appointments that were already reviewed', () => {
    const next = makeAppointment({ id: 'next', date, time: '13:00', endTime: '14:00' });
    const completed = makeAppointment({
      id: 'completed',
      date,
      time: '09:00',
      outcomeStatus: 'completed',
      executedMinutes: 60,
    });

    expect(findNextAppointment([next, completed], now)).toBe(next);
  });

  it('ignores other days and appointments that already ended', () => {
    const past = makeAppointment({ date, time: '06:00', endTime: '07:00' });
    const tomorrow = makeAppointment({ date: '2026-11-19' });

    expect(findNextAppointment([past, tomorrow], now)).toBeUndefined();
  });
});
