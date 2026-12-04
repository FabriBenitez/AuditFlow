import { ContentPillarType } from '@/types';

export interface LiveTrendingVideo {
  id: string;
  platform: 'youtube_shorts' | 'tiktok' | 'instagram';
  title: string;
  creator: string;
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
}

export interface LiveViralSearchResponse {
  query: string;
  totalFound: number;
  sourcesUsed: string[];
  videos: LiveTrendingVideo[];
  quickPlatformLinks: {
    tiktokSearchUrl: string;
    tiktokCreativeCenterUrl: string;
    instagramTagUrl: string;
  };
}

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

  // Detectar multiplicador (M / mill / k / mil)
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

  // Sin sufijo: eliminar separadores de miles
  const digits = numStr.replace(/[.,]/g, '');
  return parseInt(digits, 10) || 0;
}

export function formatViewsShort(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}k`;
  return String(n || 'Nuevo');
}

/**
 * Clasifica un video real en uno de los 4 pilares según su título y contexto
 */
function classifyPillarFromTitle(title: string, index: number): {
  pillar: ContentPillarType;
  pillarLabel: string;
  whyItWorked: string;
  hookFormula: string;
  noviceTip: string;
} {
  const t = title.toLowerCase();

  if (/(como|cómo|tutorial|secreto|tip|truco|error|paso a paso|guia|guía|hack|aprende|evita|antes de)/.test(t)) {
    return {
      pillar: 'education',
      pillarLabel: 'Educación (Valor)',
      whyItWorked: 'Promete un aprendizaje rápido o evitar un error común en menos de 30 segundos, lo que dispara la tasa de guardados.',
      hookFormula: `Gancho de valor directo: "${title.slice(0, 68)}"`,
      noviceTip: 'Mostrá el problema o truco en los primeros 1.5 segundos con el producto bien cerca de la cámara, sin saludar.'
    };
  }

  if (/(review|prueba|test|vale la pena|resiste|mejor|vs|comparativa|unboxing|precio|comprar|ideal|perfecto|oferta|link)/.test(t)) {
    return {
      pillar: 'conversion',
      pillarLabel: 'Conversión (Venta)',
      whyItWorked: 'Demostración real del producto en uso que elimina la desconfianza del comprador antes de preguntar precio.',
      hookFormula: `Gancho de prueba real: "${title.slice(0, 68)}"`,
      noviceTip: 'Hacé una prueba real sin cortes de cámara y cerrá pidiendo comentar una palabra clave para enviar precio por mensaje.'
    };
  }

  if (/(historia|mi |emprend|negocio|empecé|proceso|día en|pedido|cliente|detrás|taller|cómo empecé)/.test(t)) {
    return {
      pillar: 'storytelling',
      pillarLabel: 'Narración (Confianza)',
      whyItWorked: 'Humaniza la marca mostrando el detrás de escena real, generando empatía y seguidores fieles.',
      hookFormula: `Gancho de historia real: "${title.slice(0, 68)}"`,
      noviceTip: 'Grabá tipo selfie o manos trabajando con luz de ventana mientras contás una anécdota breve y honesta.'
    };
  }

  if (/(asmr|pov|satisf|reto|increíble|locura|no vas a creer|reacción|humor|trend|viral)/.test(t) || index % 4 === 0) {
    return {
      pillar: 'entertainment',
      pillarLabel: 'Entretenimiento (Alcance)',
      whyItWorked: 'Alto impacto visual o sensorial en el primer segundo que frena el scroll y genera repeticiones automáticas.',
      hookFormula: `Gancho visual/viral: "${title.slice(0, 68)}"`,
      noviceTip: 'Empezá el video ya en movimiento (sonido táctil, transición o primer plano llamativo) en el segundo 0.'
    };
  }

  const fallbackOrder: ContentPillarType[] = ['entertainment', 'education', 'conversion', 'storytelling'];
  const chosen = fallbackOrder[index % fallbackOrder.length];
  const labels: Record<ContentPillarType, string> = {
    entertainment: 'Entretenimiento (Alcance)',
    education: 'Educación (Valor)',
    storytelling: 'Narración (Confianza)',
    conversion: 'Conversión (Venta)'
  };

  return {
    pillar: chosen,
    pillarLabel: labels[chosen],
    whyItWorked: 'Formato vertical directo al punto con título claro que conecta con una búsqueda activa del nicho.',
    hookFormula: `Estructura de referencia: "${title.slice(0, 68)}"`,
    noviceTip: 'Mantené cortes cada 2 segundos y colocá el texto principal en el centro de la pantalla (zona segura).'
  };
}

/**
 * Fuente 1 (Live, Gratis, Instantánea): Búsqueda en vivo de YouTube Shorts verticales (9:16)
 */
async function searchLiveYouTubeShorts(query: string, limit = 12): Promise<LiveTrendingVideo[]> {
  // sp=EgIYAQ%3D%3D filtra videos cortos (< 4 min) donde YouTube entrega los shelves de Shorts reales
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

  let data: unknown;
  try {
    data = JSON.parse(html.slice(startIdx + 20, endIdx));
  } catch {
    return [];
  }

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

  // Recorrido recursivo para extraer tanto shortsLockupViewModel (Shorts 9:16) como videoRenderer cortos
  function walk(node: unknown) {
    if (!node || typeof node !== 'object') return;
    const obj = node as Record<string, unknown>;

    // 1. Shorts reales (9:16 verticales)
    if (obj.shortsLockupViewModel && typeof obj.shortsLockupViewModel === 'object') {
      const s = obj.shortsLockupViewModel as Record<string, any>;
      const videoId: string | undefined = s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
      if (videoId && !seenIds.has(videoId)) {
        seenIds.add(videoId);
        const title: string = s.overlayMetadata?.primaryText?.content || `Short viral sobre ${query}`;
        const viewsText: string = s.overlayMetadata?.secondaryText?.content || '';
        const viewsNum = parseViewCount(viewsText);
        const coverUrl: string =
          s.thumbnail?.sources?.[0]?.url || `https://i.ytimg.com/vi/${videoId}/oar2.jpg`;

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

    // 2. VideoRenderers cortos (incluyendo Shorts que aparecen como videoRenderer)
    if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
      const v = obj.videoRenderer as Record<string, any>;
      const videoId: string | undefined = v.videoId;
      if (videoId && !seenIds.has(videoId)) {
        const navUrl: string = v.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || '';
        const isShort = navUrl.includes('/shorts/');
        const lengthText: string = v.lengthText?.simpleText || '';
        // Solo aceptar Shorts o videos menores a 2 minutos
        const isVeryShort = isShort || /^(0|1):\d{2}$/.test(lengthText);
        if (isVeryShort) {
          seenIds.add(videoId);
          const title: string = v.title?.runs?.[0]?.text || `Video sobre ${query}`;
          const viewsText: string = v.viewCountText?.simpleText || v.shortViewCountText?.simpleText || '';
          const viewsNum = parseViewCount(viewsText);
          const creator: string = v.ownerText?.runs?.[0]?.text || 'Creador';
          const coverUrl: string =
            isShort
              ? `https://i.ytimg.com/vi/${videoId}/oar2.jpg`
              : (v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);

          rawItems.push({
            id: videoId,
            title,
            creator,
            viewsText: viewsNum > 0 ? formatViewsShort(viewsNum) : (viewsText || 'Tendencia'),
            viewsNum,
            coverUrl,
            isShort
          });
        }
      }
    }

    for (const key of Object.keys(obj)) {
      walk(obj[key]);
    }
  }

  walk(data);

  // Priorizar Shorts reales (9:16) y ordenar por cantidad real de vistas descendente
  rawItems.sort((a, b) => {
    if (a.isShort !== b.isShort) return a.isShort ? -1 : 1;
    return b.viewsNum - a.viewsNum;
  });

  return rawItems.slice(0, limit).map((item, idx) => {
    const classified = classifyPillarFromTitle(item.title, idx);
    const isMassive = item.viewsNum >= 50_000;
    const viralScore = item.viewsNum >= 500_000 ? 97 : item.viewsNum >= 100_000 ? 92 : item.viewsNum >= 20_000 ? 85 : 78;

    return {
      id: `yt-${item.id}`,
      platform: 'youtube_shorts',
      title: item.title,
      creator: item.creator,
      viewsCount: item.viewsText,
      viewsNumeric: item.viewsNum,
      coverUrl: item.coverUrl,
      embedUrl: `https://www.youtube.com/embed/${item.id}?autoplay=1&rel=0&playsinline=1`,
      originalUrl: item.isShort
        ? `https://www.youtube.com/shorts/${item.id}`
        : `https://www.youtube.com/watch?v=${item.id}`,
      pillar: classified.pillar,
      pillarLabel: classified.pillarLabel,
      viralScore,
      trendCategory: isMassive ? 'massive_viral' : 'breakout_gem',
      trendBadge: isMassive
        ? `🔥 Viral Real (${item.viewsText} vistas)`
        : `💎 Oportunidad Emergente (${item.viewsText} vistas)`,
      whyItWorked: classified.whyItWorked,
      hookFormula: classified.hookFormula,
      noviceTip: classified.noviceTip,
      isLiveResult: true
    };
  });
}

