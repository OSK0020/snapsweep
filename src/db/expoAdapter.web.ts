import { DatabaseAdapter } from './schema';

export class WebMemoryAdapter implements DatabaseAdapter {
  async execAsync(_sql: string): Promise<void> {
    // No-op for web browser preview
  }

  async runAsync(
    _sql: string,
    _params: any[] = [],
  ): Promise<{ lastInsertRowId?: number; changes?: number }> {
    return { lastInsertRowId: 1, changes: 1 };
  }

  async getFirstAsync<T>(_sql: string, _params: any[] = []): Promise<T | null> {
    return null;
  }

  async getAllAsync<T>(_sql: string, _params: any[] = []): Promise<T[]> {
    return [];
  }
}

let webInstance: WebMemoryAdapter | null = null;

export async function getExpoDatabase(): Promise<DatabaseAdapter> {
  if (!webInstance) {
    webInstance = new WebMemoryAdapter();
  }
  return webInstance;
}
