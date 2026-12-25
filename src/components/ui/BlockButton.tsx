import { ArrowUpRight, type LucideIcon } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

/** Botão principal: bloco sólido com o rótulo à esquerda e o ícone à direita. */
export function BlockButton({
  label,
  onPress,
  disabled = false,
  outlined = false,
  icon: Icon = ArrowUpRight,
  accessibilityLabel,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  outlined?: boolean;
  icon?: LucideIcon;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outlined && styles.outlined,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, outlined && styles.outlinedLabel]}>
        {label}
      </Text>
      <Icon color={outlined ? colors.accent : colors.accentInk} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingHorizontal: 18,
    backgroundColor: colors.accent,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  label: {
    flexShrink: 1,
    color: colors.accentInk,
    fontFamily: fonts.monoBold,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  outlinedLabel: {
    color: colors.text,
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.7,
  },
});
