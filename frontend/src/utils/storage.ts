export const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
export const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Continue in memory when storage is unavailable. */
  }
};
export const removeStorage = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* Continue in memory. */
  }
};
