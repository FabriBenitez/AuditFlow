/**
 * Auditoría estratégica de perfil: diagnóstico, competencia y benchmarks.
 * Todo dato numérico o link sale de una fuente consultada en vivo o de lo que
 * escribió el usuario. Lo que falta se marca con NOT_VERIFIED.
 */
export const NOT_VERIFIED = 'NO_VERIFICADO';

export type SocialPlatform = 'instagram' | 'tiktok';

export interface StrategyAuditInput {
  igUsername?: string;
  ttUsername?: string;
  /** Texto libre: qué hace, a quién le vende, tono, objetivos, métricas propias. */
  description?: string;
  /** Mercado o nicho. */
  niche?: string;
  /** Código de país de 2 letras (AR, MX, ES...). */
  region?: string;
  /** Código de idioma de 2 letras. */
  language?: string;
  /** Usuarios o links de competidores. */
  competitors?: string[];
  /** Temas, formatos o juegos prohibidos. */
  exclusions?: string[];
}

/** Dato observable del perfil. La IA solo puede citarlo por id. */
export interface ProfileFact {
  id: string;
  label: string;
  value: string;
  /** live: leído de la red. declared: lo escribió el usuario. missing: no se pudo obtener. */
  source: 'live' | 'declared' | 'missing';
}

export interface AuditFinding {
  title: string;
  /** Interpretación de la IA, no un hecho. */
  hypothesis: string;
  /** Hechos que la respaldan. Vacío = hipótesis sin dato que la sostenga. */
  factIds: string[];
}

export interface CompetitorRow {
  handle: string;
  platform: SocialPlatform;
  url: string;
  followers: string;
  origin: 'user' | 'search';
  whyCompetes: string;
  hookPattern: string;
  exploitableGap: string;
}

export interface BenchmarkItem {
  id: string;
  platform: SocialPlatform;
  title: string;
  creator: string;
  url: string;
  coverUrl?: string;
  views: string;
  likes: string;
  followers: string;
  duration: string;
  publishedAt: string;
  fitReason: string;
  adapt: string;
  sharedWith: ('nicho' | 'intención de búsqueda' | 'audiencia')[];
  /** Solo si no comparte nicho y audiencia: la analogía que justifica incluirlo. */
  analogy?: string;
}

export interface ConcreteChange {
  title: string;
  action: string;
  why: string;
  /** Texto listo para copiar (bio, guion, llamado a la acción). */
  readyToUse?: string;
}

export interface StrategyAuditReport {
  executiveSummary: string[];
  profile: {
    niche: string;
    icp: string;
    contentAngle: string;
    facts: ProfileFact[];
    strengths: AuditFinding[];
    weaknesses: AuditFinding[];
    activeExclusions: string[];
  };
  competitors: CompetitorRow[];
  searchCriteria: {
    queries: string[];
    tags: string[];
    duration: string;
    retentionSignals: string[];
  };
  benchmarks: BenchmarkItem[];
  /** Cuántos videos se revisaron y cuántos no pasaron el filtro. */
  reviewed: { total: number; discarded: number };
  nextChanges: ConcreteChange[];
  /** Avisos sobre datos que no se pudieron obtener. */
  notices: string[];
}
