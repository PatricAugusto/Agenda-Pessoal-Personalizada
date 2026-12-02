import { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, ChevronRight, ListChecks } from 'lucide-react-native';
import { router } from 'expo-router';
import { styles } from '../styles/welcome.styles';
import { colors } from '../theme/colors';
import { ArkaBrand } from './ArkaBrand';
import { ArkaSigil } from './ArkaSigil';
import { BottomNavigation } from './BottomNavigation';
import { GlassCanvas, GlassSurface } from './GlassSurface';

export function WelcomeScreen() {
  const [rotation] = useState(() => new Animated.Value(0));
  const [counterRotation] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    const outerOrbit = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 36_000,
        useNativeDriver,
      }),
    );
    const innerOrbit = Animated.loop(
      Animated.timing(counterRotation, {
        toValue: 1,
        duration: 48_000,
        useNativeDriver,
      }),
    );
    const breathingGlow = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 3_200,
          useNativeDriver,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 3_200,
          useNativeDriver,
        }),
      ]),
    );

    outerOrbit.start();
    innerOrbit.start();
    breathingGlow.start();

    return () => {
      outerOrbit.stop();
      innerOrbit.stop();
      breathingGlow.stop();
    };
  }, [counterRotation, pulse, rotation, useNativeDriver]);

  const outerRotation = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const innerRotation = counterRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });
  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.8],
  });

  return (
    <GlassCanvas>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ArkaBrand />
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>SISTEMA ATIVO</Text>
            </View>
          </View>

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>SEU ESPAÇO, SEU RITMO</Text>
            <Text style={styles.title}>
              Um dia de cada vez.
              {'\n'}
              <Text style={styles.titleAccent}>Com intenção.</Text>
            </Text>
            <Text style={styles.subtitle}>
              Organize o que importa e transforme planos em presença.
            </Text>
          </View>

          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            style={styles.sigilStage}
          >
            <Animated.View
              style={[
                styles.outerOrbit,
                { transform: [{ rotate: outerRotation }] },
              ]}
            >
              <View style={styles.goldMarker} />
              <View style={styles.cyanMarker} />
            </Animated.View>
            <Animated.View
              style={[
                styles.innerOrbit,
                { transform: [{ rotate: innerRotation }], opacity: glowOpacity },
              ]}
            >
              <View style={styles.orbitDiamond} />
            </Animated.View>
            <Animated.View style={{ opacity: glowOpacity }}>
              <ArkaSigil size={184} />
            </Animated.View>
          </View>

          <GlassSurface style={styles.mantra}>
            <Text style={styles.mantraEyebrow}>ALINHE · ESCOLHA · REALIZE</Text>
            <Text style={styles.mantraText}>
              Clareza para o agora. Espaço para o que vem.
            </Text>
          </GlassSurface>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/calendar')}
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.pressed,
              ]}
            >
              <CalendarDays color={colors.background} size={18} />
              <Text style={styles.primaryActionText}>Abrir calendário</Text>
              <ChevronRight color={colors.background} size={17} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/todo')}
              style={({ pressed }) => [
                styles.secondaryAction,
                pressed && styles.pressed,
              ]}
            >
              <ListChecks color={colors.cyan} size={17} />
              <Text style={styles.secondaryActionText}>Ver minhas tarefas</Text>
              <ChevronRight color={colors.cyan} size={16} />
            </Pressable>
          </View>
        </ScrollView>

        <BottomNavigation activeTab="home" />
      </SafeAreaView>
    </GlassCanvas>
  );
}
