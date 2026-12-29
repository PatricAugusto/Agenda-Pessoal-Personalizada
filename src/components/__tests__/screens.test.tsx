import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { CalendarScreen } from '../CalendarScreen';
import { InsightsScreen } from '../InsightsScreen';
import { PomodoroScreen } from '../PomodoroScreen';
import { TodoScreen } from '../TodoScreen';
import { useAppointments } from '../../providers/AppointmentsProvider';
import { usePomodoro } from '../../providers/PomodoroProvider';
import { useTodos } from '../../providers/TodosProvider';
import { formatDateKey } from '../../lib/appointments';
import { makeAppointment } from '../../test/fixtures';

const mockUseAppointments = jest.mocked(useAppointments);
const mockUsePomodoro = jest.mocked(usePomodoro);
const mockUseTodos = jest.mocked(useTodos);

const updateAppointmentOutcome = jest.fn().mockResolvedValue(undefined);
const updateProductivitySettings = jest.fn().mockResolvedValue(undefined);
const reloadAppointments = jest.fn();
const addAppointment = jest.fn().mockResolvedValue(undefined);
const deleteAppointment = jest.fn().mockResolvedValue(undefined);
const startFocus = jest.fn();
const activateFocusMode = jest.fn();
const exitFocusMode = jest.fn();
const toggleTimer = jest.fn();
const resetTimer = jest.fn();
const updatePomodoroSettings = jest.fn().mockResolvedValue(undefined);
const reloadPomodoroSettings = jest.fn();
const addTodo = jest.fn().mockResolvedValue(undefined);
const toggleTodo = jest.fn().mockResolvedValue(undefined);
const removeTodo = jest.fn().mockResolvedValue(undefined);
const setSelectedDate = jest.fn();
const reloadTodos = jest.fn();
const renameTodo = jest.fn().mockResolvedValue(undefined);
const removeTodoTemplate = jest.fn().mockResolvedValue(undefined);
const updateAppointment = jest.fn().mockResolvedValue(undefined);
const addTodoTemplate = jest.fn().mockResolvedValue(undefined);
const updateTodoTemplate = jest.fn().mockResolvedValue(undefined);
const setTodoTemplateActive = jest.fn().mockResolvedValue(undefined);

const defaultPomodoroState = {
  phase: 'focus' as const,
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
  activateFocusMode,
  exitFocusMode,
  toggleTimer,
  resetTimer,
  updateSettings: updatePomodoroSettings,
  reloadSettings: reloadPomodoroSettings,
};

beforeEach(() => {
  mockUseTodos.mockReturnValue({
    todos: [],
    historyTodos: [],
    isHistoryLoading: false,
    historyError: null,
    templates: [],
    selectedDate: formatDateKey(new Date()),
    isLoading: false,
    loadError: null,
    setSelectedDate,
    addTodo,
    addTodoTemplate,
    toggleTodo,
    removeTodo,
    renameTodo,
    removeTodoTemplate,
    updateTodoTemplate,
    setTodoTemplateActive,
    reloadTodos,
  });
  mockUseAppointments.mockReturnValue({
    appointments: [],
    isLoading: false,
    loadError: null,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    updateAppointmentOutcome,
    reopenAppointment: jest.fn(),
    productivitySettings: { maxDailyMinutes: 360, maxMeetings: 3 },
    updateProductivitySettings,
    reloadAppointments,
  });
  mockUsePomodoro.mockReturnValue(defaultPomodoroState);
});

