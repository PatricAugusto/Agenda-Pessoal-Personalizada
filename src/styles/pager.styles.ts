import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  indicator: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingLeft: 20,
    paddingRight: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  heading: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pageNumber: {
    color: colors.accent,
    fontFamily: fonts.mono,
    fontSize: 13,
  },
  pageName: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  dots: {
    flexDirection: 'row',
  },
  dotButton: {
    minWidth: 24,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  activeDot: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
});
