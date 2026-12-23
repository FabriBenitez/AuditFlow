import { ContentPillarType } from '@/types';

export interface LiveTrendingVideo {
  id: string;
  platform: 'youtube_shorts' | 'tiktok' | 'instagram';
  title: string;
  creator: string;
  creatorFollowers?: string;
  creatorFollowersNumeric?: number;
  outlierRatio?: number; // views / followers (ej: 18.2x)
  viewsCount: string;
  viewsNumeric: number;
  likesCount?: string;
  coverUrl: string;
  embedUrl: string;
  originalUrl: string;
  videoUrl?: string;
  pillar: ContentPillarType;
  pillarLabel: string;
  viralScore: number; // 0 - 100
  trendCategory: 'massive_viral' | 'breakout_gem';
  trendBadge: string;
  whyItWorked: string;
  hookFormula: string;
  noviceTip: string;
  isLiveResult: boolean;
  /** true si el creador tiene una cuenta de tamaño parecido a la del cliente (0.1x a 10x). */
  matchesClientSize?: boolean;
}

/** Cómo adaptar cada base a la cuenta del cliente (lo genera Gemini). */
export interface PillarAdaptation {
  /** Gancho de apertura escrito para la cuenta y el producto del cliente. */
  hook: string;
  /** Idea concreta de video para esa base, en 1 o 2 frases. */
  idea: string;
}

/** Resumen del perfil del cliente usado para ordenar y adaptar. */
export interface ClientProfileSummary {
  handle: string;
  platform: 'instagram' | 'tiktok';
  isLiveVerified: boolean;
  followersCount?: number;
  category?: string;
}

export interface LiveViralSearchResponse {
  query: string;
  totalFound: number;
  sourcesUsed: string[];
  cached?: boolean;
  /**
   * by_pillar: una búsqueda por cada una de las 4 bases (requiere SCRAPECREATORS_API_KEY).
   * generic: una sola búsqueda y la base se deduce del título (modo anterior).
   */
  searchMode?: 'by_pillar' | 'generic';
  pillarCounts?: Record<ContentPillarType, number>;
  /** Presente cuando la búsqueda partió de una foto del producto. */
  identifiedFromPhoto?: { productName: string; niche?: string };
  /** Perfil del cliente, si indicó su cuenta. */
  clientProfile?: ClientProfileSummary;
  /** Gancho e idea por base, adaptados a la cuenta del cliente. */
  pillarAdaptations?: Record<ContentPillarType, PillarAdaptation>;
  /** Mensaje visible si la adaptación con IA falló (la búsqueda igual se muestra). */
  adaptationError?: string;
  videos: LiveTrendingVideo[];
  quickPlatformLinks: {
    tiktokSearchUrl: string;
    tiktokCreativeCenterUrl: string;
    instagramTagUrl: string;
  };
}

// Caché en memoria (30 min) para ahorrar créditos de ScrapeCreators / Apify en búsquedas repetidas
const SEARCH_CACHE = new Map<string, { expiresAt: number; data: LiveViralSearchResponse }>();
const CACHE_TTL_MS = 30 * 60 * 1000;

/**
 * Convierte textos de vistas como "131 k vistas", "2.4 M views", "8,234 vistas" a número
 */
export function parseViewCount(raw?: string): number {
  if (!raw) return 0;
  const clean = raw
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/vistas|views|visualizaciones|reproducciones/gi, '')
    .trim();

  const match = clean.match(/([\d.,]+)\s*(m|mill|k|mil)?/i);
  if (!match) return 0;

  let numStr = match[1];
  const suffix = (match[2] || '').toLowerCase();

  if (suffix === 'm' || suffix === 'mill') {
    numStr = numStr.replace(',', '.');
    return Math.round(parseFloat(numStr) * 1_000_000);
  }
  if (suffix === 'k' || suffix === 'mil') {
    numStr = numStr.replace(',', '.');
    return Math.round(parseFloat(numStr) * 1_000);
  }

  const digits = numStr.replace(/[.,]/g, '');
  return parseInt(digits, 10) || 0;
}

