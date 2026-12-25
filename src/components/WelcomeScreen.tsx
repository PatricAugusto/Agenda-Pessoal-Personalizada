import { ArrowUpRight } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { formatDateKey, type Appointment } from '../lib/appointments';
import { useAppointments } from '../providers/AppointmentsProvider';
import { usePager } from '../providers/PagerProvider';
import { styles } from '../styles/welcome.styles';
import { colors } from '../theme/colors';
import { ArkaSigil } from './ArkaSigil';

const slotMinutes = 30;
const slotsPerDay = (24 * 60) / slotMinutes;

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** O dia inteiro em faixas de meia hora: ocupado, livre e o momento atual. */
function DayBarcode({
  appointments,
  nowMinutes,
}: {
  appointments: Appointment[];
  nowMinutes: number;
}) {
  const ranges = appointments.map((appointment) => {
    const start = toMinutes(appointment.time);
    const end = appointment.endTime
      ? toMinutes(appointment.endTime)
      : start + slotMinutes;
    return [start, end] as const;
  });
  const currentSlot = Math.floor(nowMinutes / slotMinutes);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Mapa do dia: ${appointments.length} compromissos hoje`}
    >
      <View style={styles.barcode}>
        {Array.from({ length: slotsPerDay }, (_, index) => {
          const slotStart = index * slotMinutes;
          const isBusy = ranges.some(
            ([start, end]) => start < slotStart + slotMinutes && end > slotStart,
          );

          return (
            <View
              key={index}
              style={[
                styles.slot,
                isBusy && styles.busySlot,
                index === currentSlot && styles.currentSlot,
              ]}
            />
          );
        })}
      </View>
      <View style={styles.hours}>
        {['00', '06', '12', '18', '24'].map((hour) => (
          <Text key={hour} style={styles.hour}>
            {hour}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function WelcomeScreen() {
  const { goToPage } = usePager();
  const { appointments, isLoading } = useAppointments();

  const now = new Date();
  const todayKey = formatDateKey(now);
  const currentTime = now.toTimeString().slice(0, 5);
  const todayAppointments = appointments.filter(
    (appointment) => appointment.date === todayKey,
  );
  const nextAppointment = todayAppointments
    .filter(
      (appointment) =>
        (appointment.endTime ?? appointment.time) >= currentTime,
    )
    .sort((first, second) => first.time.localeCompare(second.time))[0];
  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(
    now,
  );
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(now);

  return (
    <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.dayNumber}>
              {String(now.getDate()).padStart(2, '0')}
            </Text>
            <Text style={styles.date}>{weekday}</Text>
            <Text style={styles.month}>{month}</Text>
          </View>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <ArkaSigil size={104} />
          </View>
        </View>

        <Text style={styles.title}>Um dia de cada vez.</Text>

        <View style={styles.footer}>
          <DayBarcode
            appointments={todayAppointments}
            nowMinutes={toMinutes(currentTime)}
          />
          {isLoading ? null : (
            <Pressable
              accessibilityRole="button"
              onPress={() => goToPage('calendar')}
              style={({ pressed }) => [
                styles.next,
                !nextAppointment && styles.nextEmpty,
                pressed && styles.pressed,
              ]}
            >
              {nextAppointment ? (
                <>
                  <Text style={styles.nextTime}>{nextAppointment.time}</Text>
                  <Text numberOfLines={2} style={styles.nextTitle}>
                    {nextAppointment.title}
                  </Text>
                </>
              ) : (
                <Text style={[styles.nextTitle, styles.nextTitleEmpty]}>
                  Nada mais para hoje
                </Text>
              )}
              <ArrowUpRight
                color={nextAppointment ? colors.accentInk : colors.accent}
                size={22}
              />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
