import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const label = {
  fontFamily: fonts.mono,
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  timerPanel: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  phaseLabel: {
    alignSelf: 'flex-start',
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 13,
    textTransform: 'uppercase',
  },
  timerText: {
    color: colors.text,
    fontFamily: fonts.display,
    fontVariant: ['tabular-nums'],
  },
  cycleDots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 16,
  },
  cycleDot: {
    flex: 1,
    height: 6,
    backgroundColor: colors.line,
  },
  completedCycleDot: {
    backgroundColor: colors.accent,
  },
  targetTitle: {
    marginTop: 16,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  completionMessage: {
    marginTop: 14,
    color: colors.accent,
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 19,
  },
  conclusionPrompt: {
    marginTop: 16,
  },
  conclusionQuestion: {
    marginBottom: 10,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 14,
  },
  dismissButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissText: {
    ...label,
    color: colors.textMuted,
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  primaryButton: {
    flex: 1,
  },
  sideButton: {
    width: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  disabledButton: {
    opacity: 0.3,
  },
  settingsToggle: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 16,
  },
  settingsToggleText: {
    ...label,
    color: colors.textMuted,
  },
  settings: {
    marginTop: 8,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  settingField: {
    flex: 1,
    minWidth: 0,
  },
  settingLabel: {
    ...label,
    marginBottom: 6,
    color: colors.textMuted,
    fontSize: 11,
  },
  settingInput: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 18,
  },
  saveSettingsButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.accent,
  },
  saveSettingsButtonText: {
    ...label,
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
  },
  settingsError: {
    marginTop: 10,
    color: colors.error,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  settingsSuccess: {
    marginTop: 10,
    color: colors.accent,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  retryText: {
    ...label,
    paddingVertical: 12,
    color: colors.accent,
    fontFamily: fonts.monoBold,
  },
  focusSafeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  focusMode: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  focusModeEyebrow: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 13,
  },
  focusSigil: {
    marginTop: 24,
    marginBottom: 8,
  },
  focusTimer: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 128,
    fontVariant: ['tabular-nums'],
  },
  focusCommitmentLabel: {
    ...label,
    marginTop: 8,
    color: colors.textMuted,
    fontSize: 11,
  },
  focusCommitment: {
    marginTop: 6,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 16,
    textAlign: 'center',
  },
  exitFocusButton: {
    alignSelf: 'stretch',
    marginTop: 36,
  },
  pressed: {
    opacity: 0.6,
  },
});