export function formatViewsShort(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}k`;
  return String(n || 'Nuevo');
}

/**
 * Clasifica un video real en uno de los 4 pilares según su título/descripción
 */
type PillarClassification = {
  pillar: ContentPillarType;
  pillarLabel: string;
  whyItWorked: string;
  hookFormula: string;
  noviceTip: string;
};

/** Textos de cada base, usados cuando el video ya viene de una búsqueda de esa base. */
function pillarCopy(pillar: ContentPillarType, title: string): PillarClassification {
  const t = title.slice(0, 72);
  switch (pillar) {
    case 'education':
      return {
        pillar,
        pillarLabel: 'Educación (Valor)',
        whyItWorked: 'Promete un aprendizaje rápido o evitar un error común en pocos segundos, disparando guardados y compartidos.',
        hookFormula: `Gancho de valor directo: "${t}"`,
        noviceTip: 'Mostrá el problema o truco en los primeros 1.5 segundos con el producto bien cerca de la cámara, sin saludar.'
      };
    case 'conversion':
      return {
        pillar,
        pillarLabel: 'Ventas (Conversión)',
        whyItWorked: 'Demostración real del producto en uso que elimina la desconfianza del comprador antes de preguntar precio.',
        hookFormula: `Gancho de prueba real: "${t}"`,
        noviceTip: 'Hacé una prueba real sin cortes de cámara y cerrá pidiendo comentar una palabra clave para enviar precio por mensaje.'
      };
    case 'storytelling':
      return {
        pillar,
        pillarLabel: 'Narración (Confianza)',
        whyItWorked: 'Humaniza la marca mostrando el detrás de escena real, generando empatía y seguidores fieles.',
        hookFormula: `Gancho de historia real: "${t}"`,
        noviceTip: 'Grabá tipo selfie o manos trabajando con luz de ventana mientras contás una anécdota breve y honesta.'
      };
    case 'entertainment':
    default:
      return {
        pillar: 'entertainment',
        pillarLabel: 'Entretenimiento (Alcance)',
        whyItWorked: 'Alto impacto visual o sensorial en el primer segundo que frena el scroll y genera repeticiones automáticas.',
        hookFormula: `Gancho visual/viral: "${t}"`,
        noviceTip: 'Empezá el video ya en movimiento (sonido táctil, transición o primer plano llamativo) en el segundo 0.'
      };
  }
}

function classifyPillarFromTitle(title: string, index: number, forcedPillar?: ContentPillarType): PillarClassification {
  if (forcedPillar) return pillarCopy(forcedPillar, title);
  const t = title.toLowerCase();

  if (/(como|cómo|tutorial|secreto|tip|truco|error|paso a paso|guia|guía|hack|aprende|evita|antes de|por esto|debés|debes)/.test(t)) {
    return {
      pillar: 'education',
      pillarLabel: 'Educación (Valor)',
      whyItWorked: 'Promete un aprendizaje rápido o evitar un error común en pocos segundos, disparando guardados y compartidos.',
      hookFormula: `Gancho de valor directo: "${title.slice(0, 72)}"`,
      noviceTip: 'Mostrá el problema o truco en los primeros 1.5 segundos con el producto bien cerca de la cámara, sin saludar.'
    };
  }

  if (/(review|prueba|test|vale la pena|resiste|mejor|vs|comparativa|unboxing|precio|comprar|ideal|perfecto|oferta|link|promo)/.test(t)) {
    return {
      pillar: 'conversion',
      pillarLabel: 'Ventas (Conversión)',
      whyItWorked: 'Demostración real del producto en uso que elimina la desconfianza del comprador antes de preguntar precio.',
      hookFormula: `Gancho de prueba real: "${title.slice(0, 72)}"`,
      noviceTip: 'Hacé una prueba real sin cortes de cámara y cerrá pidiendo comentar una palabra clave para enviar precio por mensaje.'
    };
  }

  if (/(historia|mi |emprend|negocio|empecé|proceso|día en|pedido|cliente|detrás|taller|cómo empecé)/.test(t)) {
    return {
      pillar: 'storytelling',
      pillarLabel: 'Narración (Confianza)',
      whyItWorked: 'Humaniza la marca mostrando el detrás de escena real, generando empatía y seguidores fieles.',
      hookFormula: `Gancho de historia real: "${title.slice(0, 72)}"`,
      noviceTip: 'Grabá tipo selfie o manos trabajando con luz de ventana mientras contás una anécdota breve y honesta.'
    };
  }

  if (/(asmr|pov|satisf|reto|increíble|locura|no vas a creer|reacción|humor|trend|viral)/.test(t) || index % 4 === 0) {
    return {
      pillar: 'entertainment',
      pillarLabel: 'Entretenimiento (Alcance)',
      whyItWorked: 'Alto impacto visual o sensorial en el primer segundo que frena el scroll y genera repeticiones automáticas.',
      hookFormula: `Gancho visual/viral: "${title.slice(0, 72)}"`,
      noviceTip: 'Empezá el video ya en movimiento (sonido táctil, transición o primer plano llamativo) en el segundo 0.'
    };
  }

  const fallbackOrder: ContentPillarType[] = ['entertainment', 'education', 'conversion', 'storytelling'];
  const chosen = fallbackOrder[index % fallbackOrder.length];
  const labels: Record<ContentPillarType, string> = {
    entertainment: 'Entretenimiento (Alcance)',
    education: 'Educación (Valor)',
    storytelling: 'Narración (Confianza)',
    conversion: 'Ventas (Conversión)'
  };

  return {
    pillar: chosen,
    pillarLabel: labels[chosen],
    whyItWorked: 'Formato vertical directo al punto que conecta con una búsqueda activa del nicho.',
    hookFormula: `Estructura de referencia: "${title.slice(0, 72)}"`,
    noviceTip: 'Mantené cortes cada 2 segundos y colocá el texto principal en el centro de la pantalla (zona segura).'
  };
}

/**
 * FUENTE 1: ScrapeCreators TikTok Live Search (Rápido, 1-2s, con seguidores + vistas reales para Outlier Ratio)
 */
async function searchScrapeCreatorsTikTok(query: string, limit = 8, forcedPillar?: ContentPillarType): Promise<LiveTrendingVideo[]> {
  const apiKey = process.env.SCRAPECREATORS_API_KEY;
  if (!apiKey) return [];

  try {
    const url = `https://api.scrapecreators.com/v1/tiktok/search/keyword?query=${encodeURIComponent(query)}&sort_by=most-liked`;
    const res = await fetch(url, {
      headers: { 'x-api-key': apiKey },
      cache: 'no-store'
    });

    if (!res.ok) return [];
    const data = await res.json();
    const list = data.search_item_list || data.data || [];
    if (!Array.isArray(list)) return [];

    const results: LiveTrendingVideo[] = [];

    for (let i = 0; i < list.length && results.length < limit; i++) {
      const item = list[i]?.aweme_info || list[i];
      if (!item) continue;

      const id = String(item.aweme_id || item.id || '');
      if (!id) continue;

      const title = (item.desc || `TikTok viral sobre ${query}`).trim();
      const author = item.author?.unique_id || item.author?.nickname || 'creador_tiktok';
      const followers = Number(item.author?.follower_count || 0);
      const plays = Number(item.statistics?.play_count || 0);
      const likes = Number(item.statistics?.digg_count || 0);
      const cover =
        item.video?.cover?.url_list?.[0] ||
        item.video?.origin_cover?.url_list?.[0] ||
        'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80';

      const outlierRatio = followers > 0 && plays > 0 ? Number((plays / followers).toFixed(1)) : undefined;
      const isBreakout = (outlierRatio !== undefined && outlierRatio >= 4) || (followers > 0 && followers < 20_000 && plays >= 30_000);
      const classified = classifyPillarFromTitle(title, i, forcedPillar);

      const viralScore = Math.min(
        99,
        Math.max(
          72,
          (plays >= 500_000 ? 94 : plays >= 100_000 ? 88 : 80) + (outlierRatio && outlierRatio >= 5 ? 5 : 0)
        )
      );

      let trendBadge = `🔥 TikTok Viral (${formatViewsShort(plays)} vistas)`;
      if (isBreakout && outlierRatio) {
        trendBadge = `💎 Gema Breakout ${outlierRatio}x (${formatViewsShort(plays)} vistas vs ${formatViewsShort(followers)} seg)`;
      }

      results.push({
        id: `sc-tt-${id}`,
        platform: 'tiktok',
        title,
        creator: `@${author}`,
        creatorFollowers: followers > 0 ? formatViewsShort(followers) : undefined,
        creatorFollowersNumeric: followers || undefined,
        outlierRatio,
        viewsCount: formatViewsShort(plays),
        viewsNumeric: plays,
        likesCount: likes > 0 ? formatViewsShort(likes) : undefined,
        coverUrl: cover,
        embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
        originalUrl: `https://www.tiktok.com/@${author}/video/${id}`,
        pillar: classified.pillar,
        pillarLabel: classified.pillarLabel,
        viralScore,
        trendCategory: isBreakout ? 'breakout_gem' : 'massive_viral',
        trendBadge,
        whyItWorked: outlierRatio && outlierRatio >= 4
          ? `Este video logró ${outlierRatio}x más vistas que seguidores tiene @${author}. ${classified.whyItWorked}`
          : classified.whyItWorked,
        hookFormula: classified.hookFormula,
        noviceTip: classified.noviceTip,
        isLiveResult: true
      });
    }

    return results;
  } catch (err) {
    console.warn('ScrapeCreators TikTok search error:', err);
    return [];
  }
}

