import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { formatDateKey } from '../lib/appointments';
import {
  ensureTodoTemplatesForDate,
  deleteTodo as persistTodoDeletion,
  deleteTodoTemplate as persistTodoTemplateDeletion,
  updateTodoTitle,
  getTodosForDate,
  getTodoTemplates,
  insertTodo,
  insertTodoTemplate,
  getTodoHistory,
  setTodoTemplateActive as persistTodoTemplateActive,
  updateTodoCompletion,
  updateTodoTemplate as persistTodoTemplateUpdate,
  type Todo,
  type TodoTemplate,
} from '../lib/todos';

interface TodosContextValue {
  todos: Todo[];
  historyTodos: Todo[];
  isHistoryLoading: boolean;
  historyError: string | null;
  templates: TodoTemplate[];
  selectedDate: string;
  isLoading: boolean;
  loadError: string | null;
  setSelectedDate: (date: string) => void;
  addTodo: (title: string) => Promise<void>;
  addTodoTemplate: (title: string) => Promise<void>;
  updateTodoTemplate: (templateId: string, title: string) => Promise<void>;
  setTodoTemplateActive: (
    templateId: string,
    isActive: boolean,
  ) => Promise<void>;
  removeTodoTemplate: (templateId: string) => Promise<void>;
  renameTodo: (todoId: string, title: string) => Promise<void>;
  toggleTodo: (todoId: string, isCompleted: boolean) => Promise<void>;
  removeTodo: (todoId: string) => Promise<void>;
  reloadTodos: () => void;
}

const TodosContext = createContext<TodosContextValue | null>(null);

function sortTodos(todos: Todo[]) {
  return [...todos].sort(
    (first, second) =>
      Number(first.isCompleted) - Number(second.isCompleted) ||
      first.createdAt - second.createdAt ||
      first.id.localeCompare(second.id),
  );
}

function sortTemplates(templates: TodoTemplate[]) {
  return [...templates].sort(
    (first, second) =>
      Number(second.isActive) - Number(first.isActive) ||
      first.createdAt - second.createdAt ||
      first.id.localeCompare(second.id),
  );
}

function sortHistory(todos: Todo[]) {
  return [...todos].sort(
    (first, second) =>
      first.date.localeCompare(second.date) ||
      first.createdAt - second.createdAt ||
      first.id.localeCompare(second.id),
  );
}

function isWithinHistoryWindow(date: string) {
  const today = new Date();
  const firstDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 29,
  );
  const todayKey = formatDateKey(today);
  return date >= formatDateKey(firstDay) && date <= todayKey;
}

