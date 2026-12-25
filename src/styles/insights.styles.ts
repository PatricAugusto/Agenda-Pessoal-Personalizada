import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const mono = {
  color: colors.textMuted,
  fontFamily: fonts.mono,
  fontSize: 11,
};
const heading = {
  color: colors.text,
  fontFamily: fonts.monoBold,
  fontSize: 12,
  textTransform: 'uppercase' as const,
};

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  errorText: {
    ...mono,
    color: colors.error,
    fontSize: 13,
  },
  retryText: {
    ...heading,
    paddingVertical: 12,
    color: colors.accent,
  },
  retryButton: {
    alignSelf: 'flex-start',
  },
  message: {
    ...mono,
    marginTop: 20,
    fontSize: 13,
    lineHeight: 19,
  },
  score: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 132,
    lineHeight: 140,
  },
  scoreLabel: {
    ...heading,
    marginBottom: 10,
    color: colors.accent,
  },
  recommendation: {
    marginTop: 24,
    padding: 16,
  },
  recommendationTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 30,
    textTransform: 'uppercase',
  },
  recommendationDetail: {
    ...mono,
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
  },
  weekdayColumns: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 24,
  },
  weekdayColumn: {
    width: 40,
    alignItems: 'center',
  },
  weekdayTrack: {
    alignSelf: 'stretch',
    height: 90,
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  weekdayBar: {
    width: '100%',
    backgroundColor: colors.accent,
  },
  weekdayLabel: {
    ...mono,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  detailsToggle: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 20,
  },
  detailsToggleText: {
    ...heading,
    color: colors.accent,
  },
  section: {
    marginTop: 8,
  },
  chartTitle: heading,
  chartEmptyText: {
    ...mono,
    marginTop: 14,
  },
  chartList: {
    marginTop: 16,
  },
  dayChartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayLabel: {
    ...mono,
    width: 48,
  },
  dayBars: {
    flex: 1,
  },
  barTrack: {
    height: 8,
    marginVertical: 1,
    backgroundColor: colors.line,
  },
  plannedBar: {
    height: '100%',
    backgroundColor: colors.lineStrong,
  },
  executedBar: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  dayValue: {
    ...mono,
    width: 64,
    marginLeft: 8,
    color: colors.text,
    textAlign: 'right',
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  plannedLegendDot: {
    width: 8,
    height: 8,
    backgroundColor: colors.lineStrong,
  },
  executedLegendDot: {
    width: 8,
    height: 8,
    backgroundColor: colors.accent,
  },
  legendText: mono,
  chartNote: {
    ...mono,
    marginTop: 10,
    lineHeight: 17,
  },
  todoDashboard: {
    marginTop: 28,
  },
  todoDashboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  todoDashboardHeading: {
    flex: 1,
    minWidth: 0,
  },
  todoDashboardTitle: heading,
  todoRoutineBadge: {
    ...mono,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  todoDashboardMessage: {
    ...mono,
    marginTop: 12,
    lineHeight: 17,
  },
  todoDashboardError: {
    alignItems: 'flex-start',
  },
  todoRetryButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  todoRetryText: {
    ...heading,
    color: colors.accent,
  },
  todoSummaryRow: {
    flexDirection: 'row',
    marginTop: 14,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  todoSummaryItem: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
    paddingVertical: 10,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  todoSummaryValue: {
    color: colors.accent,
    fontFamily: fonts.display,
    fontSize: 30,
  },
  todoSummaryLabel: {
    ...mono,
    fontSize: 9,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  todoRecommendation: {
    marginTop: 14,
    paddingLeft: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  todoRecommendationTitle: heading,
  todoRecommendationText: {
    ...mono,
    marginTop: 6,
    lineHeight: 17,
  },
  todoChartSection: {
    marginTop: 20,
  },
  todoChartTitle: {
    ...heading,
    marginBottom: 12,
  },
  todoDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  todoDayLabel: {
    ...mono,
    width: 48,
  },
  todoDayTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.line,
  },
  todoDayBar: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  todoDayValue: {
    ...mono,
    width: 40,
    marginLeft: 8,
    color: colors.text,
    textAlign: 'right',
  },
  repeatedTasks: {
    marginTop: 16,
  },
  repeatedTaskRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  repeatedTaskCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  repeatedTaskTitle: {
    ...mono,
    color: colors.text,
    fontSize: 12,
  },
  repeatedTaskMeta: {
    ...mono,
    marginTop: 2,
    fontSize: 10,
  },
  repeatedTaskPercent: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.6,
  },
});