/**
 * FUENTE 2: ScrapeCreators Instagram Reels Live Search (Reels reales con video_url y shortcode)
 */
async function searchScrapeCreatorsInstagramReels(query: string, limit = 6, forcedPillar?: ContentPillarType): Promise<LiveTrendingVideo[]> {
  const apiKey = process.env.SCRAPECREATORS_API_KEY;
  if (!apiKey) return [];

  try {
    const url = `https://api.scrapecreators.com/v2/instagram/reels/search?query=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { 'x-api-key': apiKey },
      cache: 'no-store'
    });

    if (!res.ok) return [];
    const data = await res.json();
    const reels = data.reels || data.data || [];
    if (!Array.isArray(reels)) return [];

    const results: LiveTrendingVideo[] = [];

    for (let i = 0; i < reels.length && results.length < limit; i++) {
      const r = reels[i];
      if (!r) continue;

      const shortcode = r.shortcode || r.code || '';
      const id = String(r.id || shortcode || i);
      const caption = (typeof r.caption === 'string' ? r.caption : r.caption?.text || `Reel viral sobre ${query}`).trim();
      const views = Number(r.video_play_count || r.video_view_count || r.play_count || 0);
      const likes = Number(r.like_count || r.edge_liked_by?.count || 0);
      const owner = r.owner?.username || r.user?.username || 'reel_creator';
      const cover =
        r.thumbnail_src ||
        r.display_url ||
        'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=600&q=80';

      const classified = classifyPillarFromTitle(caption, i, forcedPillar);
      const isMassive = views >= 50_000;
      const viralScore = views >= 500_000 ? 96 : views >= 100_000 ? 91 : views >= 20_000 ? 85 : 79;

      results.push({
        id: `sc-ig-${id}`,
        platform: 'instagram',
        title: caption.slice(0, 140),
        creator: `@${owner}`,
        viewsCount: views > 0 ? formatViewsShort(views) : 'Reel Activo',
        viewsNumeric: views,
        likesCount: likes > 0 ? formatViewsShort(likes) : undefined,
        coverUrl: cover,
        videoUrl: r.video_url || undefined,
        embedUrl: shortcode ? `https://www.instagram.com/reel/${shortcode}/embed/` : '',
        originalUrl: r.url || (shortcode ? `https://www.instagram.com/reel/${shortcode}/` : 'https://www.instagram.com/'),
        pillar: classified.pillar,
        pillarLabel: classified.pillarLabel,
        viralScore,
        trendCategory: isMassive ? 'massive_viral' : 'breakout_gem',
        trendBadge: isMassive
          ? `🔥 IG Reel Viral (${formatViewsShort(views)} vistas)`
          : `💎 IG Reel Emergente (${views > 0 ? formatViewsShort(views) + ' vistas' : 'En tendencia'})`,
        whyItWorked: classified.whyItWorked,
        hookFormula: classified.hookFormula,
        noviceTip: classified.noviceTip,
        isLiveResult: true
      });
    }

    return results;
  } catch (err) {
    console.warn('ScrapeCreators IG Reels search error:', err);
    return [];
  }
}

