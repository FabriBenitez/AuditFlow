import { NOT_VERIFIED, BenchmarkItem } from '@/types/strategyAudit';

/** Reglas que se aplican por código: no dependen de que la IA obedezca el prompt. */

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** true si el texto menciona alguno de los temas excluidos (palabra completa, con plural simple). */
export function mentionsExclusion(text: string, exclusions: string[]): boolean {
  const haystack = normalizeText(text);
  return exclusions.some((raw) => {
    const term = normalizeText(raw).trim();
    if (!term) return false;
    const pattern = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
    return new RegExp(`(^|[^\\p{L}\\p{N}])${pattern}(s|es)?($|[^\\p{L}\\p{N}])`, 'u').test(haystack);
  });
}

export interface FitEvaluation {
  sharesNiche: boolean;
  sharesIntent: boolean;
  sharesAudience: boolean;
  matchesExclusion: boolean;
  analogy: string;
}

/**
 * Filtro duro de relevancia: tiene que compartir el nicho y, además, la intención
 * de búsqueda o la audiencia. La única excepción es una analogía explícita.
 * Una exclusión descarta siempre, aunque haya analogía.
 */
export function passesFitFilter(e: FitEvaluation): boolean {
  if (e.matchesExclusion) return false;
  if (e.sharesNiche && (e.sharesIntent || e.sharesAudience)) return true;
  return e.analogy.trim().length >= 20;
}

export function sharedDimensions(e: FitEvaluation): BenchmarkItem['sharedWith'] {
  const out: BenchmarkItem['sharedWith'] = [];
  if (e.sharesNiche) out.push('nicho');
  if (e.sharesIntent) out.push('intención de búsqueda');
  if (e.sharesAudience) out.push('audiencia');
  return out;
}

const NUMBER = '\\d+(?:[.,]\\d+)*';

function parseAmount(raw: string, suffix = ''): number {
  const unit = suffix.toLowerCase();
  const isThousandsFormat = /^\d{1,3}([.,]\d{3})+$/.test(raw);
  const base = isThousandsFormat && !unit ? Number(raw.replace(/[.,]/g, '')) : Number(raw.replace(',', '.'));
  const factor = unit === 'k' || unit === 'mil' ? 1_000 : unit === 'm' || unit.startsWith('mill') ? 1_000_000 : 1;
  return base * factor;
}

/** Datos que la IA puede mencionar porque figuran en la evidencia que recibió. */
export interface AllowedEvidence {
  numbers: number[];
  handles: Set<string>;
  urls: string[];
}

export function collectEvidence(texts: string[], handles: string[]): AllowedEvidence {
  // Las fechas no son métricas: si quedaran, un "12%" inventado pasaría por el mes 12.
  const joined = texts.join('\n').replace(/\d{4}-\d{2}-\d{2}/g, '');
  const numbers = Array.from(joined.matchAll(new RegExp(`(${NUMBER})\\s*(millones|millón|mil|k|m)?(?![\\p{L}\\p{N}])`, 'giu')))
    .map((m) => parseAmount(m[1], m[2]))
    .filter((n) => Number.isFinite(n));
  const mentioned = Array.from(joined.matchAll(/@([\w.]+)/g)).map((m) => m[1]);
  return {
    numbers,
    handles: new Set([...handles, ...mentioned].map((h) => h.replace(/^@/, '').replace(/\.+$/, '').toLowerCase())),
    urls: Array.from(joined.matchAll(/https?:\/\/[^\s"')]+/gi)).map((m) => m[0])
  };
}

const METRIC_WORDS =
  'vistas|views|visualizaciones|reproducciones|seguidores|followers|suscriptores|likes|me gusta|comentarios|compartidos|guardados';

/** Cantidades chicas suelen ser instrucciones ("respondé 5 comentarios"), no métricas. */
const SMALL_COUNT = 20;

/**
 * Reemplaza por NO_VERIFICADO las métricas, cuentas y links que no están en la evidencia.
 */
export function scrubUnverified(text: string, evidence: AllowedEvidence): string {
  const isKnown = (n: number) => evidence.numbers.some((a) => Math.abs(a - n) <= Math.abs(a) * 0.05);

  return text
    .replace(/(?:https?:\/\/|www\.)[^\s"')]+|\b(?:tiktok|instagram|youtube)\.com\/[^\s"')]+/gi, (url) =>
      evidence.urls.some((u) => u.includes(url.replace(/[.,;]+$/, ''))) ? url : NOT_VERIFIED
    )
    .replace(/(^|[^\w.])@([\w.]{2,30})/g, (full, before: string, handle: string) => {
      const clean = handle.replace(/\.+$/, '');
      return evidence.handles.has(clean.toLowerCase())
        ? full
        : `${before}${NOT_VERIFIED}${handle.slice(clean.length)}`;
    })
    .replace(
      new RegExp(`(${NUMBER})\\s*(millones|millón|mil|k|m)?\\s*(?:de\\s+)?(${METRIC_WORDS})(?![\\p{L}])`, 'giu'),
      (full, raw: string, suffix: string | undefined, word: string) => {
        const n = parseAmount(raw, suffix);
        return isKnown(n) || (!suffix && n <= SMALL_COUNT) ? full : `${NOT_VERIFIED} ${word}`;
      }
    )
    .replace(new RegExp(`(${NUMBER})\\s*(%|por ciento(?![\\p{L}])|x(?![\\p{L}\\p{N}]))`, 'giu'), (full, raw: string) =>
      isKnown(parseAmount(raw)) ? full : NOT_VERIFIED
    );
}
