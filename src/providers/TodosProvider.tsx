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
  getTodosForDate,
  getTodoTemplates,
  insertTodo,
  insertTodoTemplate,
  setTodoTemplateActive as persistTodoTemplateActive,
  updateTodoCompletion,
  updateTodoTemplate as persistTodoTemplateUpdate,
  type Todo,
  type TodoTemplate,
} from '../lib/todos';

interface TodosContextValue {
  todos: Todo[];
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

export function TodosProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [todos, setTodos] = useState<Todo[]>([]);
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
      await ensureTodoTemplatesForDate(db, selectedDate);
      return Promise.all([
        getTodosForDate(db, selectedDate),
        getTodoTemplates(db),
      ]);
    }

    loadDay()
      .then(([items, loadedTemplates]) => {
        if (isActive && requestId.current === activeRequest) {
          setTodos(items);
          setTemplates(sortTemplates(loadedTemplates));
        }
      })
      .catch((error: unknown) => {
        console.error('Não foi possível carregar as tarefas do dia.', error);
        if (isActive && requestId.current === activeRequest) {
          setLoadError('Não foi possível carregar as tarefas salvas.');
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
    setSelectedDateState(date);
  }, []);

  const reloadTodos = useCallback(() => {
    setLoadedDate(null);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const addTodo = useCallback(
    async (title: string) => {
      const date = selectedDateRef.current;
      const todo = await insertTodo(db, title, date);
      if (selectedDateRef.current === date) {
        setTodos((current) => sortTodos([...current, todo]));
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
    },
    [db],
  );

  return (
    <TodosContext.Provider
      value={{
        todos,
        templates,
        selectedDate,
        isLoading: loadedDate !== selectedDate,
        loadError,
        setSelectedDate,
        addTodo,
        addTodoTemplate,
        updateTodoTemplate: updateTemplate,
        setTodoTemplateActive: setTemplateActive,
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
