import { BlurView, BlurTargetView } from 'expo-blur';
import {
  createContext,
  useContext,
  useRef,
  type ComponentRef,
  type PropsWithChildren,
  type RefObject,
} from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { styles } from '../styles/glass.styles';
import { colors } from '../theme/colors';

const BlurTargetContext = createContext<
  RefObject<ComponentRef<typeof View> | null> | null
>(null);

export function GlassCanvas({ children }: PropsWithChildren) {
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  return (
    <View style={styles.canvas}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <View style={styles.backdrop} />
        <Svg height={360} width="100%" style={styles.glow}>
          <Defs>
            <RadialGradient id="topGlow" cx="50%" cy="0%" rx="80%" ry="100%">
              <Stop offset="0" stopColor={colors.violet} stopOpacity={0.22} />
              <Stop offset="1" stopColor={colors.violet} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#topGlow)" />
        </Svg>
      </BlurTargetView>
      <BlurTargetContext.Provider value={blurTarget}>
        {children}
      </BlurTargetContext.Provider>
    </View>
  );
}

export function GlassSurface({
  children,
  style,
  intensity = 38,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}>) {
  const blurTarget = useContext(BlurTargetContext);

  return (
    <View style={[styles.surface, style]}>
      <BlurView
        blurMethod="dimezisBlurViewSdk31Plus"
        blurTarget={blurTarget ?? undefined}
        intensity={intensity}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        tint="dark"
      />
      {children}
      <View pointerEvents="none" style={styles.highlight} />
    </View>
  );
}