describe('TodoScreen', () => {
  it('adds a daily task and displays progress and the empty state', async () => {
    await render(<TodoScreen />);

    expect(screen.getByText('Sua lista está livre')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Nova tarefa'), 'Ler 20 páginas');
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar tarefa' }));

    expect(addTodo).toHaveBeenCalledWith('Ler 20 páginas');
    expect(screen.getByText('0/0')).toBeTruthy();
  });

  it('creates a daily routine and lets the user rename it', async () => {
    mockUseTodos.mockReturnValue({
      todos: [],
      historyTodos: [],
      isHistoryLoading: false,
      historyError: null,
      templates: [
        {
          id: 'template-1',
          title: 'Estudar inglês',
          isActive: true,
          createdAt: 1,
        },
      ],
      selectedDate: formatDateKey(new Date()),
      isLoading: false,
      loadError: null,
      setSelectedDate,
      addTodo,
      addTodoTemplate,
      toggleTodo,
      removeTodo,
      renameTodo,
      removeTodoTemplate,
      updateTodoTemplate,
      setTodoTemplateActive,
      reloadTodos,
    });
    await render(<TodoScreen />);
    await fireEvent.press(screen.getByText('Rotinas diárias (1)'));

    await fireEvent.press(
      screen.getByRole('button', { name: 'Editar rotina Estudar inglês' }),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Nome da rotina diária'),
      'Estudar italiano',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Salvar alteração da rotina' }),
    );

    expect(updateTodoTemplate).toHaveBeenCalledWith(
      'template-1',
      'Estudar italiano',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Pausar rotina Estudar inglês' }),
    );
    expect(setTodoTemplateActive).toHaveBeenCalledWith('template-1', false);

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await fireEvent.press(
      screen.getByRole('button', { name: 'Excluir rotina Estudar inglês' }),
    );
    expect(removeTodoTemplate).not.toHaveBeenCalled();
    await act(async () => alertSpy.mock.calls[0][2]?.[1].onPress?.());
    expect(removeTodoTemplate).toHaveBeenCalledWith('template-1');
    alertSpy.mockRestore();
  });

  it('creates a reusable daily routine from its dedicated field', async () => {
    await render(<TodoScreen />);
    await fireEvent.press(screen.getByText('Criar rotina diária'));

    await fireEvent.changeText(
      screen.getByLabelText('Nome da rotina diária'),
      'Estudar inglês',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Adicionar rotina diária' }),
    );

    expect(addTodoTemplate).toHaveBeenCalledWith('Estudar inglês');
  });

  it('marks a task complete, deletes it, and can navigate to another day', async () => {
    mockUseTodos.mockReturnValue({
      todos: [
        {
          id: 'todo-1',
          title: 'Revisar anotações',
          date: formatDateKey(new Date()),
          isCompleted: false,
          createdAt: 1,
        },
      ],
      historyTodos: [],
      isHistoryLoading: false,
      historyError: null,
      templates: [],
      selectedDate: formatDateKey(new Date()),
      isLoading: false,
      loadError: null,
      setSelectedDate,
      addTodo,
      addTodoTemplate,
      toggleTodo,
      removeTodo,
      renameTodo,
      removeTodoTemplate,
      updateTodoTemplate,
      setTodoTemplateActive,
      reloadTodos,
    });
    await render(<TodoScreen />);

    await fireEvent.press(
      screen.getByRole('checkbox', {
        name: 'Marcar Revisar anotações como concluída',
      }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Editar tarefa Revisar anotações' }),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Nome da tarefa'),
      'Revisar resumo',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Salvar alteração da tarefa' }),
    );
    expect(renameTodo).toHaveBeenCalledWith('todo-1', 'Revisar resumo');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Excluir tarefa Revisar anotações' }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Ver tarefas do dia anterior' }),
    );

    expect(toggleTodo).toHaveBeenCalledWith('todo-1', true);
    expect(removeTodo).toHaveBeenCalledWith('todo-1');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(setSelectedDate).toHaveBeenCalledWith(formatDateKey(yesterday));
  });
});

describe('CalendarScreen', () => {
  it('switches calendar mode and sends the selected day into the appointment form', async () => {
    await render(<CalendarScreen />);

    await fireEvent.press(screen.getByText('Semana'));
    expect(
      screen.getByRole('button', { name: 'Semana' }).props.accessibilityState
        .selected,
    ).toBe(true);

    await fireEvent.press(screen.getByText('Dia'));
    await fireEvent.press(
      screen.getByRole('button', { name: 'Agendar compromisso' }),
    );
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/new-appointment',
      params: { date: formatDateKey(new Date()) },
    });
  });
});

describe('InsightsScreen', () => {
  it('turns reviewed appointments into practical insights and charts', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    mockUseTodos.mockReturnValue({
      todos: [],
      historyTodos: [
        {
          id: 'todo-done',
          title: 'Estudar italiano',
          date: formatDateKey(new Date()),
          isCompleted: true,
          createdAt: 1,
        },
        {
          id: 'todo-pending',
          title: 'Estudar italiano',
          date: formatDateKey(yesterday),
          isCompleted: false,
          createdAt: 2,
        },
      ],
      isHistoryLoading: false,
      historyError: null,
      templates: [
        {
          id: 'template-1',
          title: 'Estudar italiano',
          isActive: true,
          createdAt: 1,
        },
      ],
      selectedDate: formatDateKey(new Date()),
      isLoading: false,
      loadError: null,
      setSelectedDate,
      addTodo,
      addTodoTemplate,
      toggleTodo,
      removeTodo,
      renameTodo,
      removeTodoTemplate,
      updateTodoTemplate,
      setTodoTemplateActive,
      reloadTodos,
    });
    mockUseAppointments.mockReturnValue({
      appointments: [
        makeAppointment({
          date: formatDateKey(new Date()),
          outcomeStatus: 'completed',
          executedMinutes: 45,
        }),
        makeAppointment({
          id: 'pending-review',
          title: 'Estudar inglês',
          date: formatDateKey(new Date()),
        }),
      ],
      isLoading: false,
      loadError: null,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      updateAppointmentOutcome,
    reopenAppointment: jest.fn(),
      productivitySettings: { maxDailyMinutes: 360, maxMeetings: 3 },
      updateProductivitySettings,
      reloadAppointments,
    });

    await render(<InsightsScreen />);

    expect(screen.getByText('do planejado, feito')).toBeTruthy();
    expect(screen.queryByText('Tarefas em 30 dias')).toBeNull();
    await fireEvent.press(screen.getByText('Ver detalhes'));
    expect(screen.getByText('Tarefas em 30 dias')).toBeTruthy();
    expect(screen.getByText('Tarefas mais recorrentes')).toBeTruthy();
    expect(screen.getByText('1 de 2 concluídas')).toBeTruthy();
    expect(screen.getByText('Últimos dias revisados')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Registrar execução de Estudar inglês',
      }),
    );
    await fireEvent.press(screen.getByText('Concluído'));
    await waitFor(() => {
      expect(updateAppointmentOutcome).toHaveBeenCalledWith(
        'pending-review',
        'completed',
        60,
      );
    });
  });
});

