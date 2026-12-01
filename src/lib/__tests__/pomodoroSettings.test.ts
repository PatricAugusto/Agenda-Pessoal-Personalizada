import type { SQLiteDatabase } from 'expo-sqlite';
import {
  getPomodoroSettings,
  savePomodoroSettings,
  validatePomodoroSettings,
} from '../pomodoroSettings';
import { initializeDatabase } from '../appointments';

function makeDatabase() {
  return {
    getFirstAsync: jest.fn(),
    runAsync: jest.fn().mockResolvedValue({
      changes: 1,
      lastInsertRowId: 0,
    }),
    execAsync: jest.fn().mockResolvedValue(undefined),
  } as unknown as SQLiteDatabase;
}

describe('Pomodoro settings', () => {
  it('loads and saves focus and break durations', async () => {
    const db = makeDatabase();
    jest.mocked(db.getFirstAsync).mockResolvedValue({
      focusMinutes: 40,
      breakMinutes: 8,
    });

    await expect(getPomodoroSettings(db)).resolves.toEqual({
      focusMinutes: 40,
      breakMinutes: 8,
    });
    await savePomodoroSettings(db, { focusMinutes: 40, breakMinutes: 8 });

    expect(db.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE pomodoro_settings'),
      40,
      8,
    );
  });

  it('rejects durations outside the supported ranges', async () => {
    expect(() =>
      validatePomodoroSettings({ focusMinutes: 181, breakMinutes: 5 }),
    ).toThrow('O tempo de foco deve estar entre 1 e 180 minutos.');
    expect(() =>
      validatePomodoroSettings({ focusMinutes: 25, breakMinutes: 0 }),
    ).toThrow('O tempo de pausa deve estar entre 1 e 60 minutos.');
  });

  it('creates default settings when upgrading a version 4 database', async () => {
    const db = makeDatabase();
    jest.mocked(db.getFirstAsync).mockResolvedValue({ user_version: 4 });

    await initializeDatabase(db);

    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT OR IGNORE INTO pomodoro_settings'),
    );
    expect(db.execAsync).toHaveBeenCalledWith(
      expect.stringContaining('PRAGMA user_version = 5'),
    );
  });
});