/**
 * Fuente 2 (Opcional con APIFY_API_TOKEN): Búsqueda en vivo en TikTok por palabra clave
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
      const id = String(it.id || `apify-${idx}`);
      const author = it.authorMeta?.name || it.author || 'creador_tiktok';
      const title = it.text || `TikTok viral sobre ${query}`;
      const classified = classifyPillarFromTitle(title, idx);
      const isMassive = views >= 100_000;

      return {
        id: `tt-${id}`,
        platform: 'tiktok',
        title,
        creator: author,
        viewsCount: formatViewsShort(views),
        viewsNumeric: views,
        likesCount: likes > 0 ? formatViewsShort(likes) : undefined,
        coverUrl: it.videoMeta?.coverUrl || it.covers?.origin || 'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80',
        embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
        originalUrl: it.webVideoUrl || `https://www.tiktok.com/@${author}/video/${id}`,
        videoUrl: it.mediaUrls?.[0] || undefined,
        pillar: classified.pillar,
        pillarLabel: classified.pillarLabel,
        viralScore: views >= 500_000 ? 98 : views >= 100_000 ? 93 : 84,
        trendCategory: isMassive ? 'massive_viral' : 'breakout_gem',
        trendBadge: isMassive
          ? `🔥 TikTok Viral (${formatViewsShort(views)})`
          : `💎 TikTok Breakout (${formatViewsShort(views)})`,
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
 * Motor Principal: Busca videos tendencia REALES en vivo para un producto o servicio específico
 */
export async function searchLiveTrendingVideosForProduct(query: string): Promise<LiveViralSearchResponse> {
  const cleanQuery = query.trim();
  const hashtagSlug = cleanQuery
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  const [ytVideos, tiktokVideos] = await Promise.all([
    searchLiveYouTubeShorts(cleanQuery, 12),
    searchLiveApifyTikTok(cleanQuery, 6)
  ]);

  const combined = [...tiktokVideos, ...ytVideos].sort((a, b) => b.viewsNumeric - a.viewsNumeric);

  const sourcesUsed: string[] = [];
  if (tiktokVideos.length > 0) sourcesUsed.push('TikTok Live (Apify)');
  if (ytVideos.length > 0) sourcesUsed.push('YouTube Shorts Live (9:16)');

  return {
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
}
