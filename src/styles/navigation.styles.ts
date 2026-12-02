import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 6,
    marginHorizontal: 14,
    marginBottom: 3,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  activeTab: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.cyanWash,
  },
  label: {
    flexShrink: 1,
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
  },
  activeLabel: {
    color: colors.cyan,
  },
  pressed: {
    opacity: 0.76,
  },
});