/**
 * FUENTE 3 (Backup): Apify TikTok Scraper (si ScrapeCreators no devolvió resultados de TikTok)
 */
async function searchLiveApifyTikTok(query: string, limit = 6): Promise<LiveTrendingVideo[]> {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) return [];

  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/clockworks~free-tiktok-scraper/run-sync-get-dataset-items?token=${token}&timeout=20`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchQueries: [query],
          resultsPerPage: limit
        })
      }
    );

    if (!res.ok) return [];
    const items = await res.json();
    if (!Array.isArray(items)) return [];

    return items.slice(0, limit).map((it: any, idx: number) => {
      const views = Number(it.playCount || it.views || 0);
      const likes = Number(it.diggCount || it.likes || 0);
      const followers = Number(it.authorMeta?.fans || 0);
      const id = String(it.id || `apify-${idx}`);
      const author = it.authorMeta?.name || it.author || 'creador_tiktok';
      const title = it.text || `TikTok viral sobre ${query}`;
      const outlierRatio = followers > 0 && views > 0 ? Number((views / followers).toFixed(1)) : undefined;
      const isBreakout = outlierRatio !== undefined && outlierRatio >= 4;
      const classified = classifyPillarFromTitle(title, idx);

      return {
        id: `apify-tt-${id}`,
        platform: 'tiktok',
        title,
        creator: `@${author}`,
        creatorFollowers: followers > 0 ? formatViewsShort(followers) : undefined,
        creatorFollowersNumeric: followers || undefined,
        outlierRatio,
        viewsCount: formatViewsShort(views),
        viewsNumeric: views,
        likesCount: likes > 0 ? formatViewsShort(likes) : undefined,
        coverUrl: it.videoMeta?.coverUrl || it.covers?.origin || 'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80',
        embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
        originalUrl: it.webVideoUrl || `https://www.tiktok.com/@${author}/video/${id}`,
        videoUrl: it.mediaUrls?.[0] || undefined,
        pillar: classified.pillar,
        pillarLabel: classified.pillarLabel,
        viralScore: views >= 500_000 ? 97 : views >= 100_000 ? 92 : 84,
        trendCategory: isBreakout ? 'breakout_gem' : 'massive_viral',
        trendBadge: isBreakout && outlierRatio
          ? `💎 TikTok Breakout ${outlierRatio}x (${formatViewsShort(views)})`
          : `🔥 TikTok Viral (${formatViewsShort(views)})`,
        whyItWorked: classified.whyItWorked,
        hookFormula: classified.hookFormula,
        noviceTip: classified.noviceTip,
        isLiveResult: true
      };
    });
  } catch (err) {
    console.warn('Apify TikTok live search fallback:', err);
    return [];
  }
}

