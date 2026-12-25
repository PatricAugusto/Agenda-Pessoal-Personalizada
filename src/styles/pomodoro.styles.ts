import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  timerText: {
    color: colors.text,
    fontSize: 72,
    fontWeight: '200',
    fontVariant: ['tabular-nums'],
    letterSpacing: -2,
  },
  phaseLabel: {
    color: colors.textMuted,
    fontSize: 15,
  },
  cycleDots: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  cycleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.dimmed,
  },
  completedCycleDot: {
    backgroundColor: colors.gold,
  },
  targetTitle: {
    marginTop: 18,
    color: colors.text,
    fontSize: 16,
    textAlign: 'center',
  },
  completionMessage: {
    marginTop: 14,
    color: colors.goldMuted,
    fontSize: 13,
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    marginTop: 32,
  },
  primaryButton: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 38,
    backgroundColor: colors.gold,
  },
  sideButton: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.3,
  },
  settingsToggle: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 24,
  },
  settingsToggleText: {
    color: colors.dimmed,
    fontSize: 13,
  },
  settings: {
    alignSelf: 'stretch',
    marginTop: 8,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 16,
  },
  settingField: {
    flex: 1,
    minWidth: 0,
  },
  settingLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  settingInput: {
    minHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    color: colors.text,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
  },
  saveSettingsButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  saveSettingsButtonText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '700',
  },
  settingsError: {
    marginTop: 10,
    color: colors.error,
    fontSize: 12,
    textAlign: 'center',
  },
  settingsSuccess: {
    marginTop: 10,
    color: colors.gold,
    fontSize: 12,
    textAlign: 'center',
  },
  retryText: {
    paddingVertical: 12,
    color: colors.gold,
    fontSize: 13,
    textAlign: 'center',
  },
  focusSafeArea: {
    flex: 1,
    backgroundColor: '#03040A',
  },
  focusMode: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    backgroundColor: '#03040A',
  },
  focusModeEyebrow: {
    color: colors.goldMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  focusSigil: {
    marginTop: 18,
    marginBottom: 8,
    opacity: 0.82,
  },
  focusTimer: {
    color: colors.text,
    fontSize: 58,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
    letterSpacing: -2,
  },
  focusCommitmentLabel: {
    marginTop: 18,
    color: colors.cyan,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  focusCommitment: {
    marginTop: 7,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  exitFocusButton: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 30,
    paddingHorizontal: 18,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(15, 27, 61, 0.44)',
  },
  exitFocusButtonText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
});
