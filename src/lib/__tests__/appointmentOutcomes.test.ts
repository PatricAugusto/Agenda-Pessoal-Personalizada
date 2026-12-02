import { getExecutedMinutesForOutcome } from '../appointmentOutcomes';
import { makeAppointment } from '../../test/fixtures';

describe('appointment outcome minutes', () => {
  it('uses the planned duration for completed work and zero for undone work', () => {
    const appointment = makeAppointment({
      executedMinutes: 22,
      outcomeStatus: 'partial',
    });

    expect(
      getExecutedMinutesForOutcome(appointment, 'completed', ''),
    ).toBe(60);
    expect(getExecutedMinutesForOutcome(appointment, 'undone', '')).toBe(0);
  });

  it('accepts positive integer partial minutes and rejects invalid values', () => {
    const appointment = makeAppointment();

    expect(
      getExecutedMinutesForOutcome(appointment, 'partial', ' 25 '),
    ).toBe(25);
    expect(getExecutedMinutesForOutcome(appointment, 'partial', '0')).toBeNull();
    expect(getExecutedMinutesForOutcome(appointment, 'partial', '1.5')).toBeNull();
  });
});
