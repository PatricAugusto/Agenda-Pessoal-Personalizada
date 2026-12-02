import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import {
  defaultPomodoroSettings,
  getPomodoroSettings,
  savePomodoroSettings,
  type PomodoroSettings,
} from '../lib/pomodoroSettings';

export const focusDurationSeconds = defaultPomodoroSettings.focusMinutes * 60;
export const breakDurationSeconds = defaultPomodoroSettings.breakMinutes * 60;

export interface FocusTarget {
  id: string;
  title: string;
}

interface PomodoroState {
  phase: 'focus' | 'break';
  remainingSeconds: number;
  phaseDurationSeconds: number;
  isRunning: boolean;
  endAt: number | null;
  isFocusMode: boolean;
  completedFocusSessions: number;
  target: FocusTarget | null;
  lastCompletedPhase: 'focus' | 'break' | null;
}

interface PomodoroContextValue extends PomodoroState {
  settings: PomodoroSettings;
  isSettingsLoading: boolean;
  settingsError: string | null;
  isFocusMode: boolean;
  startFocus: (target: FocusTarget) => void;
  activateFocusMode: () => void;
  exitFocusMode: () => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  updateSettings: (settings: PomodoroSettings) => Promise<void>;
  reloadSettings: () => void;
}

const initialState: PomodoroState = {
  phase: 'focus',
  remainingSeconds: focusDurationSeconds,
  phaseDurationSeconds: focusDurationSeconds,
  isRunning: false,
  endAt: null,
  isFocusMode: false,
  completedFocusSessions: 0,
  target: null,
  lastCompletedPhase: null,
};

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

export function PomodoroProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [state, setState] = useState(initialState);
  const [settings, setSettings] = useState(defaultPomodoroSettings);
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    getPomodoroSettings(db)
      .then((loadedSettings) => {
        if (!isActive) {
          return;
        }
        setSettings(loadedSettings);
        setState((current) => {
          if (
            current.isRunning ||
            current.remainingSeconds !== current.phaseDurationSeconds
          ) {
            return current;
          }

          const phaseDurationSeconds =
            (current.phase === 'focus'
              ? loadedSettings.focusMinutes
              : loadedSettings.breakMinutes) * 60;
          return {
            ...current,
            remainingSeconds: phaseDurationSeconds,
            phaseDurationSeconds,
          };
        });
        setSettingsError(null);
      })
      .catch((error: unknown) => {
        console.error('Não foi possível carregar as configurações do Pomodoro.', error);
        if (isActive) {
          setSettingsError(
            'Não foi possível carregar os tempos salvos do Pomodoro.',
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsSettingsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [db, reloadKey]);

  const reconcileTimer = useCallback(() => {
    setState((current) => {
      if (!current.isRunning || current.endAt === null) {
        return current;
      }

      const remainingSeconds = Math.max(
        0,
        Math.ceil((current.endAt - Date.now()) / 1000),
      );

      if (remainingSeconds > 0) {
        return remainingSeconds === current.remainingSeconds
          ? current
          : { ...current, remainingSeconds };
      }

      if (current.phase === 'focus') {
        const phaseDurationSeconds = settings.breakMinutes * 60;
        return {
          ...current,
          phase: 'break',
          remainingSeconds: phaseDurationSeconds,
          phaseDurationSeconds,
          isRunning: false,
          endAt: null,
          isFocusMode: false,
          completedFocusSessions: current.completedFocusSessions + 1,
          lastCompletedPhase: 'focus',
        };
      }

      const phaseDurationSeconds = settings.focusMinutes * 60;
      return {
        ...current,
        phase: 'focus',
        remainingSeconds: phaseDurationSeconds,
        phaseDurationSeconds,
        isRunning: false,
        endAt: null,
        lastCompletedPhase: 'break',
      };
    });
  }, [settings.breakMinutes, settings.focusMinutes]);

  useEffect(() => {
    if (!state.isRunning) {
      return;
    }

    const intervalId = setInterval(reconcileTimer, 1000);
    return () => clearInterval(intervalId);
  }, [reconcileTimer, state.isRunning]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        reconcileTimer();
      }
    });

    return () => subscription.remove();
  }, [reconcileTimer]);

  const startFocus = useCallback(
    (target: FocusTarget) => {
      const phaseDurationSeconds = settings.focusMinutes * 60;
      setState((current) => ({
        ...current,
        phase: 'focus',
        remainingSeconds: phaseDurationSeconds,
        phaseDurationSeconds,
        isRunning: true,
        endAt: Date.now() + phaseDurationSeconds * 1000,
        isFocusMode: false,
        target,
        lastCompletedPhase: null,
      }));
    },
    [settings.focusMinutes],
  );

  const activateFocusMode = useCallback(() => {
    setState((current) =>
      current.isRunning && current.phase === 'focus'
        ? { ...current, isFocusMode: true }
        : current,
    );
  }, []);

  const exitFocusMode = useCallback(() => {
    setState((current) =>
      current.isFocusMode ? { ...current, isFocusMode: false } : current,
    );
  }, []);

  const toggleTimer = useCallback(() => {
    setState((current) => {
      if (current.isRunning && current.endAt !== null) {
        return {
          ...current,
          remainingSeconds: Math.max(
            0,
            Math.ceil((current.endAt - Date.now()) / 1000),
          ),
          isRunning: false,
          endAt: null,
        };
      }

      return {
        ...current,
        isRunning: true,
        endAt: Date.now() + current.remainingSeconds * 1000,
        lastCompletedPhase: null,
      };
    });
  }, []);

  const resetTimer = useCallback(() => {
    setState((current) => {
      const phaseDurationSeconds =
        (current.phase === 'focus'
          ? settings.focusMinutes
          : settings.breakMinutes) * 60;
      return {
        ...current,
        remainingSeconds: phaseDurationSeconds,
        phaseDurationSeconds,
        isRunning: false,
        endAt: null,
        isFocusMode: false,
        lastCompletedPhase: null,
      };
    });
  }, [settings.breakMinutes, settings.focusMinutes]);

  const updateSettings = useCallback(
    async (nextSettings: PomodoroSettings) => {
      await savePomodoroSettings(db, nextSettings);
      setSettings(nextSettings);
      setState((current) => {
        if (
          current.isRunning ||
          current.remainingSeconds !== current.phaseDurationSeconds
        ) {
          return current;
        }

        const phaseDurationSeconds =
          (current.phase === 'focus'
            ? nextSettings.focusMinutes
            : nextSettings.breakMinutes) * 60;
        return {
          ...current,
          remainingSeconds: phaseDurationSeconds,
          phaseDurationSeconds,
        };
      });
    },
    [db],
  );

  const reloadSettings = useCallback(() => {
    setSettingsError(null);
    setIsSettingsLoading(true);
    setReloadKey((current) => current + 1);
  }, []);

  return (
    <PomodoroContext.Provider
      value={{
        ...state,
        settings,
        isSettingsLoading,
        settingsError,
        startFocus,
        activateFocusMode,
        exitFocusMode,
        toggleTimer,
        resetTimer,
        updateSettings,
        reloadSettings,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro precisa estar dentro de PomodoroProvider.');
  }

  return context;
}
