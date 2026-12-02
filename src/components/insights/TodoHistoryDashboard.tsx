import { Lightbulb, RotateCcw } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import type { TodoHistoryInsights } from '../../lib/todoHistory';
import { colors } from '../../theme/colors';
import { styles } from '../../styles/insights.styles';
import { GlassSurface } from '../GlassSurface';

export function TodoHistoryDashboard({
  insights,
  activeRoutineCount,
  isLoading,
  error,
  onRetry,
}: {
  insights: TodoHistoryInsights;
  activeRoutineCount: number;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <GlassSurface style={styles.todoDashboard}>
      <View style={styles.todoDashboardHeader}>
        <View style={styles.todoDashboardIcon}>
          <Lightbulb color={colors.cyan} size={17} />
        </View>
        <View style={styles.todoDashboardHeading}>
          <Text style={styles.todoDashboardEyebrow}>MISSÕES · 30 DIAS</Text>
          <Text style={styles.todoDashboardTitle}>Seu ritmo no To-do</Text>
        </View>
        <Text style={styles.todoRoutineBadge}>
          {activeRoutineCount} rotinas
        </Text>
      </View>

      {isLoading ? (
        <Text style={styles.todoDashboardMessage}>
          Lendo o histórico das tarefas...
        </Text>
      ) : error ? (
        <View style={styles.todoDashboardError}>
          <Text style={styles.todoDashboardMessage}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={({ pressed }) => [
              styles.todoRetryButton,
              pressed && styles.pressed,
            ]}
          >
            <RotateCcw color={colors.gold} size={13} />
            <Text style={styles.todoRetryText}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : insights.total === 0 ? (
        <Text style={styles.todoDashboardMessage}>
          Conclua algumas tarefas para descobrir padrões no seu ritmo diário.
        </Text>
      ) : (
        <>
          <View style={styles.todoSummaryRow}>
            <View style={styles.todoSummaryItem}>
              <Text style={styles.todoSummaryValue}>
                {insights.completionPercent === null
                  ? '—'
                  : `${Math.round(insights.completionPercent)}%`}
              </Text>
              <Text style={styles.todoSummaryLabel}>concluídas</Text>
            </View>
            <View style={styles.todoSummaryDivider} />
            <View style={styles.todoSummaryItem}>
              <Text style={styles.todoSummaryValue}>{insights.completed}</Text>
              <Text style={styles.todoSummaryLabel}>feitas</Text>
            </View>
            <View style={styles.todoSummaryDivider} />
            <View style={styles.todoSummaryItem}>
              <Text style={styles.todoSummaryValue}>{insights.pending}</Text>
              <Text style={styles.todoSummaryLabel}>pendentes</Text>
            </View>
            <View style={styles.todoSummaryDivider} />
            <View style={styles.todoSummaryItem}>
              <Text style={styles.todoSummaryValue}>{insights.activeDays}</Text>
              <Text style={styles.todoSummaryLabel}>dias ativos</Text>
            </View>
          </View>

          <View style={styles.todoRecommendation}>
            <Text style={styles.todoRecommendationTitle}>
              {insights.recommendation.title}
            </Text>
            <Text style={styles.todoRecommendationText}>
              {insights.recommendation.detail}
            </Text>
          </View>

          <View style={styles.todoChartSection}>
            <Text style={styles.todoChartTitle}>
              Conclusão por dia · últimos registros
            </Text>
            {insights.recentDays.map((day) => (
              <View
                key={day.date}
                accessibilityRole="text"
                accessibilityLabel={`${day.label}: ${day.completed} de ${day.total} tarefas concluídas`}
                style={styles.todoDayRow}
              >
                <Text style={styles.todoDayLabel}>{day.label}</Text>
                <View style={styles.todoDayTrack}>
                  <View
                    style={[
                      styles.todoDayBar,
                      { width: `${day.completionPercent}%` },
                    ]}
                  />
                </View>
                <Text style={styles.todoDayValue}>
                  {day.completed}/{day.total}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.repeatedTasks}>
            <Text style={styles.todoChartTitle}>Tarefas mais recorrentes</Text>
            {insights.repeatedTasks.length === 0 ? (
              <Text style={styles.todoDashboardMessage}>
                As tarefas repetidas vão aparecer aqui conforme você registra
                novos dias.
              </Text>
            ) : (
              insights.repeatedTasks.map((task) => (
                <View key={task.title} style={styles.repeatedTaskRow}>
                  <View style={styles.repeatedTaskCopy}>
                    <Text numberOfLines={1} style={styles.repeatedTaskTitle}>
                      {task.title}
                    </Text>
                    <Text style={styles.repeatedTaskMeta}>
                      {task.completed} de {task.total} concluídas
                    </Text>
                  </View>
                  <Text style={styles.repeatedTaskPercent}>
                    {Math.round(task.completionPercent)}%
                  </Text>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </GlassSurface>
  );
}