/**
 * FUENTE 4 (Siempre gratis): Búsqueda en vivo de YouTube Shorts verticales (9:16)
 */
async function searchLiveYouTubeShorts(query: string, limit = 6): Promise<LiveTrendingVideo[]> {
  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIYAQ%3D%3D`;
    const response = await fetch(searchUrl, {
      headers: {
        'Accept-Language': 'es-419,es;q=0.9,en;q=0.8',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
      },
      cache: 'no-store'
    });

    if (!response.ok) return [];
    const html = await response.text();
    const startIdx = html.indexOf('var ytInitialData = ');
    if (startIdx === -1) return [];
    const endIdx = html.indexOf(';</script>', startIdx);
    if (endIdx === -1) return [];

    const data = JSON.parse(html.slice(startIdx + 20, endIdx));
    const seenIds = new Set<string>();
    const rawItems: {
      id: string;
      title: string;
      creator: string;
      viewsText: string;
      viewsNum: number;
      coverUrl: string;
      isShort: boolean;
    }[] = [];

    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      const obj = node as Record<string, unknown>;

      if (obj.shortsLockupViewModel && typeof obj.shortsLockupViewModel === 'object') {
        const s = obj.shortsLockupViewModel as Record<string, any>;
        const videoId: string | undefined = s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
        if (videoId && !seenIds.has(videoId)) {
          seenIds.add(videoId);
          const title: string = s.overlayMetadata?.primaryText?.content || `Short viral sobre ${query}`;
          const viewsText: string = s.overlayMetadata?.secondaryText?.content || '';
          const viewsNum = parseViewCount(viewsText);
          const coverUrl: string = s.thumbnail?.sources?.[0]?.url || `https://i.ytimg.com/vi/${videoId}/oar2.jpg`;
          rawItems.push({
            id: videoId,
            title,
            creator: 'YouTube Shorts',
            viewsText: viewsNum > 0 ? formatViewsShort(viewsNum) : (viewsText || 'Tendencia'),
            viewsNum,
            coverUrl,
            isShort: true
          });
        }
      }

      for (const key of Object.keys(obj)) {
        walk(obj[key]);
      }
    }

    walk(data);
    rawItems.sort((a, b) => b.viewsNum - a.viewsNum);

    return rawItems.slice(0, limit).map((item, idx) => {
      const classified = classifyPillarFromTitle(item.title, idx);
      const isMassive = item.viewsNum >= 50_000;
      const viralScore = item.viewsNum >= 500_000 ? 96 : item.viewsNum >= 100_000 ? 90 : 82;

      return {
        id: `yt-${item.id}`,
        platform: 'youtube_shorts',
        title: item.title,
        creator: item.creator,
        viewsCount: item.viewsText,
        viewsNumeric: item.viewsNum,
        coverUrl: item.coverUrl,
        embedUrl: `https://www.youtube.com/embed/${item.id}?autoplay=1&rel=0&playsinline=1`,
        originalUrl: `https://www.youtube.com/shorts/${item.id}`,
        pillar: classified.pillar,
        pillarLabel: classified.pillarLabel,
        viralScore,
        trendCategory: isMassive ? 'massive_viral' : 'breakout_gem',
        trendBadge: isMassive
          ? `🔥 Short Viral (${item.viewsText} vistas)`
          : `💎 Short Emergente (${item.viewsText} vistas)`,
        whyItWorked: classified.whyItWorked,
        hookFormula: classified.hookFormula,
        noviceTip: classified.noviceTip,
        isLiveResult: true
      };
    });
  } catch {
    return [];
  }
}

/**
 * Motor Principal Unificado: TikTok Live + Instagram Reels Live + YouTube Shorts Live
 * Con caché de 30 minutos para cuidar tus créditos gratuitos.
 */
