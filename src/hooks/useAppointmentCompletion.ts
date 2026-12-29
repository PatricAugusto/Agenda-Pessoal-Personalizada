import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import type { Appointment } from '../lib/appointments';
import { plannedMinutesForAppointment } from '../lib/productivityMetrics';
import { useAppointments } from '../providers/AppointmentsProvider';

function showError(message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert(message);
  } else {
    Alert.alert('Erro', message);
  }
}

/** Conclui e reabre compromissos, com estado de envio e aviso de falha. */
export function useAppointmentCompletion() {
  const { updateAppointmentOutcome, reopenAppointment } = useAppointments();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function run(
    appointmentId: string,
    action: () => Promise<void>,
    errorMessage: string,
  ) {
    setPendingId(appointmentId);
    try {
      await action();
      return true;
    } catch (error) {
      console.error(errorMessage, error);
      showError(errorMessage);
      return false;
    } finally {
      setPendingId(null);
    }
  }

  return {
    pendingId,
    complete: (appointment: Appointment) =>
      run(
        appointment.id,
        () =>
          updateAppointmentOutcome(
            appointment.id,
            'completed',
            plannedMinutesForAppointment(appointment),
          ),
        'Não foi possível concluir o compromisso.',
      ),
    reopen: (appointment: Appointment) =>
      run(
        appointment.id,
        () => reopenAppointment(appointment.id),
        'Não foi possível reabrir o compromisso.',
      ),
  };
}
