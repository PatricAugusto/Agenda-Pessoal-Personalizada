import { useState } from 'react';
import {
  DateTimePickerAndroid,
  type DateTimePickerChangeEvent,
} from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react-native';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlockButton } from '../components/ui/BlockButton';
import { Panel } from '../components/ui/Panel';
import { ScreenCanvas } from '../components/ui/ScreenCanvas';
import {
  formatDateKey,
  parseDateKey,
  type Appointment,
} from '../lib/appointments';
import { useAppointments } from '../providers/AppointmentsProvider';
import { styles } from '../styles/newAppointment.styles';
import { colors } from '../theme/colors';

type PickerMode = 'date' | 'startTime' | 'endTime';

function atMidnight(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateInputValue(date: Date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function parseDateInput(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    return null;
  }

  const [, day, month, year] = match;
  return parseDateKey(`${year}-${month}-${day}`);
}

function timeInputValue(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function parseTimeInput(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? value : null;
}

function timeFromKey(value: string | null | undefined, fallbackHour: number) {
  const time = new Date();
  const [hours, minutes] = value
    ? value.split(':').map(Number)
    : [fallbackHour, 0];
  time.setHours(hours, minutes, 0, 0);
  return time;
}

// A mesma rota cria (?date=) e edita (?id=) compromissos.
export default function NewAppointmentScreen() {
  const { date: routeDate, id } = useLocalSearchParams<{
    date?: string;
    id?: string;
  }>();
  const { appointments, isLoading } = useAppointments();
  const appointment = appointments.find((item) => item.id === id);

  // O formulário só lê os valores iniciais uma vez, então espera o carregamento.
  if (id && !appointment) {
    return (
      <ScreenCanvas>
        <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
          <View style={styles.content}>
            <Text style={styles.screenTitle}>
              {isLoading ? 'Carregando...' : 'Compromisso não encontrado'}
            </Text>
            <BlockButton
              label="Voltar"
              onPress={() => router.back()}
              style={styles.saveButton}
            />
          </View>
        </SafeAreaView>
      </ScreenCanvas>
    );
  }

  return <AppointmentForm appointment={appointment} routeDate={routeDate} />;
}

function AppointmentForm({
  appointment,
  routeDate,
}: {
  appointment?: Appointment;
  routeDate?: string;
}) {
  const dateKey = appointment?.date ?? routeDate;
  const initialDate =
    typeof dateKey === 'string' ? parseDateKey(dateKey) : null;
  const [selectedDate, setSelectedDate] = useState(() =>
    atMidnight(initialDate ?? new Date()),
  );
  const [selectedStartTime, setSelectedStartTime] = useState(() =>
    timeFromKey(appointment?.time, 9),
  );
  const [selectedEndTime, setSelectedEndTime] = useState(() =>
    timeFromKey(appointment?.endTime, selectedStartTime.getHours() + 1),
  );
  const [dateInput, setDateInput] = useState(() =>
    dateInputValue(atMidnight(initialDate ?? new Date())),
  );
  const [startTimeInput, setStartTimeInput] = useState(() =>
    timeInputValue(selectedStartTime),
  );
  const [endTimeInput, setEndTimeInput] = useState(() =>
    timeInputValue(selectedEndTime),
  );
  const [title, setTitle] = useState(appointment?.title ?? '');
  const [notes, setNotes] = useState(appointment?.notes ?? '');
  const [isMeeting, setIsMeeting] = useState(appointment?.isMeeting ?? false);
  const [pickerMode, setPickerMode] = useState<PickerMode | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { addAppointment, updateAppointment, isLoading } = useAppointments();

  function updateDate(value: Date) {
    const nextDate = atMidnight(value);
    setSelectedDate(nextDate);
    setDateInput(dateInputValue(nextDate));
  }

  function updateStartTime(value: Date) {
    setSelectedStartTime(value);
    setStartTimeInput(timeInputValue(value));
  }

  function updateEndTime(value: Date) {
    setSelectedEndTime(value);
    setEndTimeInput(timeInputValue(value));
  }

  function openPicker(mode: PickerMode) {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value:
          mode === 'date'
            ? selectedDate
            : mode === 'startTime'
              ? selectedStartTime
              : selectedEndTime,
        mode: mode === 'date' ? 'date' : 'time',
        is24Hour: true,
        display: mode === 'date' ? 'calendar' : 'clock',
        onValueChange: (_event, nextValue) => {
          if (mode === 'date') {
            updateDate(nextValue);
          } else if (mode === 'startTime') {
            updateStartTime(nextValue);
          } else {
            updateEndTime(nextValue);
          }
        },
      });
      return;
    }

    setPickerMode(mode);
  }

  function handleNativePickerChange(
    _event: DateTimePickerChangeEvent,
    nextValue: Date,
  ) {
    if (!pickerMode) {
      return;
    }

    if (pickerMode === 'date') {
      updateDate(nextValue);
    } else if (pickerMode === 'startTime') {
      updateStartTime(nextValue);
    } else {
      updateEndTime(nextValue);
    }
  }

  async function handleSave() {
    const cleanTitle = title.trim();
    const appointmentDate =
      Platform.OS === 'web' ? parseDateInput(dateInput) : selectedDate;
    const appointmentTime =
      Platform.OS === 'web'
        ? parseTimeInput(startTimeInput)
        : timeInputValue(selectedStartTime);
    const appointmentEndTime =
      Platform.OS === 'web'
        ? parseTimeInput(endTimeInput)
        : timeInputValue(selectedEndTime);

    if (!cleanTitle) {
      setFormError('Informe um título para o compromisso.');
      return;
    }
    if (!appointmentDate) {
      setFormError('Use uma data válida no formato DD/MM/AAAA.');
      return;
    }
    if (!appointmentTime) {
      setFormError('Use um horário inicial válido no formato HH:MM.');
      return;
    }
    if (!appointmentEndTime) {
      setFormError('Use um horário final válido no formato HH:MM.');
      return;
    }
    if (appointmentEndTime <= appointmentTime) {
      setFormError('O horário final deve ser posterior ao inicial.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    try {
      const input = {
        title: cleanTitle,
        date: formatDateKey(appointmentDate),
        time: appointmentTime,
        endTime: appointmentEndTime,
        notes: notes.trim() || null,
        isMeeting,
      };
      if (appointment) {
        await updateAppointment(appointment.id, input);
      } else {
        await addAppointment(input);
      }
      router.back();
    } catch (error) {
      console.error('Não foi possível salvar o compromisso.', error);
      setFormError('Não foi possível salvar. Tente novamente.');
      setIsSaving(false);
    }
  }

  return (
    <ScreenCanvas>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboardAvoiding}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar ao calendário"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <ChevronLeft color={colors.text} size={20} />
            </Pressable>
            <View style={styles.headerTitle}>
              <Text style={styles.screenTitle}>
                {appointment ? 'Editar compromisso' : 'Novo compromisso'}
              </Text>
            </View>
          </View>

          <View>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Título</Text>
              <TextInput
                accessibilityLabel="Título do compromisso"
                autoCapitalize="sentences"
                maxLength={80}
                onChangeText={setTitle}
                placeholder="Ex.: Reunião de projeto"
                placeholderTextColor={colors.textMuted}
                returnKeyType="next"
                style={styles.textInput}
                value={title}
              />
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Data</Text>
              {Platform.OS === 'web' ? (
                <TextInput
                  accessibilityLabel="Data do compromisso"
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                  onChangeText={(value) => {
                    setDateInput(value);
                    const parsedDate = parseDateInput(value);
                    if (parsedDate) {
                      setSelectedDate(parsedDate);
                    }
                  }}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor={colors.textMuted}
                  style={styles.textInput}
                  value={dateInput}
                />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openPicker('date')}
                  style={({ pressed }) => [
                    styles.pickerField,
                    pressed && styles.pressed,
                  ]}
                >
                  <CalendarDays color={colors.accent} size={17} />
                  <Text style={styles.pickerFieldText}>
                    {new Intl.DateTimeFormat('pt-BR').format(selectedDate)}
                  </Text>
                  <ChevronRight color={colors.textMuted} size={16} />
                </Pressable>
              )}
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldRow}>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.fieldLabel}>Início</Text>
                {Platform.OS === 'web' ? (
                  <TextInput
                    accessibilityLabel="Horário inicial do compromisso"
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    onChangeText={(value) => {
                      setStartTimeInput(value);
                      if (parseTimeInput(value)) {
                        const [hours, minutes] = value.split(':').map(Number);
                        const nextTime = new Date(selectedStartTime);
                        nextTime.setHours(hours, minutes, 0, 0);
                        setSelectedStartTime(nextTime);
                      }
                    }}
                    placeholder="HH:MM"
                    placeholderTextColor={colors.textMuted}
                    style={styles.textInput}
                    value={startTimeInput}
                  />
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openPicker('startTime')}
                    style={({ pressed }) => [
                      styles.pickerField,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Clock3 color={colors.accent} size={17} />
                    <Text style={styles.pickerFieldText}>
                      {timeInputValue(selectedStartTime)}
                    </Text>
                    <ChevronRight color={colors.textMuted} size={16} />
                  </Pressable>
                )}
              </View>

              <View style={[styles.fieldGroup, styles.halfField, styles.rightField]}>
                <Text style={styles.fieldLabel}>Fim</Text>
                {Platform.OS === 'web' ? (
                  <TextInput
                    accessibilityLabel="Horário final do compromisso"
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    onChangeText={(value) => {
                      setEndTimeInput(value);
                      if (parseTimeInput(value)) {
                        const [hours, minutes] = value.split(':').map(Number);
                        const nextTime = new Date(selectedEndTime);
                        nextTime.setHours(hours, minutes, 0, 0);
                        setSelectedEndTime(nextTime);
                      }
                    }}
                    placeholder="HH:MM"
                    placeholderTextColor={colors.textMuted}
                    style={styles.textInput}
                    value={endTimeInput}
                  />
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openPicker('endTime')}
                    style={({ pressed }) => [
                      styles.pickerField,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Clock3 color={colors.accent} size={17} />
                    <Text style={styles.pickerFieldText}>
                      {timeInputValue(selectedEndTime)}
                    </Text>
                    <ChevronRight color={colors.textMuted} size={16} />
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldGroup}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isMeeting }}
                onPress={() => setIsMeeting((current) => !current)}
                style={({ pressed }) => [
                  styles.meetingToggle,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.meetingCheckbox,
                    isMeeting && styles.meetingCheckboxActive,
                  ]}
                >
                  {isMeeting ? <Check color={colors.accentInk} size={13} /> : null}
                </View>
                <View style={styles.meetingToggleCopy}>
                  <Text style={styles.meetingToggleTitle}>Conta como reunião</Text>
                </View>
              </Pressable>
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Observações (opcional)</Text>
              <TextInput
                accessibilityLabel="Observações do compromisso"
                maxLength={240}
                multiline
                onChangeText={setNotes}
                placeholder="Adicione detalhes que queira lembrar..."
                placeholderTextColor={colors.textMuted}
                style={[styles.textInput, styles.notesInput]}
                textAlignVertical="top"
                value={notes}
              />
            </View>
          </View>

          {Platform.OS === 'ios' && pickerMode ? (
            <Panel style={styles.iosPickerCard}>
              <DateTimePicker
                display="spinner"
                is24Hour
                mode={pickerMode === 'date' ? 'date' : 'time'}
                onValueChange={handleNativePickerChange}
                value={
                  pickerMode === 'date'
                    ? selectedDate
                    : pickerMode === 'startTime'
                      ? selectedStartTime
                      : selectedEndTime
                }
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => setPickerMode(null)}
                style={({ pressed }) => [styles.pickerDoneButton, pressed && styles.pressed]}
              >
                <Text style={styles.pickerDoneText}>Concluir</Text>
              </Pressable>
            </Panel>
          ) : null}

          {formError ? (
            <Text accessibilityRole="alert" style={styles.formError}>
              {formError}
            </Text>
          ) : null}

          <BlockButton
            label={
              isLoading
                ? 'Carregando agenda...'
                : isSaving
                  ? 'Salvando...'
                  : appointment
                    ? 'Salvar alterações'
                    : 'Salvar compromisso'
            }
            disabled={isLoading || isSaving}
            onPress={() => void handleSave()}
            style={styles.saveButton}
          />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenCanvas>
  );
}
