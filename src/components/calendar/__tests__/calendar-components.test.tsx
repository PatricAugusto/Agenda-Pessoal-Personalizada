import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useAppointments } from '../../../providers/AppointmentsProvider';
import { usePager } from '../../../providers/PagerProvider';
import { usePomodoro } from '../../../providers/PomodoroProvider';
import { makeAppointment } from '../../../test/fixtures';
import {
  MonthCalendar,
  WeekCalendar,
} from '../CalendarViews';
import { SelectedDayAgenda } from '../SelectedDayAgenda';
import {
  calendarDateKey,
  monthDates,
} from '../calendarUtils';

jest.mock('../../../providers/PagerProvider', () => ({
  usePager: jest.fn(),
}));

const goToPage = jest.fn();
const mockUseAppointments = jest.mocked(useAppointments);
const mockUsePomodoro = jest.mocked(usePomodoro);
const selectedDate = new Date(2026, 10, 18);
const todayKey = calendarDateKey(selectedDate);

beforeEach(() => {
  mockUseAppointments.mockReturnValue({
    appointments: [],
    isLoading: false,
    loadError: null,
    addAppointment: jest.fn(),
    updateAppointment: jest.fn(),
    deleteAppointment: jest.fn(),
    updateAppointmentOutcome: jest.fn(),
    reopenAppointment: jest.fn(),
    productivitySettings: { maxDailyMinutes: 360, maxMeetings: 3 },
    updateProductivitySettings: jest.fn(),
    reloadAppointments: jest.fn(),
  });
  jest.mocked(usePager).mockReturnValue({ goToPage });
  mockUsePomodoro.mockReturnValue({
    phase: 'focus',
    remainingSeconds: 25 * 60,
    phaseDurationSeconds: 25 * 60,
    isRunning: false,
    endAt: null,
    completedFocusSessions: 0,
    target: null,
    lastCompletedPhase: null,
    settings: { focusMinutes: 25, breakMinutes: 5 },
    isSettingsLoading: false,
    settingsError: null,
    isFocusMode: false,
    startFocus: jest.fn(),
    activateFocusMode: jest.fn(),
    exitFocusMode: jest.fn(),
    toggleTimer: jest.fn(),
    resetTimer: jest.fn(),
    updateSettings: jest.fn(),
    reloadSettings: jest.fn(),
  });
});

describe('MonthCalendar', () => {
  it('renders the month grid and returns the date selected by the user', async () => {
    const onSelectDate = jest.fn();
    const dateWithAppointments = monthDates(selectedDate)[20];
    await render(
      <MonthCalendar
        selectedDate={selectedDate}
        todayKey={todayKey}
        appointmentsByDate={new Map([[calendarDateKey(dateWithAppointments), 2]])}
        onSelectDate={onSelectDate}
      />,
    );

    expect(screen.getByText('SEG')).toBeTruthy();
    expect(screen.getByText('DOM')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: /19 de novembro/ }),
    );
    expect(onSelectDate).toHaveBeenCalledWith(new Date(2026, 10, 19));
  });
});

describe('WeekCalendar', () => {
  it('renders all seven dates and selects a date in the week', async () => {
    const onSelectDate = jest.fn();
    await render(
      <WeekCalendar
        selectedDate={selectedDate}
        todayKey={todayKey}
        appointmentsByDate={new Map()}
        onSelectDate={onSelectDate}
      />,
    );

    expect(screen.getAllByRole('button')).toHaveLength(7);
    await fireEvent.press(
      screen.getByRole('button', { name: /quinta-feira, 19 de novembro/ }),
    );
    expect(onSelectDate).toHaveBeenCalledWith(new Date(2026, 10, 19));
  });
});

describe('SelectedDayAgenda', () => {
  it('reopens a completed appointment', async () => {
    const appointment = makeAppointment({
      date: todayKey,
      outcomeStatus: 'completed',
      executedMinutes: 60,
    });
    const reopenAppointment = jest.fn().mockResolvedValue(undefined);
    mockUseAppointments.mockReturnValue({
      ...mockUseAppointments(),
      reopenAppointment,
    });
    await render(
      <SelectedDayAgenda
        date={selectedDate}
        appointments={[appointment]}
        isLoading={false}
        loadError={null}
        onRetry={jest.fn()}
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Revisão de planejamento, 09:00, concluído',
      }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reabrir Revisão de planejamento' }),
    );

    expect(reopenAppointment).toHaveBeenCalledWith(appointment.id);
  });

  it('completes the appointment with its planned minutes', async () => {
    const appointment = makeAppointment({
      date: todayKey,
      time: '09:30',
      endTime: '10:15',
    });
    const updateAppointmentOutcome = jest.fn().mockResolvedValue(undefined);
    mockUseAppointments.mockReturnValue({
      ...mockUseAppointments(),
      updateAppointmentOutcome,
    });
    await render(
      <SelectedDayAgenda
        date={selectedDate}
        appointments={[appointment]}
        isLoading={false}
        loadError={null}
        onRetry={jest.fn()}
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Revisão de planejamento, 09:30' }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Concluir Revisão de planejamento' }),
    );

    expect(updateAppointmentOutcome).toHaveBeenCalledWith(
      appointment.id,
      'completed',
      45,
    );
  });

  it('shows the start and end times and starts focus for the selected appointment', async () => {
    const appointment = makeAppointment({
      date: todayKey,
      time: '09:30',
      endTime: '10:15',
    });
    const startFocus = jest.fn();
    mockUsePomodoro.mockReturnValue({
      phase: 'focus',
      remainingSeconds: 25 * 60,
      phaseDurationSeconds: 25 * 60,
      isRunning: false,
      endAt: null,
      completedFocusSessions: 0,
      target: null,
      lastCompletedPhase: null,
      settings: { focusMinutes: 25, breakMinutes: 5 },
      isSettingsLoading: false,
      settingsError: null,
      isFocusMode: false,
      startFocus,
      activateFocusMode: jest.fn(),
      exitFocusMode: jest.fn(),
      toggleTimer: jest.fn(),
      resetTimer: jest.fn(),
      updateSettings: jest.fn(),
      reloadSettings: jest.fn(),
    });
    await render(
      <SelectedDayAgenda
        date={selectedDate}
        appointments={[appointment]}
        isLoading={false}
        loadError={null}
        onRetry={jest.fn()}
      />,
    );

    expect(screen.getByText('09:30')).toBeTruthy();
    expect(screen.getByText('10:15')).toBeTruthy();
    expect(screen.queryByText('Focar')).toBeNull();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Revisão de planejamento, 09:30' }),
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Editar Revisão de planejamento' }),
    );
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/new-appointment',
      params: { id: appointment.id },
    });

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Iniciar foco para Revisão de planejamento',
      }),
    );
    expect(startFocus).toHaveBeenCalledWith({
      id: appointment.id,
      title: appointment.title,
    });
    expect(goToPage).toHaveBeenCalledWith('pomodoro');
  });
});
