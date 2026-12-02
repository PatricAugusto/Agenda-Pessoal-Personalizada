import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Polygon,
  Stop,
} from 'react-native-svg';
import { colors } from '../theme/colors';

export function ArkaSigil({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="75 75 450 450">
      <Defs>
        <LinearGradient id="arkaGold" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.goldLight} />
          <Stop offset="1" stopColor={colors.gold} />
        </LinearGradient>
      </Defs>
      <Circle cx={300} cy={300} r={190} fill={colors.blueArcane} opacity={0.2} />
      <Circle
        cx={300}
        cy={300}
        r={190}
        fill="none"
        stroke="url(#arkaGold)"
        strokeWidth={7}
      />
      <Circle
        cx={300}
        cy={300}
        r={176}
        fill="none"
        stroke={colors.blueArcane}
        strokeWidth={6}
      />
      <Circle
        cx={300}
        cy={300}
        r={165}
        fill="none"
        stroke={colors.violet}
        strokeWidth={6}
        strokeDasharray="4 12"
      />
      <Polygon
        points="300,195 405,300 300,405 195,300"
        fill={colors.violet}
        fillOpacity={0.16}
        stroke={colors.violet}
        strokeWidth={8}
      />
      <Path
        d="M170 375 L300 150 L430 375 M152 375 H188 M412 375 H448"
        fill="none"
        stroke="url(#arkaGold)"
        strokeWidth={10}
      />
      <Path
        d="M300 150 V262"
        fill="none"
        stroke={colors.gold}
        strokeWidth={5}
        opacity={0.8}
      />
      <Polygon
        points="300,360 248,270 352,270"
        fill="none"
        stroke={colors.cyan}
        strokeWidth={8}
      />
      <Path
        d="M300 100 L308 110 L300 120 L292 110 Z M300 480 L308 490 L300 500 L292 490 Z M100 300 L110 292 L120 300 L110 308 Z M480 300 L490 292 L500 300 L490 308 Z"
        fill={colors.gold}
      />
      <Circle cx={300} cy={150} r={8} fill={colors.gold} />
      <Circle cx={170} cy={375} r={7} fill={colors.gold} />
      <Circle cx={430} cy={375} r={7} fill={colors.gold} />
      <Circle cx={300} cy={300} r={24} fill={colors.cyan} opacity={0.12} />
      <Circle
        cx={300}
        cy={300}
        r={14}
        fill={colors.background}
        stroke={colors.cyan}
        strokeWidth={7}
      />
      <Circle cx={300} cy={300} r={5} fill={colors.text} />
    </Svg>
  );
}
