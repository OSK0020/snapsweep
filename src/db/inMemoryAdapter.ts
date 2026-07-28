import alasql from 'alasql';
import { DatabaseAdapter } from './schema';

export class InMemoryDatabaseAdapter implements DatabaseAdapter {
  async execAsync(sql: string): Promise<void> {
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      if (stmt.toUpperCase().startsWith('CREATE INDEX')) {
        continue;
      }
      alasql(stmt);
    }
  }

  async runAsync(
    sql: string,
    params: any[] = [],
  ): Promise<{ lastInsertRowId?: number; changes?: number }> {
    const res = alasql(sql, params);
    return { changes: Array.isArray(res) ? res.length : 1 };
  }

  async getFirstAsync<T>(sql: string, params: any[] = []): Promise<T | null> {
    const results = alasql(sql, params) as T[];
    if (Array.isArray(results) && results.length > 0) {
      return results[0];
    }
    return null;
  }

  async getAllAsync<T>(sql: string, params: any[] = []): Promise<T[]> {
    const results = alasql(sql, params) as T[];
    return Array.isArray(results) ? results : [];
  }
}
