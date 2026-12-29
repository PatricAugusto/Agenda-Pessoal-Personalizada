import { useState } from 'react';
import { Check } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppointmentCompletion } from '../../hooks/useAppointmentCompletion';
import { useAppointments } from '../../providers/AppointmentsProvider';
import { usePomodoro } from '../../providers/PomodoroProvider';
import { styles } from '../../styles/pomodoro.styles';
import { BlockButton } from '../ui/BlockButton';

/** Depois de um foco vinculado, oferece concluir o compromisso durante a pausa. */
export function FocusConclusionPrompt() {
  const { phase, target, completedFocusSessions } = usePomodoro();
  const { appointments } = useAppointments();
  const { pendingId, complete } = useAppointmentCompletion();
  const [dismissedSession, setDismissedSession] = useState<number | null>(null);
  const appointment = appointments.find((item) => item.id === target?.id);

  if (
    phase !== 'break' ||
    !appointment ||
    appointment.outcomeStatus !== null ||
    dismissedSession === completedFocusSessions
  ) {
    return null;
  }

  return (
    <View style={styles.conclusionPrompt}>
      <Text style={styles.conclusionQuestion}>
        Concluir “{appointment.title}”?
      </Text>
      <BlockButton
        label="Concluir"
        accessibilityLabel={`Concluir ${appointment.title}`}
        icon={Check}
        disabled={pendingId === appointment.id}
        onPress={() => void complete(appointment)}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => setDismissedSession(completedFocusSessions)}
        style={styles.dismissButton}
      >
        <Text style={styles.dismissText}>Ainda não</Text>
      </Pressable>
    </View>
  );
}
