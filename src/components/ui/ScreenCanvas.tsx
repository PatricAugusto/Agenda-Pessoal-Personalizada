import type { PropsWithChildren } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { colors } from '../../theme/colors';

const cell = 32;

const backgroundImage = require('../../../assets/gengar-background.png');

/**
 * Fundo com o Gengar e a grade técnica que acompanha todas as telas.
 * `dimmed` escurece mais a imagem onde há muito texto.
 */
export function ScreenCanvas({
  children,
  dimmed = true,
}: PropsWithChildren<{ dimmed?: boolean }>) {
  return (
    <View style={styles.canvas}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          source={backgroundImage}
          style={styles.image}
        />
        <View style={[styles.veil, dimmed && styles.veilDimmed]} />
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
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
  image: {
    width: '100%',
    height: '100%',
  },
  veil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    opacity: 0.35,
  },
  veilDimmed: {
    opacity: 0.78,
  },
});
