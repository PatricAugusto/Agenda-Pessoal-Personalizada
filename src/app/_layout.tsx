import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initializeDatabase } from '../lib/appointments';
import { AppointmentsProvider } from '../providers/AppointmentsProvider';
import { PomodoroProvider } from '../providers/PomodoroProvider';
import { TodosProvider } from '../providers/TodosProvider';

const backgroundColor = '#080D0A';

export default function RootLayout() {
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
