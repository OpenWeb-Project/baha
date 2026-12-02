export const STORAGE_KEY: string;
export function configureStorage(opts?: {
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
}): void;
export function isDemo(): boolean;
export function resetDemoData(): void;
export function readValue<T>(key: string, initial: T): T;
export function writeValue(key: string, value: unknown): void;
