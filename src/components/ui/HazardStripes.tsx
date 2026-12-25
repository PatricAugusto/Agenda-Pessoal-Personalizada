import { View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { colors } from '../../theme/colors';

/** Faixa de alerta, reservada para momentos que pedem atenção. */
export function HazardStripes({ height = 14 }: { height?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ height, alignSelf: 'stretch' }}
    >
      <Svg width="100%" height={height}>
        <Defs>
          <Pattern
            id="hazard"
            width={24}
            height={24}
            patternUnits="userSpaceOnUse"
          >
            <Path
              d="M0 0H12L24 12V24ZM0 12L12 24H0Z"
              fill={colors.accent}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height={height} fill="url(#hazard)" />
      </Svg>
    </View>
  );
}
