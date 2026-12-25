import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { calculateDecisionInsights } from '../lib/decisionInsights';
import {
  formatDateKey,
  parseDateKey,
  type Appointment,
  type AppointmentOutcome,
} from '../lib/appointments';
import { getExecutedMinutesForOutcome } from '../lib/appointmentOutcomes';
import { calculateTodoHistoryInsights } from '../lib/todoHistory';
import { useAppointments } from '../providers/AppointmentsProvider';
import { useTodos } from '../providers/TodosProvider';
import { styles } from '../styles/insights.styles';
import { AppointmentOutcomeModal } from './home/AppointmentOutcomeModal';
import { AppointmentReviewList } from './home/AppointmentReviewList';
import { TodoHistoryDashboard } from './insights/TodoHistoryDashboard';
import { Panel } from './ui/Panel';
import { SegmentBar } from './ui/SegmentBar';

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) {
    return `${remainingMinutes} min`;
  }
  return remainingMinutes === 0
    ? `${hours} h`
    : `${hours} h ${remainingMinutes} min`;
}

export function InsightsScreen() {
  const {
    appointments,
    isLoading,
    loadError,
    reloadAppointments,
    updateAppointmentOutcome,
  } = useAppointments();
  const {
    historyTodos,
    isHistoryLoading,
    historyError,
    templates,
    reloadTodos,
  } = useTodos();
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [selectedOutcome, setSelectedOutcome] =
    useState<AppointmentOutcome | null>(null);
  const [partialMinutesInput, setPartialMinutesInput] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSavingOutcome, setIsSavingOutcome] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const todayKey = formatDateKey(new Date());
  const insights = useMemo(
    () =>
      calculateDecisionInsights(
        appointments,
        parseDateKey(todayKey) ?? new Date(),
      ),
    [appointments, todayKey],
  );
  const todoInsights = useMemo(
    () =>
      calculateTodoHistoryInsights(
        historyTodos,
        parseDateKey(todayKey) ?? new Date(),
      ),
    [historyTodos, todayKey],
  );
  const recentMaximum = Math.max(
    1,
    ...insights.recentDays.map((day) =>
      Math.max(day.plannedMinutes, day.executedMinutes),
    ),
  );
  const appointmentsToReview = useMemo(
    () =>
      appointments
        .filter(
          (appointment) =>
            appointment.date <= todayKey &&
            (appointment.date === todayKey ||
              appointment.outcomeStatus === null),
        )
        .sort(
          (first, second) =>
            second.date.localeCompare(first.date) ||
            first.time.localeCompare(second.time),
        ),
    [appointments, todayKey],
  );

  function openReview(appointment: Appointment) {
    setSelectedAppointment(appointment);
    setSelectedOutcome(
      appointment.outcomeStatus === 'partial' ? 'partial' : null,
    );
    setPartialMinutesInput(
      appointment.outcomeStatus === 'partial' && appointment.executedMinutes
        ? String(appointment.executedMinutes)
        : '',
    );
    setReviewError(null);
  }

  function closeReview() {
    if (isSavingOutcome) {
      return;
    }
    setSelectedAppointment(null);
    setSelectedOutcome(null);
    setReviewError(null);
  }

  async function saveOutcome(status: AppointmentOutcome) {
    if (!selectedAppointment) {
      return;
    }

    const executedMinutes = getExecutedMinutesForOutcome(
      selectedAppointment,
      status,
      partialMinutesInput,
    );
    if (executedMinutes === null) {
      setReviewError('Informe os minutos realmente executados.');
      return;
    }

    setIsSavingOutcome(true);
    setReviewError(null);
    try {
      await updateAppointmentOutcome(
        selectedAppointment.id,
        status,
        executedMinutes,
      );
      setSelectedAppointment(null);
      setSelectedOutcome(null);
    } catch (error) {
      console.error('Não foi possível registrar a decisão do compromisso.', error);
      setReviewError('Não foi possível salvar. Tente novamente.');
    } finally {
      setIsSavingOutcome(false);
    }
  }

  const execution = insights.executionPercent;

  return (
    <View style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {loadError ? (
          <>
            <Text style={styles.errorText}>{loadError}</Text>
            <Pressable accessibilityRole="button" onPress={reloadAppointments}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </>
        ) : isLoading ? (
          <Text style={styles.message}>Lendo seu histórico...</Text>
        ) : (
          <>
            <Text style={styles.score}>
              {execution === null ? '--' : `${Math.round(execution)}%`}
            </Text>
            <Text style={styles.scoreLabel}>do planejado, feito</Text>
            <SegmentBar progress={(execution ?? 0) / 100} />

            {insights.reviewedAppointments === 0 ? (
              <Text style={styles.message}>
                Feche um compromisso para ver seus padrões.
              </Text>
            ) : (
              <>
                <Panel style={styles.recommendation}>
                  <Text style={styles.recommendationTitle}>
                    {insights.recommendation.title}
                  </Text>
                  <Text style={styles.recommendationDetail}>
                    {insights.recommendation.detail}
                  </Text>
                </Panel>
                <View style={styles.weekdayColumns}>
                  {insights.weekdays.map((weekday) => (
                    <View
                      key={weekday.weekdayIndex}
                      accessible
                      accessibilityRole="text"
                      accessibilityLabel={`${weekday.label}: ${weekday.executionPercent === null ? 'sem dados' : `${Math.round(weekday.executionPercent)} por cento de execução`} em ${weekday.reviewedAppointments} compromissos revisados`}
                      style={styles.weekdayColumn}
                    >
                      <View style={styles.weekdayTrack}>
                        <View
                          style={[
                            styles.weekdayBar,
                            {
                              height: `${Math.min(100, weekday.executionPercent ?? 0)}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text numberOfLines={1} style={styles.weekdayLabel}>
                        {weekday.label.slice(0, 3)}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        )}

        {!isLoading && !loadError && appointmentsToReview.length > 0 ? (
          <AppointmentReviewList
            appointments={appointmentsToReview}
            onReview={openReview}
          />
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showDetails }}
          onPress={() => setShowDetails((open) => !open)}
          style={styles.detailsToggle}
        >
          <Text style={styles.detailsToggleText}>
            {showDetails ? 'Ocultar detalhes' : 'Ver detalhes'}
          </Text>
        </Pressable>

        {showDetails ? (
          <>
            {insights.reviewedAppointments > 0 ? (
              <View style={styles.section}>
              <Text style={styles.chartTitle}>Últimos dias revisados</Text>
              {insights.recentDays.length === 0 ? (
                <Text style={styles.chartEmptyText}>
                  Ainda não há dias revisados neste período.
                </Text>
              ) : (
                <View style={styles.chartList}>
                  {insights.recentDays.map((day) => (
                    <View
                      key={day.dateKey}
                      accessibilityRole="text"
                      accessibilityLabel={`${day.label}: ${formatDuration(day.plannedMinutes)} planejados e ${formatDuration(day.executedMinutes)} executados`}
                      style={styles.dayChartRow}
                    >
                      <Text style={styles.dayLabel}>{day.label}</Text>
                      <View style={styles.dayBars}>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.plannedBar,
                              {
                                width: `${(day.plannedMinutes / recentMaximum) * 100}%`,
                              },
                            ]}
                          />
                        </View>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.executedBar,
                              {
                                width: `${(day.executedMinutes / recentMaximum) * 100}%`,
                              },
                            ]}
                          />
                        </View>
                      </View>
                      <Text style={styles.dayValue}>
                        {formatDuration(day.executedMinutes)}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={styles.plannedLegendDot} />
                  <Text style={styles.legendText}>Planejado</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={styles.executedLegendDot} />
                  <Text style={styles.legendText}>Executado</Text>
                </View>
              </View>
                <Text style={styles.chartNote}>
                  {insights.reviewedAppointments} compromissos revisados em{' '}
                  {insights.reviewedDays} dias.{' '}
                  {formatDuration(insights.totalExecutedMinutes)} executados de{' '}
                  {formatDuration(insights.totalPlannedMinutes)} planejados.
                </Text>
              </View>
            ) : null}
            <TodoHistoryDashboard
              activeRoutineCount={
                templates.filter((template) => template.isActive).length
              }
              error={historyError}
              insights={todoInsights}
              isLoading={isHistoryLoading}
              onRetry={reloadTodos}
            />
          </>
        ) : null}
      </ScrollView>
      <AppointmentOutcomeModal
        appointment={selectedAppointment}
        selectedOutcome={selectedOutcome}
        partialMinutesInput={partialMinutesInput}
        error={reviewError}
        isSaving={isSavingOutcome}
        onClose={closeReview}
        onSelectPartial={() => {
          setSelectedOutcome('partial');
          setReviewError(null);
        }}
        onPartialMinutesChange={setPartialMinutesInput}
        onSave={(status) => void saveOutcome(status)}
      />
    </View>
  );
}
