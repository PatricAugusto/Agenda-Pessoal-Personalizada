import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme/colors';

/** Anel de progresso com o conteúdo centralizado dentro dele. */
export function Ring({
  size,
  progress,
  color = colors.cyan,
  children,
}: PropsWithChildren<{ size: number; progress: number; color?: string }>) {
  const stroke = 3;
  const center = size / 2;
  const radius = center - stroke * 3;
  const circumference = 2 * Math.PI * radius;
  const amount = Math.min(1, Math.max(0, progress));
  const angle = amount * 2 * Math.PI - Math.PI / 2;

  return (
    <View style={[styles.ring, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={colors.trackBackground}
          strokeWidth={stroke}
        />
        {amount > 0 ? (
          <>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - amount)}
              transform={`rotate(-90 ${center} ${center})`}
            />
            <Circle
              cx={center + radius * Math.cos(angle)}
              cy={center + radius * Math.sin(angle)}
              r={stroke * 2}
              fill={color}
            />
          </>
        ) : null}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
});
