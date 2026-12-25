import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { MonthCalendar, WeekCalendar } from './calendar/CalendarViews';
import { SelectedDayAgenda } from './calendar/SelectedDayAgenda';
import {
  addDays,
  atMidnight,
  calendarDateKey,
  calendarModes,
  periodLabel,
  type CalendarMode,
} from './calendar/calendarUtils';
import { useAppointments } from '../providers/AppointmentsProvider';
import { styles } from '../styles/calendar.styles';
import { colors } from '../theme/colors';

export function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(() => atMidnight(new Date()));
  const [mode, setMode] = useState<CalendarMode>('month');
  const {
    appointments,
    isLoading,
    loadError,
    reloadAppointments,
  } = useAppointments();
  const todayKey = calendarDateKey(atMidnight(new Date()));
  const appointmentsByDate = useMemo(() => {
    const counts = new Map<string, number>();
    for (const appointment of appointments) {
      counts.set(appointment.date, (counts.get(appointment.date) ?? 0) + 1);
    }
    return counts;
  }, [appointments]);

  function navigatePeriod(direction: -1 | 1) {
    if (mode === 'day') {
      setSelectedDate(addDays(selectedDate, direction));
      return;
    }

    if (mode === 'week') {
      setSelectedDate(addDays(selectedDate, direction * 7));
      return;
    }

    setSelectedDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth() + direction, 1),
    );
  }

  return (
    <View style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.periodToolbar}>
          <Text numberOfLines={1} style={styles.periodTitle}>
            {periodLabel(selectedDate, mode)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Período anterior"
            onPress={() => navigatePeriod(-1)}
            style={({ pressed }) => [
              styles.arrowButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeft color={colors.text} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próximo período"
            onPress={() => navigatePeriod(1)}
            style={({ pressed }) => [
              styles.arrowButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronRight color={colors.text} size={20} />
          </Pressable>
        </View>

        <View style={styles.modeSelector}>
          {calendarModes.map((item) => {
            const isSelected = mode === item.id;

            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setMode(item.id)}
                style={[
                  styles.modeButton,
                  isSelected && styles.selectedModeButton,
                ]}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    isSelected && styles.selectedModeButtonText,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
          {calendarDateKey(selectedDate) !== todayKey ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedDate(atMidnight(new Date()))}
              style={styles.todayButton}
            >
              <Text style={styles.todayButtonText}>Hoje</Text>
            </Pressable>
          ) : null}
        </View>

        {mode === 'month' ? (
          <MonthCalendar
            selectedDate={selectedDate}
            todayKey={todayKey}
            appointmentsByDate={appointmentsByDate}
            onSelectDate={setSelectedDate}
          />
        ) : null}
        {mode === 'week' ? (
          <WeekCalendar
            selectedDate={selectedDate}
            todayKey={todayKey}
            appointmentsByDate={appointmentsByDate}
            onSelectDate={setSelectedDate}
          />
        ) : null}

        <SelectedDayAgenda
          date={selectedDate}
          appointments={appointments}
          isLoading={isLoading}
          loadError={loadError}
          onRetry={reloadAppointments}
        />
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Agendar compromisso"
        onPress={() =>
          router.push({
            pathname: '/new-appointment',
            params: { date: calendarDateKey(selectedDate) },
          })
        }
        style={({ pressed }) => [
          styles.createButton,
          pressed && styles.pressed,
        ]}
      >
        <Plus color={colors.accentInk} size={28} />
      </Pressable>
    </View>
  );
}
