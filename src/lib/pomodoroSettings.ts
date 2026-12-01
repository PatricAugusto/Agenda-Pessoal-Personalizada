import type { SQLiteDatabase } from 'expo-sqlite';

export interface PomodoroSettings {
  focusMinutes: number;
  breakMinutes: number;
}

export const defaultPomodoroSettings: PomodoroSettings = {
  focusMinutes: 25,
  breakMinutes: 5,
};

interface PomodoroSettingsRow {
  focusMinutes: number;
  breakMinutes: number;
}

export function validatePomodoroSettings(settings: PomodoroSettings) {
  if (
    !Number.isSafeInteger(settings.focusMinutes) ||
    settings.focusMinutes < 1 ||
    settings.focusMinutes > 180
  ) {
    throw new Error('O tempo de foco deve estar entre 1 e 180 minutos.');
  }
  if (
    !Number.isSafeInteger(settings.breakMinutes) ||
    settings.breakMinutes < 1 ||
    settings.breakMinutes > 60
  ) {
    throw new Error('O tempo de pausa deve estar entre 1 e 60 minutos.');
  }
}

export async function getPomodoroSettings(db: SQLiteDatabase) {
  const settings = await db.getFirstAsync<PomodoroSettingsRow>(
    `SELECT focus_minutes AS focusMinutes, break_minutes AS breakMinutes
     FROM pomodoro_settings
     WHERE id = 1`,
  );
  if (!settings) {
    throw new Error('As configurações do Pomodoro não foram encontradas.');
  }
  validatePomodoroSettings(settings);

  return settings;
}

export async function savePomodoroSettings(
  db: SQLiteDatabase,
  settings: PomodoroSettings,
) {
  validatePomodoroSettings(settings);
  const result = await db.runAsync(
    `UPDATE pomodoro_settings
     SET focus_minutes = ?, break_minutes = ?
     WHERE id = 1`,
    settings.focusMinutes,
    settings.breakMinutes,
  );
  if (result.changes === 0) {
    throw new Error('As configurações do Pomodoro não foram encontradas.');
  }
}
