import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/colors';

/** Progresso em blocos, como um medidor de equipamento. */
export function SegmentBar({
  progress,
  segments = 32,
  height = 18,
  color = colors.accent,
}: {
  progress: number;
  segments?: number;
  height?: number;
  color?: string;
}) {
  const amount = Math.min(1, Math.max(0, progress));
  const filled = Math.round(amount * segments);

  return (
    <View style={[styles.bar, { height }]}>
      {Array.from({ length: segments }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            { backgroundColor: index < filled ? color : colors.line },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 2,
  },
  segment: {
    flex: 1,
  },
});
