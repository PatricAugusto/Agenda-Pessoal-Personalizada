import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { colors } from '../../theme/colors';

const cell = 32;

/** Fundo preto com a grade técnica que acompanha todas as telas. */
export function ScreenCanvas({ children }: PropsWithChildren) {
  return (
    <View style={styles.canvas}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern
              id="grid"
              width={cell}
              height={cell}
              patternUnits="userSpaceOnUse"
            >
              <Path
                d={`M${cell} 0H0V${cell}`}
                fill="none"
                stroke={colors.grid}
                strokeWidth={1}
              />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#grid)" />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
