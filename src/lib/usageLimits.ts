/**
 * Tope de uso para las rutas que gastan créditos (Gemini, ScrapeCreators, Apify).
 *
 * - Con UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN cuenta en Redis
 *   (compartido entre todas las instancias de Vercel). Recomendado en producción.
 * - Sin Upstash cuenta en memoria: sirve para desarrollo, pero en Vercel cada
 *   instancia lleva su propia cuenta, así que el tope es aproximado.
 */

const DAY_SECONDS = 24 * 60 * 60;

export const USER_DAILY_LIMIT = Number(process.env.USER_DAILY_LIMIT || 30);
export const GLOBAL_DAILY_LIMIT = Number(process.env.GLOBAL_DAILY_LIMIT || 500);

const memoryCounters = new Map<string, { count: number; expiresAt: number }>();

async function incrementMemory(key: string): Promise<number> {
  const now = Date.now();
  const entry = memoryCounters.get(key);
  if (!entry || entry.expiresAt <= now) {
    memoryCounters.set(key, { count: 1, expiresAt: now + DAY_SECONDS * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

async function incrementUpstash(key: string, url: string, token: string): Promise<number> {
  // https://upstash.com/docs/redis/features/restapi#pipelining
  const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    // SET ... NX crea el contador con vencimiento de 24 h solo la primera vez.
    body: JSON.stringify([
      ['SET', key, '0', 'EX', String(DAY_SECONDS), 'NX'],
      ['INCR', key]
    ]),
    cache: 'no-store'
  });
  if (!res.ok) throw new Error(`Upstash respondió ${res.status}`);
  const data = (await res.json()) as Array<{ result?: number; error?: string }>;
  const count = data?.[1]?.result;
  if (typeof count !== 'number') throw new Error('Respuesta inesperada de Upstash');
  return count;
}

async function increment(key: string): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      return await incrementUpstash(key, url, token);
    } catch (err) {
      console.error('Tope de uso: Upstash falló, se cuenta en memoria:', err);
    }
  }
  return incrementMemory(key);
}

export type UsageCheck = { allowed: true } | { allowed: false; message: string };

/**
 * Suma un uso para este usuario (código de invitación o IP) y para el total del día.
 */
export async function checkAndCountUsage(userKey: string): Promise<UsageCheck> {
  const day = new Date().toISOString().slice(0, 10);
  const [userCount, globalCount] = await Promise.all([
    increment(`usage:${day}:user:${userKey}`),
    increment(`usage:${day}:global`)
  ]);

  if (globalCount > GLOBAL_DAILY_LIMIT) {
    return {
      allowed: false,
      message: 'La app llegó al límite de uso de hoy. Volvé a probar mañana.'
    };
  }
  if (userCount > USER_DAILY_LIMIT) {
    return {
      allowed: false,
      message: `Llegaste al límite de ${USER_DAILY_LIMIT} usos por día de la beta. Volvé a probar mañana.`
    };
  }
  return { allowed: true };
}
