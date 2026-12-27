import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 104,
  },
  periodToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  periodTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 32,
    textTransform: 'uppercase',
  },
  arrowButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  modeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 14,
  },
  modeButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.line,
  },
  selectedModeButton: {
    borderBottomColor: colors.accent,
  },
  modeButtonText: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  selectedModeButtonText: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
  },
  todayButton: {
    minHeight: 36,
    justifyContent: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 8,
  },
  todayButtonText: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  calendarCard: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  weekdayText: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  dateRow: {
    flexDirection: 'row',
  },
  monthDateCell: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  selectedDateCell: {
    backgroundColor: colors.accent,
  },
  todayDateCell: {
    backgroundColor: colors.accentWash,
  },
  monthDateText: {
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  outsideMonthText: {
    color: colors.dimmed,
  },
  todayDateText: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
  },
  selectedDateText: {
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
  },
  dateIndicator: {
    width: 5,
    height: 5,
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
    backgroundColor: colors.accent,
  },
  todayIndicator: {},
  selectedIndicator: {
    backgroundColor: colors.accentInk,
  },
  weekCard: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  weekDateCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  selectedWeekDateCell: {
    backgroundColor: colors.accent,
  },
  weekDateLabel: {
    fontSize: 9,
  },
  selectedWeekDateLabel: {
    color: colors.accentInk,
  },
  weekDateNumber: {
    marginTop: 4,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
  },
  weekIndicator: {
    width: 5,
    height: 5,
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
    marginTop: 24,
  },
  agendaDate: {
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  appointmentRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  timeColumn: {
    width: 68,
  },
  startTime: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 15,
  },
  endTime: {
    marginTop: 2,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  appointmentDetails: {
    flex: 1,
    minWidth: 0,
  },
  appointmentTitle: {
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
    lineHeight: 20,
  },
  appointmentNotes: {
    marginTop: 4,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 17,
  },
  appointmentActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 10,
    paddingLeft: 68,
  },
  action: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  focusAction: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  focusText: {
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  editText: {
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  deleteText: {
    color: colors.error,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  disabled: {
    opacity: 0.45,
  },
  message: {
    paddingVertical: 18,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  errorText: {
    paddingTop: 14,
    color: colors.error,
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  retryText: {
    paddingVertical: 12,
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 13,
    textTransform: 'uppercase',
  },
  createButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  pressed: {
    opacity: 0.6,
  },
});
