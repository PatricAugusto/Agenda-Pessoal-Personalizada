import { Marcellus_400Regular, useFonts } from '@expo-google-fonts/marcellus';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initializeDatabase } from '../lib/appointments';
import { AppointmentsProvider } from '../providers/AppointmentsProvider';
import { PomodoroProvider } from '../providers/PomodoroProvider';
import { TodosProvider } from '../providers/TodosProvider';
import { colors } from '../theme/colors';

const backgroundColor = colors.background;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Marcellus_400Regular });

  // Se a fonte falhar, o app abre com a fonte do sistema.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SQLiteProvider databaseName="nexus-agenda.db" onInit={initializeDatabase}>
      <SafeAreaProvider>
        <AppointmentsProvider>
          <PomodoroProvider>
            <TodosProvider>
              <StatusBar style="light" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor },
                }}
              />
            </TodosProvider>
          </PomodoroProvider>
        </AppointmentsProvider>
      </SafeAreaProvider>
    </SQLiteProvider>
  );
}
