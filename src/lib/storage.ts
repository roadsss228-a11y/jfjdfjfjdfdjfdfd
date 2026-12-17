import { useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw) as T;
    } catch {
      // повреждённые данные — начинаем заново
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // хранилище может быть недоступно (приватный режим)
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
