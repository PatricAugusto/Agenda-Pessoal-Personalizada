import { useMemo, useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { colors } from '../theme/colors';
import { styles } from '../styles/insights.styles';
import { AppointmentOutcomeModal } from './home/AppointmentOutcomeModal';
import { AppointmentReviewList } from './home/AppointmentReviewList';
import { TodoHistoryDashboard } from './insights/TodoHistoryDashboard';
import { ArkaBrand } from './ArkaBrand';
import { BottomNavigation } from './BottomNavigation';
import { GlassCanvas, GlassSurface } from './GlassSurface';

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

  return (
    <GlassCanvas>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <ArkaBrand />
            <Text style={styles.headerBadge}>PADRÕES · 30 DIAS</Text>
          </View>

          <View style={styles.greeting}>
            <Text style={styles.eyebrow}>OBSERVATÓRIO ARKANO</Text>
            <Text style={styles.title}>Histórico de decisões e padrões</Text>
            <Text style={styles.subtitle}>
              Leituras práticas do que você planejou e do que realmente
              aconteceu.
            </Text>
          </View>

          <TodoHistoryDashboard
            activeRoutineCount={
              templates.filter((template) => template.isActive).length
            }
            error={historyError}
            insights={todoInsights}
            isLoading={isHistoryLoading}
            onRetry={reloadTodos}
          />

          {loadError ? (
            <GlassSurface style={styles.emptyCard}>
              <Text style={styles.emptyText}>{loadError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={reloadAppointments}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}
              >
                <RotateCcw color={colors.gold} size={14} />
                <Text style={styles.retryText}>Tentar novamente</Text>
              </Pressable>
            </GlassSurface>
          ) : isLoading ? (
            <GlassSurface style={styles.emptyCard}>
              <Text style={styles.emptyText}>Lendo seu histórico...</Text>
            </GlassSurface>
          ) : insights.reviewedAppointments === 0 ? (
            <GlassSurface style={styles.emptyCard}>
              <View style={styles.recommendationIcon}>
                <Lightbulb color={colors.gold} size={18} />
              </View>
              <Text style={styles.recommendationTitle}>
                Seu histórico começa com uma revisão
              </Text>
              <Text style={styles.emptyText}>
                Registre se os compromissos foram concluídos, parciais ou
                desfeitos. Assim, os padrões mostram decisões reais, não
                suposições.
              </Text>
            </GlassSurface>
          ) : (
            <>
              <GlassSurface style={styles.recommendationCard}>
                <View style={styles.recommendationHeading}>
                  <View style={styles.recommendationIcon}>
                    <Lightbulb color={colors.gold} size={18} />
                  </View>
                  <Text style={styles.sectionEyebrow}>LEITURA PRÁTICA</Text>
                </View>
                <Text style={styles.recommendationTitle}>
                  {insights.recommendation.title}
                </Text>
                <Text style={styles.recommendationDetail}>
                  {insights.recommendation.detail}
                </Text>
              </GlassSurface>

              <View style={styles.summaryRow}>
                <GlassSurface style={styles.summaryCard}>
                  <Text style={styles.summaryValue}>
                    {insights.completedPercent === null
                      ? '—'
                      : `${Math.round(insights.completedPercent)}%`}
                  </Text>
                  <Text style={styles.summaryLabel}>concluídos</Text>
                </GlassSurface>
                <GlassSurface style={styles.summaryCard}>
                  <Text style={styles.summaryValue}>
                    {insights.executionPercent === null
                      ? '—'
                      : `${Math.round(insights.executionPercent)}%`}
                  </Text>
                  <Text style={styles.summaryLabel}>do tempo planejado</Text>
                </GlassSurface>
                <GlassSurface style={styles.summaryCard}>
                  <Text style={styles.summaryValue}>
                    {insights.reviewedDays}
                  </Text>
                  <Text style={styles.summaryLabel}>dias revisados</Text>
                </GlassSurface>
              </View>

              <GlassSurface style={styles.chartCard}>
                <Text style={styles.sectionEyebrow}>PLANO × EXECUÇÃO</Text>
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
              </GlassSurface>

              <GlassSurface style={styles.chartCard}>
                <Text style={styles.sectionEyebrow}>RITMO DA SEMANA</Text>
                <Text style={styles.chartTitle}>Execução por dia</Text>
                {insights.weekdays.length === 0 ? (
                  <Text style={styles.chartEmptyText}>
                    Revise alguns compromissos para revelar seu ritmo.
                  </Text>
                ) : (
                  <View style={styles.weekdayList}>
                    {insights.weekdays.map((weekday) => (
                      <View
                        key={weekday.weekdayIndex}
                        accessibilityRole="text"
                        accessibilityLabel={`${weekday.label}: ${weekday.executionPercent === null ? 'sem dados' : `${Math.round(weekday.executionPercent)} por cento de execução`} em ${weekday.reviewedAppointments} compromissos revisados`}
                        style={styles.weekdayRow}
                      >
                        <Text style={styles.weekdayLabel}>{weekday.label}</Text>
                        <View style={styles.weekdayTrack}>
                          <View
                            style={[
                              styles.weekdayBar,
                              {
                                width: `${Math.min(100, weekday.executionPercent ?? 0)}%`,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.weekdayValue}>
                          {weekday.executionPercent === null
                            ? '—'
                            : `${Math.round(weekday.executionPercent)}%`}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
                <Text style={styles.chartNote}>
                  {insights.reviewedAppointments} compromissos revisados ·{' '}
                  {formatDuration(insights.totalExecutedMinutes)} executados de{' '}
                  {formatDuration(insights.totalPlannedMinutes)} planejados
                </Text>
              </GlassSurface>
            </>
          )}

          {!isLoading && !loadError ? (
            <AppointmentReviewList
              appointments={appointmentsToReview}
              onReview={openReview}
            />
          ) : null}

          <Text style={styles.footer}>
            Padrões calculados apenas com compromissos revisados.
          </Text>
        </ScrollView>
        <BottomNavigation activeTab="insights" />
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
      </SafeAreaView>
    </GlassCanvas>
  );
}
