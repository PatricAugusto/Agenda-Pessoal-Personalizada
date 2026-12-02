import type { Appointment, AppointmentOutcome } from './appointments';
import { plannedMinutesForAppointment } from './productivityMetrics';

export function getExecutedMinutesForOutcome(
  appointment: Appointment,
  outcome: AppointmentOutcome,
  partialMinutesInput: string,
) {
  if (outcome === 'completed') {
    return plannedMinutesForAppointment(appointment);
  }
  if (outcome === 'undone') {
    return 0;
  }

  const minutesText = partialMinutesInput.trim();
  const parsedMinutes = /^\d+$/.test(minutesText)
    ? Number(minutesText)
    : Number.NaN;
  return Number.isSafeInteger(parsedMinutes) && parsedMinutes > 0
    ? parsedMinutes
    : null;
}
