jest.mock('lucide-react-native', () => {
  const createIcon = () => {
    const Icon = () => null;
    return Icon;
  };

  return new Proxy(
    { __esModule: true },
    {
      get(target, property: string | symbol) {
        if (property in target) {
          return target[property as keyof typeof target];
        }
        return createIcon();
      },
    },
  );
});

jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  router: {
    navigate: jest.fn(),
    push: jest.fn(),
  },
}));

jest.mock('../providers/AppointmentsProvider', () => ({
  useAppointments: jest.fn(),
}));

jest.mock('../providers/TodosProvider', () => ({
  useTodos: jest.fn(),
}));

jest.mock('../providers/PomodoroProvider', () => ({
  usePomodoro: jest.fn(),
  breakDurationSeconds: 5 * 60,
  focusDurationSeconds: 25 * 60,
}));

beforeEach(() => {
  jest.clearAllMocks();
});
