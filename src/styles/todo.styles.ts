import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const action = {
  color: colors.accent,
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
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    marginBottom: 8,
  },
  score: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 112,
    lineHeight: 118,
  },
  scoreLabel: {
    paddingBottom: 18,
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 13,
    textTransform: 'uppercase',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  dateArrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateLabel: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 12,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  todayButton: {
    alignSelf: 'center',
    paddingVertical: 10,
  },
  todayButtonText: action,
  inputRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: 14,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  addButton: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  disabledButton: {
    opacity: 0.35,
  },
  taskRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  checkbox: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  checkboxCompleted: {
    backgroundColor: colors.accent,
  },
  taskTitle: {
    flex: 1,
    paddingVertical: 8,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  taskTitleCompleted: {
    color: colors.dimmed,
    textDecorationLine: 'line-through',
  },
  rowAction: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageText: {
    paddingVertical: 20,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  errorText: {
    paddingVertical: 8,
    color: colors.error,
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  retryText: {
    ...action,
    paddingVertical: 10,
  },
  routineToggle: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 20,
  },
  routineToggleText: action,
  routineList: {
    marginTop: 4,
  },
  routineRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  routineCopy: {
    flex: 1,
    paddingVertical: 8,
  },
  routineTitle: {
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  routineStatus: {
    marginTop: 4,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  cancelEditButton: {
    minHeight: 40,
    justifyContent: 'center',
  },
  cancelEditText: {
    ...action,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.6,
  },
});
