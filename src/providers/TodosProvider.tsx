import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { formatDateKey } from '../lib/appointments';
import {
  deleteTodo as persistTodoDeletion,
  getTodosForDate,
  insertTodo,
  updateTodoCompletion,
  type Todo,
} from '../lib/todos';

interface TodosContextValue {
  todos: Todo[];
  selectedDate: string;
  isLoading: boolean;
  loadError: string | null;
  setSelectedDate: (date: string) => void;
  addTodo: (title: string) => Promise<void>;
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

export function TodosProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedDate, setSelectedDateState] = useState(() =>
    formatDateKey(new Date()),
  );
  const selectedDateRef = useRef(selectedDate);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestId = useRef(0);

  useEffect(() => {
    const activeRequest = ++requestId.current;
    let isActive = true;

    getTodosForDate(db, selectedDate)
      .then((items) => {
        if (isActive && requestId.current === activeRequest) {
          setTodos(items);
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

  const setSelectedDate = useCallback((date: string) => {
    selectedDateRef.current = date;
    setLoadError(null);
    setSelectedDateState(date);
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

  const reloadTodos = useCallback(() => {
    setLoadedDate(null);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return (
    <TodosContext.Provider
      value={{
        todos,
        selectedDate,
        isLoading: loadedDate !== selectedDate,
        loadError,
        setSelectedDate,
        addTodo,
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
