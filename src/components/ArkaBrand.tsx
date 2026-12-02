import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { ArkaSigil } from './ArkaSigil';

export function ArkaBrand() {
  return (
    <View style={styles.container}>
      <View style={styles.mark}>
        <ArkaSigil />
      </View>
      <View>
        <Text style={styles.name}>ARKA</Text>
        <Text style={styles.caption}>ARCANO-TECH</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mark: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surfaceRaised,
  },
  name: {
    color: colors.goldLight,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  caption: {
    marginTop: 4,
    color: colors.cyan,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
});
