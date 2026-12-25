import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { displayFont } from '../theme/typography';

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
    paddingTop: 8,
    paddingLeft: 28,
    paddingRight: 18,
  },
  pageName: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 24,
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
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.dimmed,
  },
  activeDot: {
    width: 16,
    backgroundColor: colors.gold,
  },
});