describe('PomodoroScreen', () => {
  it('offers to conclude the focused appointment during the break', async () => {
    const appointment = makeAppointment();
    mockUseAppointments.mockReturnValue({
      ...mockUseAppointments(),
      appointments: [appointment],
    });
    mockUsePomodoro.mockReturnValue({
      ...defaultPomodoroState,
      phase: 'break',
      completedFocusSessions: 1,
      target: { id: appointment.id, title: appointment.title },
    });
    await render(<PomodoroScreen />);

    await fireEvent.press(
      screen.getByRole('button', { name: `Concluir ${appointment.title}` }),
    );

    expect(updateAppointmentOutcome).toHaveBeenCalledWith(
      appointment.id,
      'completed',
      60,
    );
  });

  it('renders the configured timer and connects the focus and reset controls', async () => {
    await render(<PomodoroScreen />);

    expect(screen.getByLabelText('Tempo restante 25:00')).toBeTruthy();
    expect(screen.getByText('25 min de foco, 5 de pausa')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Iniciar foco' }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reiniciar intervalo' }),
    );

    expect(toggleTimer).toHaveBeenCalledTimes(1);
    expect(resetTimer).toHaveBeenCalledTimes(1);
  });

  it('shows only the protection seal and requires confirmation to exit', async () => {
    mockUsePomodoro.mockReturnValue({
      ...defaultPomodoroState,
      isFocusMode: true,
      target: { id: 'target-1', title: 'Revisar planejamento' },
      remainingSeconds: 12 * 60,
    });
    const alertSpy = jest.spyOn(Alert, 'alert');

    await render(<PomodoroScreen />);

    expect(screen.getByText('SELO DE PROTEÇÃO')).toBeTruthy();
    expect(screen.getByLabelText('Tempo restante 12:00')).toBeTruthy();
    expect(screen.getByText('Revisar planejamento')).toBeTruthy();
    expect(screen.queryByText('25 min de foco, 5 de pausa')).toBeNull();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Encerrar selo' }),
    );
    const buttons = alertSpy.mock.calls[0][2];
    buttons?.[1].onPress?.();

    expect(exitFocusMode).toHaveBeenCalledTimes(1);
  });

  it('saves customized focus and break durations', async () => {
    await render(<PomodoroScreen />);
    await fireEvent.press(screen.getByText('25 min de foco, 5 de pausa'));

    await fireEvent.changeText(
      screen.getByLabelText('Duração do foco em minutos'),
      '40',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Duração da pausa em minutos'),
      '8',
    );
    await fireEvent.press(screen.getByText('Salvar'));

    expect(updatePomodoroSettings).toHaveBeenCalledWith({
      focusMinutes: 40,
      breakMinutes: 8,
    });
    expect(
      await screen.findByText('Tempos atualizados para os próximos intervalos.'),
    ).toBeTruthy();
  });

  it('rejects a pause duration outside the allowed range', async () => {
    await render(<PomodoroScreen />);
    await fireEvent.press(screen.getByText('25 min de foco, 5 de pausa'));

    await fireEvent.changeText(
      screen.getByLabelText('Duração da pausa em minutos'),
      '0',
    );
    await fireEvent.press(screen.getByText('Salvar'));

    expect(
      await screen.findByText('A pausa deve estar entre 1 e 60 minutos.'),
    ).toBeTruthy();
    expect(updatePomodoroSettings).not.toHaveBeenCalled();
  });
});
