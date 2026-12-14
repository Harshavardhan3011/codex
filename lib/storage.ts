export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readJSON(storage: StoragePort, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
