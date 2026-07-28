import * as SQLite from 'expo-sqlite';
import { DatabaseAdapter } from './schema';

export class ExpoSQLiteAdapter implements DatabaseAdapter {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async execAsync(sql: string): Promise<void> {
    await this.db.execAsync(sql);
  }

  async runAsync(
    sql: string,
    params: any[] = [],
  ): Promise<{ lastInsertRowId?: number; changes?: number }> {
    const result = await this.db.runAsync(sql, params);
    return { lastInsertRowId: result.lastInsertRowId, changes: result.changes };
  }

  async getFirstAsync<T>(sql: string, params: any[] = []): Promise<T | null> {
    return await this.db.getFirstAsync<T>(sql, params);
  }

  async getAllAsync<T>(sql: string, params: any[] = []): Promise<T[]> {
    return await this.db.getAllAsync<T>(sql, params);
  }
}

let dbInstance: SQLite.SQLiteDatabase | null = null;
let adapterInstance: ExpoSQLiteAdapter | null = null;

export async function getExpoDatabase(): Promise<DatabaseAdapter> {
  if (!adapterInstance) {
    dbInstance = await SQLite.openDatabaseAsync('photo_declutter.db');
    adapterInstance = new ExpoSQLiteAdapter(dbInstance);
  }
  return adapterInstance;
}
