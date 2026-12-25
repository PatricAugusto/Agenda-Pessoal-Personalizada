import { createContext, useContext } from 'react';

export const appPages = [
  { id: 'home', label: 'Início' },
  { id: 'calendar', label: 'Calendário' },
  { id: 'pomodoro', label: 'Pomodoro' },
  { id: 'todo', label: 'Tarefas' },
  { id: 'insights', label: 'Insights' },
] as const;

export type AppPage = (typeof appPages)[number]['id'];

export const PagerContext = createContext<{
  goToPage: (page: AppPage) => void;
}>({ goToPage: () => {} });

export function usePager() {
  return useContext(PagerContext);
}
