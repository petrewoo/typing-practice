import '@testing-library/jest-dom';

// Node >=22 defines a native `localStorage` accessor that requires the
// --localstorage-file flag and emits an ExperimentalWarning when READ, and
// vitest's jsdom environment does not override it. Install a minimal in-memory
// polyfill, deciding via the property DESCRIPTOR so we never invoke (read) the
// native getter — reading it would break pristine test output.
const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const hasUsableLocalStorage = !!desc && 'value' in desc && !!desc.value;
if (!hasUsableLocalStorage) {
  const store: Record<string, string> = {};
  const polyfill = {
    getItem: (key: string): string | null => (key in store ? store[key] : null),
    setItem: (key: string, value: string): void => {
      store[key] = String(value);
    },
    removeItem: (key: string): void => {
      delete store[key];
    },
    clear: (): void => {
      for (const key of Object.keys(store)) delete store[key];
    },
    key: (index: number): string | null => Object.keys(store)[index] ?? null,
    get length(): number {
      return Object.keys(store).length;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: polyfill as unknown as Storage,
    writable: true,
    configurable: true,
  });
}