export async function searchLiveTrendingVideosForProduct(query: string): Promise<LiveViralSearchResponse> {
  const cleanQuery = query.trim();
  const cacheKey = cleanQuery.toLowerCase();

  const cachedEntry = SEARCH_CACHE.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAt > Date.now()) {
    return { ...cachedEntry.data, cached: true };
  }

  const hashtagSlug = cleanQuery
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  // Ejecutamos en paralelo TikTok (ScrapeCreators), Instagram Reels (ScrapeCreators) y YouTube Shorts
  const [scTikTok, scIgReels, ytShorts] = await Promise.all([
    searchScrapeCreatorsTikTok(cleanQuery, 8),
    searchScrapeCreatorsInstagramReels(cleanQuery, 6),
    searchLiveYouTubeShorts(cleanQuery, 6)
  ]);

  // Si ScrapeCreators TikTok no trajo resultados (ej. sin créditos), activamos Apify como respaldo
  let tiktokVideos = scTikTok;
  let usedApify = false;
  if (tiktokVideos.length === 0) {
    tiktokVideos = await searchLiveApifyTikTok(cleanQuery, 6);
    usedApify = tiktokVideos.length > 0;
  }

  // Mezclamos intercalando plataformas para que el usuario vea TikTok + IG Reels + Shorts reales arriba
  const combined = [...tiktokVideos, ...scIgReels, ...ytShorts].sort((a, b) => {
    // Priorizar TikTok e IG Reels cuando tienen buenas vistas, ordenando por viralScore + views
    const scoreDiff = b.viralScore - a.viralScore;
    if (Math.abs(scoreDiff) >= 5) return scoreDiff;
    return b.viewsNumeric - a.viewsNumeric;
  });

  const sourcesUsed: string[] = [];
  if (tiktokVideos.length > 0) sourcesUsed.push(usedApify ? 'TikTok Live (Apify)' : 'TikTok Live');
  if (scIgReels.length > 0) sourcesUsed.push('Instagram Reels Live');
  if (ytShorts.length > 0) sourcesUsed.push('YouTube Shorts Live');

  const result: LiveViralSearchResponse = {
    query: cleanQuery,
    totalFound: combined.length,
    sourcesUsed,
    videos: combined,
    quickPlatformLinks: {
      tiktokSearchUrl: `https://www.tiktok.com/search/video?q=${encodeURIComponent(cleanQuery)}`,
      tiktokCreativeCenterUrl: `https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en?keyword=${encodeURIComponent(cleanQuery)}`,
      instagramTagUrl: `https://www.instagram.com/explore/tags/${encodeURIComponent(hashtagSlug || 'tendencias')}/`
    }
  };

  if (combined.length > 0) {
    SEARCH_CACHE.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: result
    });
  }

  return result;
}

export const PILLAR_ORDER: ContentPillarType[] = ['education', 'entertainment', 'storytelling', 'conversion'];

/**
 * Términos que se agregan al producto para buscar videos de cada base.
 * Se usan dos variantes por base (TikTok y Reels) para ampliar resultados.
 */
const PILLAR_QUERY_SUFFIXES: Record<ContentPillarType, { tiktok: string; instagram: string }> = {
  education: { tiktok: 'tips', instagram: 'cómo usar' },
  entertainment: { tiktok: 'humor', instagram: 'trend' },
  storytelling: { tiktok: 'emprendimiento', instagram: 'detrás de escena' },
  conversion: { tiktok: 'review', instagram: 'unboxing' }
};

export function buildPillarQueries(query: string): Record<ContentPillarType, { tiktok: string; instagram: string }> {
  const q = query.trim();
  const out = {} as Record<ContentPillarType, { tiktok: string; instagram: string }>;
  for (const pillar of PILLAR_ORDER) {
    const suf = PILLAR_QUERY_SUFFIXES[pillar];
    out[pillar] = {
      tiktok: `${q} ${suf.tiktok}`,
      instagram: pillar === 'education' ? `${suf.instagram} ${q}` : `${q} ${suf.instagram}`
    };
  }
  return out;
}

const VIDEOS_PER_PILLAR = 5;

function rankVideos(a: LiveTrendingVideo, b: LiveTrendingVideo): number {
  const scoreDiff = b.viralScore - a.viralScore;
  if (Math.abs(scoreDiff) >= 5) return scoreDiff;
  return b.viewsNumeric - a.viewsNumeric;
}

/** Cuenta de tamaño parecido: entre 10 veces menos y 10 veces más seguidores que el cliente. */
function isSimilarSize(creatorFollowers: number | undefined, clientFollowers: number | undefined): boolean {
  if (!creatorFollowers || !clientFollowers) return false;
  const ratio = creatorFollowers / clientFollowers;
  return ratio >= 0.1 && ratio <= 10;
}