export function TodosProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [historyTodos, setHistoryTodos] = useState<Todo[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<TodoTemplate[]>([]);
  const [selectedDate, setSelectedDateState] = useState(() =>
    formatDateKey(new Date()),
  );
  const selectedDateRef = useRef(selectedDate);
  const lastKnownTodayRef = useRef(formatDateKey(new Date()));
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestId = useRef(0);

  useEffect(() => {
    const activeRequest = ++requestId.current;
    let isActive = true;

    async function loadDay() {
      const today = formatDateKey(new Date());
      await ensureTodoTemplatesForDate(db, today);
      if (selectedDate !== today) {
        await ensureTodoTemplatesForDate(db, selectedDate);
      }

      const [items, loadedTemplates] = await Promise.all([
        getTodosForDate(db, selectedDate),
        getTodoTemplates(db),
      ]);
      if (isActive && requestId.current === activeRequest) {
        setTodos(items);
        setTemplates(sortTemplates(loadedTemplates));
      }

      try {
        const loadedHistory = await getTodoHistory(db, today);
        if (isActive && requestId.current === activeRequest) {
          setHistoryTodos(sortHistory(loadedHistory));
          setHistoryError(null);
        }
      } catch (error) {
        console.error('Não foi possível carregar o histórico de tarefas.', error);
        if (isActive && requestId.current === activeRequest) {
          setHistoryError('Não foi possível carregar o histórico de tarefas.');
        }
      } finally {
        if (isActive && requestId.current === activeRequest) {
          setIsHistoryLoading(false);
        }
      }
    }

    loadDay()
      .then(() => {
        if (isActive && requestId.current === activeRequest) {
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        console.error('Não foi possível carregar as tarefas do dia.', error);
        if (isActive && requestId.current === activeRequest) {
          setLoadError('Não foi possível carregar as tarefas salvas.');
          setHistoryError('Não foi possível carregar o histórico de tarefas.');
          setIsHistoryLoading(false);
        }
      })
      .finally(() => {
        if (isActive && requestId.current === activeRequest) {
          setLoadedDate(selectedDate);
        }
      });

    return () => {
      isActive = false;
    };
  }, [db, reloadKey, selectedDate]);

  useEffect(() => {
    function syncToday() {
      const today = formatDateKey(new Date());
      const previousToday = lastKnownTodayRef.current;
      if (today === previousToday) {
        return;
      }

      lastKnownTodayRef.current = today;
      setIsHistoryLoading(true);
      setHistoryError(null);
      setReloadKey((current) => current + 1);
      if (selectedDateRef.current === previousToday) {
        selectedDateRef.current = today;
        setSelectedDateState(today);
      }
    }

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncToday();
      }
    });
    const intervalId = setInterval(syncToday, 60_000);

    return () => {
      subscription.remove();
      clearInterval(intervalId);
    };
  }, []);

  const setSelectedDate = useCallback((date: string) => {
    selectedDateRef.current = date;
    setLoadError(null);
    setHistoryError(null);
    setIsHistoryLoading(true);
    setSelectedDateState(date);
  }, []);

  const reloadTodos = useCallback(() => {
    setLoadedDate(null);
    setLoadError(null);
    setHistoryError(null);
    setIsHistoryLoading(true);
    setReloadKey((current) => current + 1);
  }, []);

  const addTodo = useCallback(
    async (title: string) => {
      const date = selectedDateRef.current;
      const todo = await insertTodo(db, title, date);
      if (selectedDateRef.current === date) {
        setTodos((current) => sortTodos([...current, todo]));
      }
      if (isWithinHistoryWindow(date)) {
        setHistoryTodos((current) =>
          sortHistory([...current.filter((item) => item.id !== todo.id), todo]),
        );
      }
    },
    [db],
  );

  const addTodoTemplate = useCallback(
    async (title: string) => {
      const template = await insertTodoTemplate(db, title);
      setTemplates((current) => sortTemplates([...current, template]));
      reloadTodos();
    },
    [db, reloadTodos],
  );

  const updateTemplate = useCallback(
    async (templateId: string, title: string) => {
      await persistTodoTemplateUpdate(
        db,
        templateId,
        title,
        formatDateKey(new Date()),
      );
      setTemplates((current) =>
        sortTemplates(
          current.map((template) =>
            template.id === templateId
              ? { ...template, title: title.trim() }
              : template,
          ),
        ),
      );
      reloadTodos();
    },
    [db, reloadTodos],
  );

  const setTemplateActive = useCallback(
    async (templateId: string, isActive: boolean) => {
      await persistTodoTemplateActive(db, templateId, isActive);
      setTemplates((current) =>
        sortTemplates(
          current.map((template) =>
            template.id === templateId ? { ...template, isActive } : template,
          ),
        ),
      );
      if (isActive) {
        reloadTodos();
      }
    },
    [db, reloadTodos],
  );

  const removeTemplate = useCallback(
    async (templateId: string) => {
      await persistTodoTemplateDeletion(
        db,
        templateId,
        formatDateKey(new Date()),
      );
      setTemplates((current) =>
        current.filter((template) => template.id !== templateId),
      );
      reloadTodos();
    },
    [db, reloadTodos],
  );

  const renameTodo = useCallback(
    async (todoId: string, title: string) => {
      await updateTodoTitle(db, todoId, title);
      const rename = (current: Todo[]) =>
        current.map((todo) =>
          todo.id === todoId ? { ...todo, title: title.trim() } : todo,
        );
      setTodos(rename);
      setHistoryTodos(rename);
    },
    [db],
  );

  const toggleTodo = useCallback(
    async (todoId: string, isCompleted: boolean) => {
      const date = selectedDateRef.current;
      await updateTodoCompletion(db, todoId, isCompleted);
      if (selectedDateRef.current === date) {
        setTodos((current) =>
          sortTodos(
            current.map((todo) =>
              todo.id === todoId ? { ...todo, isCompleted } : todo,
            ),
          ),
        );
      }
      setHistoryTodos((current) =>
        current.map((todo) =>
          todo.id === todoId ? { ...todo, isCompleted } : todo,
        ),
      );
    },
    [db],
  );

  const removeTodo = useCallback(
    async (todoId: string) => {
      const date = selectedDateRef.current;
      await persistTodoDeletion(db, todoId);
      if (selectedDateRef.current === date) {
        setTodos((current) => current.filter((todo) => todo.id !== todoId));
      }
      setHistoryTodos((current) =>
        current.filter((todo) => todo.id !== todoId),
      );
    },
    [db],
  );

  return (
    <TodosContext.Provider
      value={{
        todos,
        historyTodos,
        isHistoryLoading,
        historyError,
        templates,
        selectedDate,
        isLoading: loadedDate !== selectedDate,
        loadError,
        setSelectedDate,
        addTodo,
        addTodoTemplate,
        updateTodoTemplate: updateTemplate,
        setTodoTemplateActive: setTemplateActive,
        removeTodoTemplate: removeTemplate,
        renameTodo,
        toggleTodo,
        removeTodo,
        reloadTodos,
      }}
    >
      {children}
    </TodosContext.Provider>
  );
}

export function useTodos() {
  const context = useContext(TodosContext);
  if (!context) {
    throw new Error('useTodos precisa estar dentro de TodosProvider.');
  }

  return context;
}
