import { useEffect, useState } from 'react';

/**
 * Estado que sobrevive a una recarga de la pestaña (sessionStorage).
 * Cada búsqueda, plan o auditoría gasta un uso del día: recargar no debería perderlos.
 */
export function useSessionState<T>(key: string) {
  const [value, setValue] = useState<T | null>(null);
  const [isRestored, setIsRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) setValue(JSON.parse(saved) as T);
    } catch {
      // sin sessionStorage o con un dato roto: se arranca vacío
    }
    setIsRestored(true);
  }, [key]);

  useEffect(() => {
    if (!isRestored) return;
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // no entra en sessionStorage: queda solo en memoria
      sessionStorage.removeItem(key);
    }
  }, [key, value, isRestored]);

  return [value, setValue] as const;
}
