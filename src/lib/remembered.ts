/** Lo que ya nos contaron, guardado solo en este navegador, para no volver a pedirlo en otra pantalla. */
export interface ClientAccount {
  handle: string;
  platform: 'instagram' | 'tiktok';
}

const ACCOUNT_KEY = 'auditflow_client_account';
const SEARCHES_KEY = 'pegala_ultimas_busquedas';
const MAX_SEARCHES = 4;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // sin localStorage: no se recuerda
  }
}

export function readAccount(): ClientAccount | null {
  const saved = read(ACCOUNT_KEY) as Partial<ClientAccount> | null;
  if (!saved || typeof saved.handle !== 'string' || !saved.handle) return null;
  return { handle: saved.handle, platform: saved.platform === 'tiktok' ? 'tiktok' : 'instagram' };
}

export const saveAccount = (account: ClientAccount) => write(ACCOUNT_KEY, account);

/** De la más nueva a la más vieja. */
export function readSearches(): string[] {
  const saved = read(SEARCHES_KEY);
  return Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string') : [];
}

export function saveSearch(query: string): string[] {
  const rest = readSearches().filter((s) => s.toLowerCase() !== query.toLowerCase());
  const next = [query, ...rest].slice(0, MAX_SEARCHES);
  write(SEARCHES_KEY, next);
  return next;
}

/** Los videos del plan que ya se grabaron. */
export const readRecorded = (planId: string): string[] => {
  const saved = read(`pegala_grabados_${planId}`);
  return Array.isArray(saved) ? saved : [];
};
export const saveRecorded = (planId: string, pillars: string[]) => write(`pegala_grabados_${planId}`, pillars);
