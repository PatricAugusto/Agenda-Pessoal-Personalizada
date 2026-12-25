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
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 32,
  },
  date: {
    color: colors.textMuted,
    fontSize: 14,
  },
  sigilStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
  },
  outerOrbit: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  innerOrbit: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.cyanGlow,
  },
  marker: {
    position: 'absolute',
    top: -4,
    left: '50%',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  cyanMarker: {
    top: undefined,
    bottom: -3,
    width: 5,
    height: 5,
    backgroundColor: colors.cyan,
  },
  footer: {
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  title: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 30,
    lineHeight: 38,
    textAlign: 'center',
  },
  next: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  nextTime: {
    marginRight: 10,
    color: colors.gold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  nextTitle: {
    flexShrink: 1,
    color: colors.textMuted,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.6,
  },
});
