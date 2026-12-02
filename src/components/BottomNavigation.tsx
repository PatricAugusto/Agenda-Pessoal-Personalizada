import {
  CalendarDays,
  Compass,
  Lightbulb,
  ListChecks,
  Timer,
} from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { GlassSurface } from './GlassSurface';
import { colors } from '../theme/colors';
import { styles } from '../styles/navigation.styles';

export type AppTab = 'home' | 'todo' | 'calendar' | 'pomodoro' | 'insights';

export function BottomNavigation({ activeTab }: { activeTab: AppTab }) {
  return (
    <GlassSurface style={styles.container} intensity={55}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Início"
        accessibilityState={{ selected: activeTab === 'home' }}
        onPress={() => router.navigate('/')}
        style={({ pressed }) => [
          styles.tab,
          activeTab === 'home' && styles.activeTab,
          pressed && styles.pressed,
        ]}
      >
        <Compass
          color={activeTab === 'home' ? colors.cyan : colors.textMuted}
          size={18}
        />
        <Text
          style={[styles.label, activeTab === 'home' && styles.activeLabel]}
        >
          Início
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Calendário"
        accessibilityState={{ selected: activeTab === 'calendar' }}
        onPress={() => router.navigate('/calendar')}
        style={({ pressed }) => [
          styles.tab,
          activeTab === 'calendar' && styles.activeTab,
          pressed && styles.pressed,
        ]}
      >
        <CalendarDays
          color={activeTab === 'calendar' ? colors.cyan : colors.textMuted}
          size={18}
        />
        <Text
          style={[
            styles.label,
            activeTab === 'calendar' && styles.activeLabel,
          ]}
        >
          Calendário
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Pomodoro"
        accessibilityState={{ selected: activeTab === 'pomodoro' }}
        onPress={() => router.navigate('/pomodoro')}
        style={({ pressed }) => [
          styles.tab,
          activeTab === 'pomodoro' && styles.activeTab,
          pressed && styles.pressed,
        ]}
      >
        <Timer
          color={activeTab === 'pomodoro' ? colors.cyan : colors.textMuted}
          size={18}
        />
        <Text
          style={[
            styles.label,
            activeTab === 'pomodoro' && styles.activeLabel,
          ]}
        >
          Pomodoro
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tarefas"
        accessibilityState={{ selected: activeTab === 'todo' }}
        onPress={() => router.navigate('/todo')}
        style={({ pressed }) => [
          styles.tab,
          activeTab === 'todo' && styles.activeTab,
          pressed && styles.pressed,
        ]}
      >
        <ListChecks
          color={activeTab === 'todo' ? colors.cyan : colors.textMuted}
          size={18}
        />
        <Text
          numberOfLines={1}
          style={[styles.label, activeTab === 'todo' && styles.activeLabel]}
        >
          Tarefas
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Insights"
        accessibilityState={{ selected: activeTab === 'insights' }}
        onPress={() => router.navigate('/insights')}
        style={({ pressed }) => [
          styles.tab,
          activeTab === 'insights' && styles.activeTab,
          pressed && styles.pressed,
        ]}
      >
        <Lightbulb
          color={activeTab === 'insights' ? colors.cyan : colors.textMuted}
          size={17}
        />
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            activeTab === 'insights' && styles.activeLabel,
          ]}
        >
          Insights
        </Text>
      </Pressable>
    </GlassSurface>
  );
}
