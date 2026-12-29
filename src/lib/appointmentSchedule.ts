import { formatDateKey, type Appointment } from './appointments';

/** Primeiro compromisso de hoje ainda em aberto e que não terminou. */
export function findNextAppointment(appointments: Appointment[], now: Date) {
  const todayKey = formatDateKey(now);
  const currentTime = now.toTimeString().slice(0, 5);

  return appointments
    .filter(
      (appointment) =>
        appointment.date === todayKey &&
        appointment.outcomeStatus === null &&
        (appointment.endTime ?? appointment.time) >= currentTime,
    )
    .sort((first, second) => first.time.localeCompare(second.time))[0];
}
