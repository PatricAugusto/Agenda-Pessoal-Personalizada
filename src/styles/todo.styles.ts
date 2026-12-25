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
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 32,
  },
  ringValue: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 38,
  },
  ringLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  dateArrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateLabel: {
    flexShrink: 1,
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  todayButton: {
    alignSelf: 'center',
    paddingVertical: 6,
  },
  todayButtonText: {
    color: colors.cyan,
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 48,
    color: colors.text,
    fontSize: 15,
  },
  addButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.35,
  },
  taskRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  checkboxCompleted: {
    borderColor: colors.cyan,
    backgroundColor: colors.cyan,
  },
  taskTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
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
    paddingVertical: 18,
    color: colors.dimmed,
    fontSize: 14,
  },
  errorText: {
    paddingVertical: 8,
    color: colors.error,
    fontSize: 13,
  },
  retryText: {
    paddingVertical: 10,
    color: colors.gold,
    fontSize: 13,
  },
  routineToggle: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 20,
  },
  routineToggleText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  routineList: {
    marginTop: 4,
  },
  routineRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
  },
  routineCopy: {
    flex: 1,
  },
  routineTitle: {
    color: colors.text,
    fontSize: 15,
  },
  routineStatus: {
    marginTop: 2,
    color: colors.dimmed,
    fontSize: 12,
  },
  cancelEditButton: {
    minHeight: 40,
    justifyContent: 'center',
  },
  cancelEditText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.6,
  },
});