/**
 * Puntaje para ordenar según el cliente: prioriza creadores de tamaño parecido
 * (su formato es más replicable) y videos con muchas más vistas que seguidores.
 */
function clientFitScore(v: LiveTrendingVideo): number {
  return v.viralScore + (v.matchesClientSize ? 6 : 0) + (v.outlierRatio !== undefined && v.outlierRatio >= 3 ? 4 : 0);
}

function rankVideosForClient(a: LiveTrendingVideo, b: LiveTrendingVideo): number {
  const diff = clientFitScore(b) - clientFitScore(a);
  if (diff !== 0) return diff;
  return b.viewsNumeric - a.viewsNumeric;
}

/**
 * Búsqueda principal del MVP: una búsqueda por cada una de las 4 bases
 * (Educación, Entretenimiento, Narración y Ventas) en TikTok y Reels,
 * con hasta 5 videos por base.
 *
 * Sin SCRAPECREATORS_API_KEY no se puede buscar por base: vuelve a la búsqueda
 * genérica y lo informa con searchMode 'generic' para que la UI lo muestre.
 */
export async function searchLiveVideosByPillar(
  query: string,
  options: { clientFollowers?: number } = {}
): Promise<LiveViralSearchResponse> {
  const cleanQuery = query.trim();
  const clientFollowers = options.clientFollowers && options.clientFollowers > 0 ? options.clientFollowers : undefined;

  if (!process.env.SCRAPECREATORS_API_KEY) {
    const generic = await searchLiveTrendingVideosForProduct(cleanQuery);
    return { ...generic, searchMode: 'generic', pillarCounts: countByPillar(generic.videos) };
  }

  // El orden depende del tamaño del cliente: se guarda por orden de magnitud de seguidores.
  const sizeBucket = clientFollowers ? Math.floor(Math.log10(clientFollowers)) : 'none';
  const cacheKey = `pillars:${sizeBucket}:${cleanQuery.toLowerCase()}`;
  const cachedEntry = SEARCH_CACHE.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAt > Date.now()) {
    return { ...cachedEntry.data, cached: true };
  }

  const queries = buildPillarQueries(cleanQuery);
  const perPillar = await Promise.all(
    PILLAR_ORDER.map(async (pillar) => {
      const [tt, ig] = await Promise.all([
        searchScrapeCreatorsTikTok(queries[pillar].tiktok, VIDEOS_PER_PILLAR, pillar),
        searchScrapeCreatorsInstagramReels(queries[pillar].instagram, VIDEOS_PER_PILLAR, pillar)
      ]);
      const videos = [...tt, ...ig].map((v) =>
        clientFollowers ? { ...v, matchesClientSize: isSimilarSize(v.creatorFollowersNumeric, clientFollowers) } : v
      );
      return { pillar, videos };
    })
  );

  // Un mismo video puede salir en dos bases: queda en la primera donde aparece mejor rankeado.
  const seen = new Set<string>();
  const videos: LiveTrendingVideo[] = [];
  for (const { videos: candidates } of perPillar) {
    const picked = candidates
      .sort(clientFollowers ? rankVideosForClient : rankVideos)
      .filter((v) => {
        if (seen.has(v.id)) return false;
        seen.add(v.id);
        return true;
      })
      .slice(0, VIDEOS_PER_PILLAR);
    videos.push(...picked);
  }

  const sourcesUsed: string[] = [];
  if (videos.some((v) => v.platform === 'tiktok')) sourcesUsed.push('TikTok Live');
  if (videos.some((v) => v.platform === 'instagram')) sourcesUsed.push('Instagram Reels Live');

  const hashtagSlug = cleanQuery
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  const result: LiveViralSearchResponse = {
    query: cleanQuery,
    totalFound: videos.length,
    sourcesUsed,
    searchMode: 'by_pillar',
    pillarCounts: countByPillar(videos),
    videos,
    quickPlatformLinks: {
      tiktokSearchUrl: `https://www.tiktok.com/search/video?q=${encodeURIComponent(cleanQuery)}`,
      tiktokCreativeCenterUrl: `https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en?keyword=${encodeURIComponent(cleanQuery)}`,
      instagramTagUrl: `https://www.instagram.com/explore/tags/${encodeURIComponent(hashtagSlug || 'tendencias')}/`
    }
  };

  if (videos.length > 0) {
    SEARCH_CACHE.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: result });
  }

  return result;
}

function countByPillar(videos: LiveTrendingVideo[]): Record<ContentPillarType, number> {
  const counts: Record<ContentPillarType, number> = { education: 0, entertainment: 0, storytelling: 0, conversion: 0 };
  for (const v of videos) counts[v.pillar] += 1;
  return counts;
}

