import { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { formatDateKey } from '../lib/appointments';
import { useAppointments } from '../providers/AppointmentsProvider';
import { usePager } from '../providers/PagerProvider';
import { styles } from '../styles/welcome.styles';
import { ArkaSigil } from './ArkaSigil';

export function WelcomeScreen() {
  const { goToPage } = usePager();
  const { appointments, isLoading } = useAppointments();
  const window = useWindowDimensions();
  const [rotation] = useState(() => new Animated.Value(0));
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    const orbit = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 48_000,
        useNativeDriver,
      }),
    );
    orbit.start();
    return () => orbit.stop();
  }, [rotation, useNativeDriver]);

  const clockwise = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const counterClockwise = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  const stage = Math.min(window.width - 40, window.height * 0.46, 400);
  const circle = (size: number) => ({
    width: size,
    height: size,
    borderRadius: size / 2,
  });

  const now = new Date();
  const todayKey = formatDateKey(now);
  const currentTime = now.toTimeString().slice(0, 5);
  const nextAppointment = appointments
    .filter(
      (appointment) =>
        appointment.date === todayKey &&
        (appointment.endTime ?? appointment.time) >= currentTime,
    )
    .sort((first, second) => first.time.localeCompare(second.time))[0];
  const dateLabel = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  return (
    <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.date}>{dateLabel}</Text>

        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[styles.sigilStage, { width: stage, height: stage }]}
        >
          <Animated.View
            style={[
              styles.outerOrbit,
              circle(stage),
              { transform: [{ rotate: clockwise }] },
            ]}
          >
            <View style={styles.marker} />
          </Animated.View>
          <Animated.View
            style={[
              styles.innerOrbit,
              circle(stage * 0.84),
              { transform: [{ rotate: counterClockwise }] },
            ]}
          >
            <View style={[styles.marker, styles.cyanMarker]} />
          </Animated.View>
          <ArkaSigil size={stage * 0.7} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.title}>Um dia de cada vez.</Text>
          {isLoading ? null : (
            <Pressable
              accessibilityRole="button"
              onPress={() => goToPage('calendar')}
              style={({ pressed }) => [styles.next, pressed && styles.pressed]}
            >
              {nextAppointment ? (
                <>
                  <Text style={styles.nextTime}>{nextAppointment.time}</Text>
                  <Text numberOfLines={1} style={styles.nextTitle}>
                    {nextAppointment.title}
                  </Text>
                </>
              ) : (
                <Text style={styles.nextTitle}>Nada mais para hoje</Text>
              )}
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
