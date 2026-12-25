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
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 28,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  dayNumber: {
    color: colors.accent,
    fontFamily: fonts.display,
    fontSize: 120,
    lineHeight: 124,
  },
  date: {
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  month: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 76,
    lineHeight: 76,
    textTransform: 'uppercase',
  },
  footer: {
    gap: 16,
  },
  barcode: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  slot: {
    flex: 1,
    height: 18,
    backgroundColor: colors.lineStrong,
  },
  busySlot: {
    height: 44,
    backgroundColor: colors.accent,
  },
  currentSlot: {
    height: 56,
    backgroundColor: colors.text,
  },
  hours: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  hour: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  next: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.accent,
  },
  nextEmpty: {
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  nextTime: {
    color: colors.accentInk,
    fontFamily: fonts.display,
    fontSize: 30,
  },
  nextTitle: {
    flex: 1,
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
    fontSize: 14,
  },
  nextTitleEmpty: {
    color: colors.text,
    textTransform: 'uppercase',
  },
  pressed: {
    opacity: 0.7,
  },
});
