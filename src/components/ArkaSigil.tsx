import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';

/** Marca do Arka: o "A" chanfrado dentro de uma mira quadrada. */
export function ArkaSigil({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Path
        d="M10 46V10H46M154 10H190V46M190 154V190H154M46 190H10V154"
        fill="none"
        stroke={colors.accent}
        strokeWidth={5}
      />
      <Path
        d="M34 164L82 36H118L166 164H134L100 70L66 164Z"
        fill={colors.text}
      />
      <Path d="M80 122H120L100 152Z" fill={colors.accent} />
      <Path
        d="M100 2V22M100 178V198M2 100H22M178 100H198"
        stroke={colors.lineStrong}
        strokeWidth={3}
      />
      <Rect x={150} y={84} width={14} height={14} fill={colors.accent} />
      <Rect x={36} y={102} width={8} height={8} fill={colors.accent} />
    </Svg>
  );
}
