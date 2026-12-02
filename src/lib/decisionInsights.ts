import {
  formatDateKey,
  parseDateKey,
  type Appointment,
} from './appointments';
import { plannedMinutesForAppointment } from './productivityMetrics';

const historyDays = 30;
const weekdayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export interface DecisionDayPattern {
  dateKey: string;
  label: string;
  plannedMinutes: number;
  executedMinutes: number;
  reviewedAppointments: number;
}

export interface DecisionWeekdayPattern {
  weekdayIndex: number;
  label: string;
  plannedMinutes: number;
  executedMinutes: number;
  reviewedAppointments: number;
  executionPercent: number | null;
}

export interface DecisionInsights {
  reviewedAppointments: number;
  reviewedDays: number;
  completedPercent: number | null;
  executionPercent: number | null;
  totalPlannedMinutes: number;
  totalExecutedMinutes: number;
  recentDays: DecisionDayPattern[];
  weekdays: DecisionWeekdayPattern[];
  recommendation: {
    title: string;
    detail: string;
  };
}

function executedMinutes(appointment: Appointment) {
  if (appointment.outcomeStatus === 'undone') {
    return 0;
  }
  if (appointment.outcomeStatus === 'completed') {
    return appointment.executedMinutes ??
      plannedMinutesForAppointment(appointment);
  }
  return appointment.executedMinutes ?? 0;
}

function getRecommendation(
  reviewedAppointments: number,
  completedPercent: number | null,
  executionPercent: number | null,
  weekdays: DecisionWeekdayPattern[],
) {
  if (reviewedAppointments < 5) {
    return {
      title: 'Construa seu histórico',
      detail:
        'Registre como os próximos compromissos terminaram. Com cinco revisões, as tendências ficam mais úteis para ajustar sua rotina.',
    };
  }

  if (completedPercent !== null && completedPercent < 60) {
    return {
      title: 'Reduza o volume antes de priorizar',
      detail: `Você concluiu ${Math.round(completedPercent)}% dos compromissos revisados. Escolha menos prioridades por dia e reserve espaço para imprevistos.`,
    };
  }

  if (executionPercent !== null && executionPercent < 75) {
    return {
      title: 'Planeje com mais margem',
      detail: `Seu tempo executado está em ${Math.round(executionPercent)}% do planejado. Experimente deixar cerca de 25% da agenda livre para transições e tarefas que se estendem.`,
    };
  }

  const strongestWeekday = weekdays
    .filter(
      (weekday) =>
        weekday.reviewedAppointments >= 2 &&
        weekday.executionPercent !== null,
    )
    .sort(
      (first, second) =>
        (second.executionPercent ?? 0) - (first.executionPercent ?? 0),
    )[0];

  if (
    strongestWeekday &&
    strongestWeekday.executionPercent !== null
  ) {
    return {
      title: `Seu melhor ritmo: ${strongestWeekday.label}`,
      detail: `Nesse dia, você executa ${Math.round(strongestWeekday.executionPercent)}% do tempo planejado. Preserve esse espaço para atividades que exigem mais concentração.`,
    };
  }

  return {
    title: 'Mantenha o ritmo sustentável',
    detail:
      'Seu histórico recente está equilibrado. Continue revisando os compromissos e proteja intervalos livres entre atividades.',
  };
}

export function calculateDecisionInsights(
  appointments: readonly Appointment[],
  today: Date,
): DecisionInsights {
  const firstDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - historyDays + 1,
  );
  const firstDayKey = formatDateKey(firstDay);
  const todayKey = formatDateKey(today);
  const byDate = new Map<string, DecisionDayPattern>();
  const weekdays = weekdayNames.map(
    (label, weekdayIndex): DecisionWeekdayPattern => ({
      weekdayIndex,
      label,
      plannedMinutes: 0,
      executedMinutes: 0,
      reviewedAppointments: 0,
      executionPercent: null,
    }),
  );
  let reviewedAppointments = 0;
  let completedAppointments = 0;
  let totalPlannedMinutes = 0;
  let totalExecutedMinutes = 0;

  for (const appointment of appointments) {
    if (
      appointment.date < firstDayKey ||
      appointment.date > todayKey ||
      appointment.outcomeStatus === null
    ) {
      continue;
    }

    const date = parseDateKey(appointment.date);
    if (!date) {
      continue;
    }

    const planned = plannedMinutesForAppointment(appointment);
    const executed = executedMinutes(appointment);
    const daily = byDate.get(appointment.date) ?? {
      dateKey: appointment.date,
      label: `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`,
      plannedMinutes: 0,
      executedMinutes: 0,
      reviewedAppointments: 0,
    };
    daily.plannedMinutes += planned;
    daily.executedMinutes += executed;
    daily.reviewedAppointments += 1;
    byDate.set(appointment.date, daily);

    const weekday = weekdays[date.getDay()];
    weekday.plannedMinutes += planned;
    weekday.executedMinutes += executed;
    weekday.reviewedAppointments += 1;
    reviewedAppointments += 1;
    completedAppointments += Number(appointment.outcomeStatus === 'completed');
    totalPlannedMinutes += planned;
    totalExecutedMinutes += executed;
  }

  for (const weekday of weekdays) {
    weekday.executionPercent =
      weekday.plannedMinutes > 0
        ? (weekday.executedMinutes / weekday.plannedMinutes) * 100
        : null;
  }

  const recentDays = [...byDate.values()]
    .sort((first, second) => second.dateKey.localeCompare(first.dateKey))
    .slice(0, 7)
    .reverse();
  const completedPercent =
    reviewedAppointments > 0
      ? (completedAppointments / reviewedAppointments) * 100
      : null;
  const executionPercent =
    totalPlannedMinutes > 0
      ? (totalExecutedMinutes / totalPlannedMinutes) * 100
      : null;
  const weekdaysWithData = weekdays.filter(
    (weekday) => weekday.reviewedAppointments > 0,
  );

  return {
    reviewedAppointments,
    reviewedDays: byDate.size,
    completedPercent,
    executionPercent,
    totalPlannedMinutes,
    totalExecutedMinutes,
    recentDays,
    weekdays: weekdaysWithData,
    recommendation: getRecommendation(
      reviewedAppointments,
      completedPercent,
      executionPercent,
      weekdaysWithData,
    ),
  };
}
