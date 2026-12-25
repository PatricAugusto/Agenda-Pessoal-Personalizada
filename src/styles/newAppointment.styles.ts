import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const label = {
  color: colors.textMuted,
  fontFamily: fonts.mono,
  fontSize: 11,
  textTransform: 'uppercase' as const,
};
const field = {
  minHeight: 50,
  borderWidth: 1,
  borderColor: colors.lineStrong,
  backgroundColor: colors.background,
  paddingHorizontal: 12,
};

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
  keyboardAvoiding: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  headerTitle: {
    flex: 1,
  },
  screenTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 38,
    textTransform: 'uppercase',
  },
  fieldGroup: {
    flex: 1,
  },
  fieldLabel: {
    ...label,
    marginBottom: 6,
  },
  textInput: {
    ...field,
    paddingVertical: 12,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  fieldDivider: {
    height: 18,
  },
  fieldRow: {
    flexDirection: 'row',
  },
  meetingToggle: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  meetingCheckbox: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  meetingCheckboxActive: {
    backgroundColor: colors.accent,
  },
  meetingToggleCopy: {
    flex: 1,
  },
  meetingToggleTitle: {
    ...label,
    color: colors.text,
    fontSize: 12,
  },
  halfField: {
    flex: 1,
    minWidth: 0,
  },
  rightField: {
    marginLeft: 8,
  },
  pickerField: {
    ...field,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerFieldText: {
    flex: 1,
    marginLeft: 10,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 14,
  },
  notesInput: {
    minHeight: 96,
  },
  iosPickerCard: {
    marginTop: 16,
    padding: 12,
  },
  pickerDoneButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.accent,
  },
  pickerDoneText: {
    ...label,
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
  },
  formError: {
    marginTop: 14,
    color: colors.error,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
  },
  saveButton: {
    marginTop: 24,
  },
  pressed: {
    opacity: 0.6,
  },
});
