import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useSQLiteContext } from 'expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { PomodoroProvider, usePomodoro } from '../PomodoroProvider';
import { AppState, Pressable, Text, View } from 'react-native';

jest.unmock('../PomodoroProvider');

jest.mock('expo-sqlite', () => ({
  useSQLiteContext: jest.fn(),
}));

const mockUseSQLiteContext = jest.mocked(useSQLiteContext);
const database = {
  getFirstAsync: jest.fn().mockResolvedValue({
    focusMinutes: 1,
    breakMinutes: 2,
  }),
  runAsync: jest.fn().mockResolvedValue({
    changes: 1,
    lastInsertRowId: 0,
  }),
} as unknown as SQLiteDatabase;

function PomodoroConsumer() {
  const timer = usePomodoro();

  return (
    <View>
      <Text testID="timer-state">
        {`${timer.phase}:${timer.remainingSeconds}:${timer.phaseDurationSeconds}:${timer.isRunning ? 'running' : 'paused'}`}
      </Text>
      <Text testID="focus-mode">
        {timer.isFocusMode ? 'active' : 'inactive'}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => timer.startFocus({ id: 'target-1', title: 'Focus task' })}
      >
        <Text>Start focus</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={timer.activateFocusMode}
      >
        <Text>Activate seal</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          void timer.updateSettings({ focusMinutes: 3, breakMinutes: 4 })
        }
      >
        <Text>Save durations</Text>
      </Pressable>
    </View>
  );
}

describe('PomodoroProvider', () => {
  beforeEach(() => {
    mockUseSQLiteContext.mockReturnValue(database);
    jest.mocked(database.getFirstAsync).mockResolvedValue({
      focusMinutes: 1,
      breakMinutes: 2,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('uses saved durations on start and applies changes after the current interval', async () => {
    jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() });
    await render(
      <PomodoroProvider>
        <PomodoroConsumer />
      </PomodoroProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText('focus:60:60:paused')).toBeTruthy();
    });

    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-01T10:00:00.000Z'));

    await fireEvent.press(screen.getByText('Start focus'));
    await fireEvent.press(screen.getByText('Activate seal'));
    await fireEvent.press(screen.getByText('Save durations'));

    expect(screen.getByText('focus:60:60:running')).toBeTruthy();
    expect(screen.getByText('active')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('break:240:240:paused')).toBeTruthy();
    expect(screen.getByText('inactive')).toBeTruthy();
  });
});
