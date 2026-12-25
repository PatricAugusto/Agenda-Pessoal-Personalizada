import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { displayFont } from '../theme/typography';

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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -12,
    marginRight: 4,
  },
  headerTitle: {
    flex: 1,
  },
  screenTitle: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 24,
  },
  fieldGroup: {
    flex: 1,
  },
  fieldLabel: {
    marginBottom: 2,
    color: colors.textMuted,
    fontSize: 12,
  },
  textInput: {
    minHeight: 44,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    color: colors.text,
    fontSize: 15,
  },
  fieldDivider: {
    height: 20,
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
    width: 21,
    height: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.border,
  },
  meetingCheckboxActive: {
    borderColor: colors.gold,
    backgroundColor: colors.gold,
  },
  meetingToggleCopy: {
    flex: 1,
  },
  meetingToggleTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  meetingToggleDescription: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 10,
    lineHeight: 15,
  },
  halfField: {
    flex: 1,
    minWidth: 0,
  },
  rightField: {
    marginLeft: 10,
  },
  pickerField: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerFieldText: {
    flex: 1,
    marginLeft: 8,
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  notesInput: {
    minHeight: 96,
  },
  iosPickerCard: {
    marginTop: 16,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pickerDoneButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surfaceRaised,
  },
  pickerDoneText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  formError: {
    marginTop: 14,
    color: colors.error,
    fontSize: 12,
    lineHeight: 18,
  },
  saveButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.goldButton,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 3,
  },
  disabledButton: {
    opacity: 0.55,
  },
  saveButtonText: {
    marginLeft: 9,
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.76,
  },
});