/** Video encontrado en vivo. Un campo ausente significa que la fuente no lo informó. */
export interface ReferenceVideo {
  id: string;
  platform: 'tiktok' | 'instagram';
  title: string;
  creator: string;
  url: string;
  coverUrl?: string;
  views?: number;
  likes?: number;
  followers?: number;
  durationSeconds?: number;
  /** Unix, en segundos. */
  publishedAt?: number;
  language?: string;
}

function positiveNumber(value: unknown): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function toUnixSeconds(value: unknown): number | undefined {
  if (typeof value === 'string' && Number.isNaN(Number(value))) {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? undefined : Math.floor(ms / 1000);
  }
  return positiveNumber(value);
}

/**
 * Busca videos de referencia en TikTok y Reels sin completar datos faltantes:
 * a diferencia de la búsqueda del Radar, no pone títulos, vistas ni portadas de relleno.
 * failed indica cuántas fuentes no respondieron.
 */
export async function searchReferenceVideos(
  queries: string[],
  options: { region?: string; language?: string; perSource?: number } = {}
): Promise<{ videos: ReferenceVideo[]; failed: number; sources: number }> {
  const apiKey = process.env.SCRAPECREATORS_API_KEY;
  if (!apiKey) return { videos: [], failed: 0, sources: 0 };
  const perSource = options.perSource ?? 5;

  const get = async (path: string, params: Record<string, string | undefined>) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value) qs.set(key, value);
    const res = await fetch(`https://api.scrapecreators.com${path}?${qs}`, {
      headers: { 'x-api-key': apiKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000)
    });
    if (!res.ok) throw new Error(`${path} respondió ${res.status}`);
    return res.json();
  };

  const searchTikTok = async (query: string): Promise<ReferenceVideo[]> => {
    const data = await get('/v1/tiktok/search/keyword', { query, sort_by: 'relevance', region: options.region });
    const list: any[] = Array.isArray(data?.search_item_list) ? data.search_item_list : [];
    return list
      .map((entry) => entry?.aweme_info || entry)
      .filter((v) => v?.aweme_id && v.author?.unique_id && v.desc)
      .slice(0, perSource)
      .map((v): ReferenceVideo => {
        const durationMs = positiveNumber(v.video?.duration);
        return {
          id: `tt-${v.aweme_id}`,
          platform: 'tiktok',
          title: String(v.desc).trim(),
          creator: v.author.unique_id,
          url: `https://www.tiktok.com/@${v.author.unique_id}/video/${v.aweme_id}`,
          coverUrl: v.video?.cover?.url_list?.[0],
          views: positiveNumber(v.statistics?.play_count),
          likes: positiveNumber(v.statistics?.digg_count),
          followers: positiveNumber(v.author.follower_count),
          durationSeconds: durationMs ? Math.round(durationMs / 1000) : undefined,
          publishedAt: toUnixSeconds(v.create_time),
          language: v.desc_language
        };
      });
  };

  const searchReels = async (query: string): Promise<ReferenceVideo[]> => {
    const data = await get('/v2/instagram/reels/search', {
      query,
      region: options.region,
      language: options.language
    });
    const list: any[] = Array.isArray(data?.reels) ? data.reels : [];
    return list
      .map((r) => ({ r, caption: typeof r?.caption === 'string' ? r.caption : r?.caption?.text }))
      .filter(({ r, caption }) => (r?.shortcode || r?.code) && r.owner?.username && caption)
      .slice(0, perSource)
      .map(({ r, caption }): ReferenceVideo => {
        const code = r.shortcode || r.code;
        const duration = positiveNumber(r.video_duration);
        return {
          id: `ig-${code}`,
          platform: 'instagram',
          title: String(caption).trim(),
          creator: r.owner.username,
          url: `https://www.instagram.com/reel/${code}/`,
          coverUrl: r.thumbnail_src || r.display_url || undefined,
          views: positiveNumber(r.video_play_count ?? r.video_view_count),
          likes: positiveNumber(r.like_count),
          followers: positiveNumber(r.owner.follower_count),
          durationSeconds: duration ? Math.round(duration) : undefined,
          publishedAt: toUnixSeconds(r.taken_at)
        };
      });
  };

  const settled = await Promise.allSettled(queries.flatMap((q) => [searchTikTok(q), searchReels(q)]));
  const byId = new Map<string, ReferenceVideo>();
  let failed = 0;
  for (const result of settled) {
    if (result.status === 'rejected') {
      failed += 1;
      console.warn('Búsqueda de referencias falló:', result.reason);
      continue;
    }
    for (const video of result.value) if (!byId.has(video.id)) byId.set(video.id, video);
  }
  return { videos: Array.from(byId.values()), failed, sources: settled.length };
}
