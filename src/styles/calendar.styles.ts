import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { displayFont } from '../theme/typography';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 104,
  },
  periodToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
  },
  periodTitle: {
    flex: 1,
    color: colors.gold,
    fontFamily: displayFont,
    fontSize: 20,
  },
  arrowButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingLeft: 8,
  },
  modeButton: {
    minHeight: 36,
    justifyContent: 'center',
    marginRight: 20,
  },
  modeButtonText: {
    color: colors.dimmed,
    fontSize: 13,
  },
  selectedModeButtonText: {
    color: colors.text,
    fontWeight: '700',
  },
  todayButton: {
    minHeight: 36,
    justifyContent: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 8,
  },
  todayButtonText: {
    color: colors.cyan,
    fontSize: 13,
  },
  calendarCard: {},
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
  },
  weekdayText: {
    color: colors.dimmed,
    fontSize: 10,
  },
  dateRow: {
    flexDirection: 'row',
  },
  monthDateCell: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
  },
  selectedDateCell: {
    backgroundColor: colors.gold,
  },
  todayDateCell: {
    borderWidth: 1,
    borderColor: colors.cyan,
  },
  monthDateText: {
    color: colors.text,
    fontSize: 15,
  },
  outsideMonthText: {
    color: colors.dimmed,
    opacity: 0.5,
  },
  todayDateText: {
    color: colors.cyan,
  },
  selectedDateText: {
    color: colors.background,
    fontWeight: '800',
  },
  dateIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  indicatorRow: {
    height: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 2,
  },
  appointmentIndicator: {
    backgroundColor: colors.gold,
  },
  todayIndicator: {},
  selectedIndicator: {
    backgroundColor: colors.background,
  },
  weekCard: {
    flexDirection: 'row',
  },
  weekDateCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 24,
  },
  selectedWeekDateCell: {
    backgroundColor: colors.gold,
  },
  weekDateLabel: {
    fontSize: 9,
  },
  selectedWeekDateLabel: {
    color: colors.background,
  },
  weekDateNumber: {
    marginTop: 8,
    color: colors.text,
    fontSize: 16,
  },
  weekIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  weekIndicatorRow: {
    height: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 6,
  },
  agenda: {
    marginTop: 18,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: colors.trackBackground,
  },
  agendaDate: {
    marginTop: 16,
    marginBottom: 4,
    color: colors.textMuted,
    fontSize: 13,
  },
  appointmentRow: {
    flexDirection: 'row',
    paddingVertical: 14,
  },
  timeColumn: {
    width: 62,
  },
  startTime: {
    color: colors.gold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  endTime: {
    marginTop: 2,
    color: colors.dimmed,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  appointmentDetails: {
    flex: 1,
    minWidth: 0,
  },
  appointmentTitle: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
  },
  appointmentNotes: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  appointmentActions: {
    flexDirection: 'row',
    paddingLeft: 62,
    paddingBottom: 8,
  },
  action: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 28,
  },
  focusText: {
    marginLeft: 7,
    color: colors.cyan,
    fontSize: 13,
  },
  deleteText: {
    marginLeft: 7,
    color: colors.error,
    fontSize: 13,
  },
  disabled: {
    opacity: 0.45,
  },
  message: {
    paddingVertical: 14,
    color: colors.dimmed,
    fontSize: 14,
  },
  errorText: {
    paddingTop: 14,
    color: colors.error,
    fontSize: 13,
  },
  retryText: {
    paddingVertical: 12,
    color: colors.gold,
    fontSize: 13,
  },
  createButton: {
    position: 'absolute',
    right: 24,
    bottom: 20,
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    backgroundColor: colors.gold,
    elevation: 4,
  },
  pressed: {
    opacity: 0.6,
  },
});
