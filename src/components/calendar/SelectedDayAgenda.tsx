import { useState } from 'react';
import { router } from 'expo-router';
import { CircleCheck, Pencil, RotateCcw, Timer, Trash2 } from 'lucide-react-native';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { useAppointmentCompletion } from '../../hooks/useAppointmentCompletion';
import type { Appointment } from '../../lib/appointments';
import { useAppointments } from '../../providers/AppointmentsProvider';
import { usePager } from '../../providers/PagerProvider';
import { usePomodoro } from '../../providers/PomodoroProvider';
import { styles } from '../../styles/calendar.styles';
import { colors } from '../../theme/colors';
import { calendarDateKey } from './calendarUtils';

export function SelectedDayAgenda({
  date,
  appointments,
  isLoading,
  loadError,
  onRetry,
}: {
  date: Date;
  appointments: Appointment[];
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
}) {
  const { deleteAppointment } = useAppointments();
  const { pendingId, complete, reopen } = useAppointmentCompletion();
  const { startFocus, isSettingsLoading } = usePomodoro();
  const { goToPage } = usePager();
  const [openId, setOpenId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const selectedDayLabel = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  const dayAppointments = appointments
    .filter((appointment) => appointment.date === calendarDateKey(date))
    .sort((first, second) => first.time.localeCompare(second.time));

  async function removeAppointment(appointment: Appointment) {
    setDeletingId(appointment.id);
    try {
      await deleteAppointment(appointment.id);
    } catch (error) {
      console.error('Não foi possível apagar o compromisso.', error);
      if (Platform.OS === 'web') {
        globalThis.alert('Não foi possível apagar o compromisso. Tente novamente.');
      } else {
        Alert.alert('Erro', 'Não foi possível apagar o compromisso.');
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function toggleCompletion(appointment: Appointment) {
    const isCompleted = appointment.outcomeStatus === 'completed';
    const succeeded = await (isCompleted ? reopen : complete)(appointment);
    if (succeeded) {
      setOpenId(null);
    }
  }

  function confirmAppointmentRemoval(appointment: Appointment) {
    if (Platform.OS === 'web') {
      if (globalThis.confirm(`Apagar "${appointment.title}"?`)) {
        void removeAppointment(appointment);
      }
      return;
    }

    Alert.alert(
      'Apagar compromisso',
      `Deseja apagar "${appointment.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => void removeAppointment(appointment),
        },
      ],
    );
  }

  return (
    <View style={styles.agenda}>
      <Text style={styles.agendaDate}>{selectedDayLabel}</Text>

      {loadError ? (
        <>
          <Text style={styles.errorText}>{loadError}</Text>
          <Pressable accessibilityRole="button" onPress={onRetry}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        </>
      ) : isLoading ? (
        <Text style={styles.message}>Carregando compromissos...</Text>
      ) : dayAppointments.length === 0 ? (
        <Text style={styles.message}>Dia livre</Text>
      ) : (
        dayAppointments.map((appointment) => {
          const isOpen = openId === appointment.id;
          const isCompleted = appointment.outcomeStatus === 'completed';
          const isPending = pendingId === appointment.id;
          const CompletionIcon = isCompleted ? RotateCcw : CircleCheck;

          return (
            <View key={appointment.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${appointment.title}, ${appointment.time}${isCompleted ? ', concluído' : ''}`}
                accessibilityState={{ expanded: isOpen }}
                onPress={() => setOpenId(isOpen ? null : appointment.id)}
                style={({ pressed }) => [
                  styles.appointmentRow,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.timeColumn}>
                  <Text style={styles.startTime}>{appointment.time}</Text>
                  {appointment.endTime ? (
                    <Text style={styles.endTime}>{appointment.endTime}</Text>
                  ) : null}
                </View>
                <View style={styles.appointmentDetails}>
                  <Text
                    numberOfLines={2}
                    style={[
                      styles.appointmentTitle,
                      isCompleted && styles.completedTitle,
                    ]}
                  >
                    {appointment.title}
                  </Text>
                  {isCompleted ? (
                    <View style={styles.completedBadge}>
                      <CircleCheck color={colors.accent} size={12} />
                      <Text style={styles.completedBadgeText}>Concluído</Text>
                    </View>
                  ) : null}
                  {appointment.notes ? (
                    <Text numberOfLines={2} style={styles.appointmentNotes}>
                      {appointment.notes}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
              {isOpen ? (
                <View style={styles.appointmentActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${isCompleted ? 'Reabrir' : 'Concluir'} ${appointment.title}`}
                    accessibilityState={{ disabled: isPending }}
                    disabled={isPending}
                    onPress={() => void toggleCompletion(appointment)}
                    style={[
                      styles.action,
                      styles.completeAction,
                      isPending && styles.disabled,
                    ]}
                  >
                    <CompletionIcon color={colors.accent} size={16} />
                    <Text style={styles.completeText}>
                      {isCompleted ? 'Reabrir' : 'Concluir'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Iniciar foco para ${appointment.title}`}
                    disabled={isSettingsLoading}
                    onPress={() => {
                      startFocus({
                        id: appointment.id,
                        title: appointment.title,
                      });
                      goToPage('pomodoro');
                    }}
                    style={[
                      styles.action,
                      styles.focusAction,
                      isSettingsLoading && styles.disabled,
                    ]}
                  >
                    <Timer color={colors.accentInk} size={16} />
                    <Text style={styles.focusText}>Focar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Editar ${appointment.title}`}
                    onPress={() =>
                      router.push({
                        pathname: '/new-appointment',
                        params: { id: appointment.id },
                      })
                    }
                    style={styles.action}
                  >
                    <Pencil color={colors.text} size={16} />
                    <Text style={styles.editText}>Editar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Apagar ${appointment.title}`}
                    disabled={deletingId === appointment.id}
                    onPress={() => confirmAppointmentRemoval(appointment)}
                    style={[
                      styles.action,
                      deletingId === appointment.id && styles.disabled,
                    ]}
                  >
                    <Trash2 color={colors.error} size={16} />
                    <Text style={styles.deleteText}>Apagar</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        })
      )}
    </View>
  );
}
