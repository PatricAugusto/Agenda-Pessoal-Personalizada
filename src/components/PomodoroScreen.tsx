import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shield } from 'lucide-react-native';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArkaSigil } from './ArkaSigil';
import { GlassCanvas } from './GlassSurface';
import { Ring } from './Ring';
import { usePomodoro } from '../providers/PomodoroProvider';
import type { PomodoroSettings } from '../lib/pomodoroSettings';
import { colors } from '../theme/colors';
import { styles } from '../styles/pomodoro.styles';

function formatRemainingTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function FocusModeView({
  remainingSeconds,
  commitmentTitle,
  onRequestExit,
}: {
  remainingSeconds: number;
  commitmentTitle: string;
  onRequestExit: () => void;
}) {
  const rotation = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 24_000,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.focusSafeArea}>
      <View style={styles.focusMode}>
        <Text style={styles.focusModeEyebrow}>SELO DE PROTEÇÃO</Text>
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.focusSigil, { transform: [{ rotate }] }]}
        >
          <ArkaSigil size={204} />
        </Animated.View>
        <Text
          accessibilityRole="timer"
          accessibilityLabel={`Tempo restante ${formatRemainingTime(remainingSeconds)}`}
          style={styles.focusTimer}
        >
          {formatRemainingTime(remainingSeconds)}
        </Text>
        <Text style={styles.focusCommitmentLabel}>COMPROMISSO ATUAL</Text>
        <Text numberOfLines={2} style={styles.focusCommitment}>
          {commitmentTitle}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onRequestExit}
          style={({ pressed }) => [
            styles.exitFocusButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.exitFocusButtonText}>Encerrar selo</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function PomodoroScreen() {
  const {
    phase,
    remainingSeconds,
    phaseDurationSeconds,
    isRunning,
    completedFocusSessions,
    target,
    lastCompletedPhase,
    settings,
    isSettingsLoading,
    settingsError,
    isFocusMode,
    activateFocusMode,
    exitFocusMode,
    toggleTimer,
    resetTimer,
    updateSettings,
    reloadSettings,
  } = usePomodoro();
  const [settingsDraft, setSettingsDraft] = useState<{
    focusMinutes: string;
    breakMinutes: string;
  } | null>(null);
  const [settingsFormError, setSettingsFormError] = useState<string | null>(
    null,
  );
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const window = useWindowDimensions();
  const ringSize = Math.min(window.width - 56, window.height * 0.45, 340);
  const focusMinutesInput =
    settingsDraft?.focusMinutes ?? String(settings.focusMinutes);
  const breakMinutesInput =
    settingsDraft?.breakMinutes ?? String(settings.breakMinutes);

  const progress =
    phaseDurationSeconds > 0
      ? Math.min(1, Math.max(0, 1 - remainingSeconds / phaseDurationSeconds))
      : 0;
  const isFocus = phase === 'focus';
  const cycleProgress =
    completedFocusSessions === 0
      ? 0
      : ((completedFocusSessions - 1) % 4) + 1;

  const canSeal = !isSettingsLoading && isRunning && isFocus;

  let actionLabel = isRunning ? 'Pausar' : 'Iniciar foco';
  if (isRunning) {
    actionLabel = 'Pausar';
  } else if (phase === 'break') {
    actionLabel =
      lastCompletedPhase === 'focus' ? 'Iniciar pausa' : 'Retomar pausa';
  } else if (remainingSeconds < phaseDurationSeconds) {
    actionLabel = 'Retomar foco';
  } else if (lastCompletedPhase === 'break') {
    actionLabel = 'Iniciar próximo foco';
  }

  let completionText: string | null = null;
  if (lastCompletedPhase === 'focus') {
    completionText = `Foco concluído. Faça uma pausa de ${settings.breakMinutes} minutos.`;
  } else if (lastCompletedPhase === 'break') {
    completionText = 'Pausa finalizada. Pronto para um novo ciclo de foco.';
  }

  async function saveSettings() {
    const focusMinutes = /^\d{1,3}$/.test(focusMinutesInput)
      ? Number(focusMinutesInput)
      : Number.NaN;
    const breakMinutes = /^\d{1,2}$/.test(breakMinutesInput)
      ? Number(breakMinutesInput)
      : Number.NaN;
    const nextSettings: PomodoroSettings = { focusMinutes, breakMinutes };

    if (
      !Number.isSafeInteger(focusMinutes) ||
      focusMinutes < 1 ||
      focusMinutes > 180
    ) {
      setSettingsFormError('O foco deve estar entre 1 e 180 minutos.');
      setSettingsMessage(null);
      return;
    }
    if (
      !Number.isSafeInteger(breakMinutes) ||
      breakMinutes < 1 ||
      breakMinutes > 60
    ) {
      setSettingsFormError('A pausa deve estar entre 1 e 60 minutos.');
      setSettingsMessage(null);
      return;
    }

    setIsSavingSettings(true);
    setSettingsFormError(null);
    setSettingsMessage(null);
    try {
      await updateSettings(nextSettings);
      setSettingsDraft(null);
      setSettingsMessage('Tempos atualizados para os próximos intervalos.');
    } catch (error) {
      console.error('Não foi possível salvar os tempos do Pomodoro.', error);
      setSettingsFormError('Não foi possível salvar. Tente novamente.');
    } finally {
      setIsSavingSettings(false);
    }
  }

  const requestFocusModeExit = useCallback(() => {
    Alert.alert(
      'Encerrar o Selo de Proteção?',
      'O intervalo de foco continuará em andamento.',
      [
        { text: 'Continuar focando', style: 'cancel' },
        {
          text: 'Encerrar selo',
          style: 'destructive',
          onPress: exitFocusMode,
        },
      ],
    );
  }, [exitFocusMode]);

  if (isFocusMode) {
    return (
      <Modal animationType="fade" onRequestClose={requestFocusModeExit}>
        <GlassCanvas>
          <FocusModeView
            commitmentTitle={target?.title ?? 'Sessão livre'}
            onRequestExit={requestFocusModeExit}
            remainingSeconds={remainingSeconds}
          />
        </GlassCanvas>
      </Modal>
    );
  }

  return (
    <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View
          accessibilityRole="timer"
          accessibilityLabel={`Tempo restante ${formatRemainingTime(remainingSeconds)}`}
        >
          <Ring
            size={ringSize}
            progress={progress}
            color={isFocus ? colors.cyan : colors.gold}
          >
            <Text style={styles.timerText}>
              {formatRemainingTime(remainingSeconds)}
            </Text>
            <Text style={styles.phaseLabel}>{isFocus ? 'Foco' : 'Pausa'}</Text>
          </Ring>
        </View>

        <View
          accessibilityLabel={`${cycleProgress} de 4 sessões de foco`}
          style={styles.cycleDots}
        >
          {Array.from({ length: 4 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.cycleDot,
                index < cycleProgress && styles.completedCycleDot,
              ]}
            />
          ))}
        </View>

        {target ? (
          <Text numberOfLines={2} style={styles.targetTitle}>
            {target.title}
          </Text>
        ) : null}
        {completionText ? (
          <Text style={styles.completionMessage}>{completionText}</Text>
        ) : null}

        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reiniciar intervalo"
            disabled={isSettingsLoading}
            onPress={resetTimer}
            style={({ pressed }) => [
              styles.sideButton,
              isSettingsLoading && styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            <RotateCcw color={colors.textMuted} size={22} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            disabled={isSettingsLoading}
            onPress={toggleTimer}
            style={({ pressed }) => [
              styles.primaryButton,
              isSettingsLoading && styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            {isRunning ? (
              <Pause color={colors.background} size={28} />
            ) : (
              <Play color={colors.background} size={28} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ativar selo"
            accessibilityHint="Tela de foco sem distrações. Não silencia notificações do aparelho."
            disabled={!canSeal}
            onPress={activateFocusMode}
            style={({ pressed }) => [
              styles.sideButton,
              !canSeal && styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            <Shield color={colors.cyan} size={22} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isSettingsOpen }}
          onPress={() => setIsSettingsOpen((open) => !open)}
          style={styles.settingsToggle}
        >
          <Text style={styles.settingsToggleText}>
            {settings.focusMinutes} min de foco, {settings.breakMinutes} de pausa
          </Text>
        </Pressable>

        {isSettingsOpen ? (
          <View style={styles.settings}>
            <View style={styles.settingsRow}>
              <View style={styles.settingField}>
                <Text style={styles.settingLabel}>Foco (1 a 180)</Text>
                <TextInput
                  accessibilityLabel="Duração do foco em minutos"
                  editable={!isSettingsLoading && !isSavingSettings}
                  keyboardType="number-pad"
                  maxLength={3}
                  onChangeText={(value) => {
                    setSettingsDraft((current) => ({
                      focusMinutes: value.replace(/\D/g, ''),
                      breakMinutes:
                        current?.breakMinutes ?? String(settings.breakMinutes),
                    }));
                    setSettingsFormError(null);
                    setSettingsMessage(null);
                  }}
                  selectTextOnFocus
                  style={styles.settingInput}
                  value={focusMinutesInput}
                />
              </View>
              <View style={styles.settingField}>
                <Text style={styles.settingLabel}>Pausa (1 a 60)</Text>
                <TextInput
                  accessibilityLabel="Duração da pausa em minutos"
                  editable={!isSettingsLoading && !isSavingSettings}
                  keyboardType="number-pad"
                  maxLength={2}
                  onChangeText={(value) => {
                    setSettingsDraft((current) => ({
                      focusMinutes:
                        current?.focusMinutes ?? String(settings.focusMinutes),
                      breakMinutes: value.replace(/\D/g, ''),
                    }));
                    setSettingsFormError(null);
                    setSettingsMessage(null);
                  }}
                  selectTextOnFocus
                  style={styles.settingInput}
                  value={breakMinutesInput}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={isSettingsLoading || isSavingSettings}
                onPress={() => void saveSettings()}
                style={styles.saveSettingsButton}
              >
                <Text style={styles.saveSettingsButtonText}>
                  {isSavingSettings ? 'Salvando...' : 'Salvar'}
                </Text>
              </Pressable>
            </View>
            {settingsFormError ? (
              <Text accessibilityLiveRegion="polite" style={styles.settingsError}>
                {settingsFormError}
              </Text>
            ) : settingsMessage ? (
              <Text
                accessibilityLiveRegion="polite"
                style={styles.settingsSuccess}
              >
                {settingsMessage}
              </Text>
            ) : null}
          </View>
        ) : null}

        {settingsError ? (
          <View style={styles.settings}>
            <Text style={styles.settingsError}>{settingsError}</Text>
            <Pressable accessibilityRole="button" onPress={reloadSettings}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
