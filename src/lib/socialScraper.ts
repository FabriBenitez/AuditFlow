/**
 * Cloud Social Scraper Engine (Método 2: Apify / RapidAPI Connector)
 * Extrae videos virales en vivo buscando por @perfil de competidor o por palabra clave/hashtag.
 */

export interface ScrapedVideoItem {
  id: string;
  platform: 'tiktok' | 'instagram';
  author: string;
  authorFollowers?: string;
  title: string;
  views: number;
  viewsFormatted: string;
  likes: number;
  likesFormatted: string;
  shares: number;
  coverUrl: string;
  embedUrl: string;
  videoUrl?: string;
  hookExtracted: string;
  whyItWon: string;
  isBreakout: boolean; // Si es cuenta chica con vistas desproporcionadas
}

/** Publicación real de una cuenta. Un campo ausente significa que la fuente no lo informó. */
export interface RecentPost {
  id: string;
  caption: string;
  url?: string;
  isVideo: boolean;
  views?: number;
  likes?: number;
  comments?: number;
  /** Unix, en segundos. */
  publishedAt?: number;
}

export interface RealSocialProfile {
  platform: 'instagram' | 'tiktok';
  username: string;
  fullName?: string;
  bio?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  likesCount?: number;
  isVerified?: boolean;
  avatarUrl?: string;
  hasLinkInBio?: boolean;
  linkUrl?: string;
  isLiveVerified?: boolean;
  /** Rubro que declara la cuenta (Instagram: category_name). */
  category?: string;
  /** Días desde la última publicación, calculado de las publicaciones recientes reales. */
  lastPostDaysAgo?: number;
  /** % de Reels entre las publicaciones recientes reales. */
  reelsRatioPercentage?: number;
  /** Fuente de los datos: ScrapeCreators (perfil completo) o Apify (videos + autor). */
  source?: 'scrapecreators' | 'apify';
  recentVideos?: ScrapedVideoItem[];
  /** Publicaciones recientes que ya vinieron con el perfil (Instagram). */
  recentPosts?: RecentPost[];
}

/**
 * Datos de perfil que Apify devuelve junto a los videos (solo lo que vino de verdad).
 */
interface ScrapedProfileMeta {
  fullName?: string;
  bio?: string;
  followersCount?: number;
  followingCount?: number;
  likesCount?: number;
  postsCount?: number;
  avatarUrl?: string;
  linkUrl?: string;
  isVerified?: boolean;
}

export interface CompetitorAnalysisResult {
  handle: string;
  platform: 'tiktok' | 'instagram';
  /** Seguidores reales formateados, o "Sin dato" si la fuente no los informó. */
  totalFollowers: string;
  /** Promedio real de vistas de los videos obtenidos, o "Sin dato". */
  estimatedAvgViews: string;
  topViralVideos: ScrapedVideoItem[];
  detectedStrengths: string[];
  winningHookFormulas: string[];
  noviceRecommendations: string[];
  /**
   * live_apify: datos reales obtenidos en vivo.
   * unavailable: no se pudieron obtener datos (sin token o la fuente falló); los consejos son genéricos.
   */
  dataSource: 'live_apify' | 'unavailable';
  profileMeta?: ScrapedProfileMeta;
}

export const NO_DATA_LABEL = 'Sin dato';

function toNumber(value: unknown): number | undefined {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
}

function formatCount(n?: number): string {
  if (n === undefined) return NO_DATA_LABEL;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

/**
 * Normaliza un handle o URL
 */
function cleanHandle(
  input: string,
  forcedPlatform?: 'tiktok' | 'instagram'
): { handle: string; platform: 'tiktok' | 'instagram' } {
  let clean = input.trim();
  const isIg = clean.includes('instagram.com') || clean.startsWith('ig:');
  clean = clean.replace(/^ig:/i, '');
  clean = clean.replace(/https?:\/\/(www\.)?(tiktok\.com\/@?|instagram\.com\/)/i, '');
  clean = clean.replace(/^[#@]/, '').split(/[/?#]/)[0];
  return {
    handle: clean || 'competidor',
    platform: forcedPlatform || (isIg ? 'instagram' : 'tiktok')
  };
}

function extractProfileMeta(item: any, platform: 'tiktok' | 'instagram'): ScrapedProfileMeta | undefined {
  if (!item || typeof item !== 'object') return undefined;
  if (platform === 'tiktok') {
    const a = item.authorMeta;
    if (!a) return undefined;
    return {
      fullName: a.nickName || a.name || undefined,
      bio: a.signature || undefined,
      followersCount: toNumber(a.fans),
      followingCount: toNumber(a.following),
      likesCount: toNumber(a.heart),
      postsCount: toNumber(a.video),
      avatarUrl: a.avatar || undefined,
      linkUrl: a.bioLink?.link || undefined,
      isVerified: typeof a.verified === 'boolean' ? a.verified : undefined
    };
  }
  return {
    fullName: item.ownerFullName || undefined
  };
}

const GENERIC_NOVICE_RECOMMENDATIONS = [
  'No copies su identidad gráfica: modelá la velocidad a la que cambia de toma.',
  'Empezá tu video en la mitad de la acción (in media res).',
  'Cerrá pidiendo una palabra clave en comentarios para generar leads automáticos.'
];

/**
 * Analiza un perfil usando Apify. Si no hay token o la llamada falla, devuelve
 * dataSource 'unavailable' sin videos ni métricas: nunca inventa números.
 */
export async function scrapeCompetitorProfile(
  handleOrUrl: string,
  forcedPlatform?: 'tiktok' | 'instagram'
): Promise<CompetitorAnalysisResult> {
  const { handle, platform } = cleanHandle(handleOrUrl, forcedPlatform);
  const apifyToken = process.env.APIFY_API_TOKEN;

  if (apifyToken) {
    try {
      const actorId = platform === 'tiktok'
        ? 'clockworks~free-tiktok-scraper'
        : 'apify~instagram-reel-scraper';

      const response = await fetch(`https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?timeout=15`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apifyToken}`
        },
        body: JSON.stringify(
          platform === 'tiktok'
            ? { profiles: [handle], resultsPerPage: 5 }
            : { username: [handle], resultsLimit: 5 }
        )
      });

      if (response.ok) {
        const items = await response.json();
        if (Array.isArray(items) && items.length > 0) {
          const topVideos: ScrapedVideoItem[] = items
            .slice(0, 4)
            .map((it: any, idx: number): ScrapedVideoItem | null => {
              const id = it.id ? String(it.id) : '';
              const shortCode = it.shortCode ? String(it.shortCode) : '';
              const embedUrl = platform === 'tiktok'
                ? (id ? `https://www.tiktok.com/embed/v2/${id}` : '')
                : (shortCode ? `https://www.instagram.com/p/${shortCode}/embed/captioned/` : '');
              if (!embedUrl) return null;

              const views = toNumber(it.playCount ?? it.videoPlayCount ?? it.videoViewCount ?? it.views);
              const likes = toNumber(it.diggCount ?? it.likesCount ?? it.likes);
              const shares = toNumber(it.shareCount);
              const followers = toNumber(it.authorMeta?.fans);

              return {
                id: id || shortCode || `apify-${idx}`,
                platform,
                author: handle,
                authorFollowers: followers !== undefined ? formatCount(followers) : undefined,
                title: it.text || it.caption || '',
                views: views ?? 0,
                viewsFormatted: formatCount(views),
                likes: likes ?? 0,
                likesFormatted: formatCount(likes),
                shares: shares ?? 0,
                coverUrl: it.videoMeta?.coverUrl || it.covers?.origin || it.displayUrl || '',
                embedUrl,
                hookExtracted: (it.text || it.caption || '').slice(0, 60),
                whyItWon: '',
                isBreakout: views !== undefined && followers !== undefined && followers > 0 && views / followers >= 3
              };
            })
            .filter((v): v is ScrapedVideoItem => v !== null);

          const profileMeta = extractProfileMeta(items[0], platform);
          const viewsKnown = topVideos.filter((v) => v.viewsFormatted !== NO_DATA_LABEL);
          const avgViews = viewsKnown.length > 0
            ? Math.round(viewsKnown.reduce((a, b) => a + b.views, 0) / viewsKnown.length)
            : undefined;

          return {
            handle,
            platform,
            totalFollowers: formatCount(profileMeta?.followersCount),
            estimatedAvgViews: formatCount(avgViews),
            topViralVideos: topVideos,
            detectedStrengths: [],
            winningHookFormulas: [],
            noviceRecommendations: GENERIC_NOVICE_RECOMMENDATIONS,
            dataSource: 'live_apify',
            profileMeta
          };
        }
      } else {
        console.warn(`Apify respondió ${response.status} para @${handle}`);
      }
    } catch (err) {
      console.warn('Fallo la llamada en vivo a Apify:', err);
    }
  }

  return {
    handle,
    platform,
    totalFollowers: NO_DATA_LABEL,
    estimatedAvgViews: NO_DATA_LABEL,
    topViralVideos: [],
    detectedStrengths: [],
    winningHookFormulas: [],
    noviceRecommendations: GENERIC_NOVICE_RECOMMENDATIONS,
    dataSource: 'unavailable'
  };
}

const PROFILE_CACHE = new Map<string, { expiresAt: number; data: RealSocialProfile }>();
const PROFILE_CACHE_TTL_MS = 30 * 60 * 1000;

/**
 * Perfil completo vía ScrapeCreators (la misma clave que la búsqueda de videos).
 * Docs: https://docs.scrapecreators.com/v1/tiktok/profile y /v1/instagram/profile
 */
async function fetchScrapeCreatorsProfile(
  handle: string,
  platform: 'instagram' | 'tiktok'
): Promise<RealSocialProfile | null> {
  const apiKey = process.env.SCRAPECREATORS_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://api.scrapecreators.com/v1/${platform}/profile?handle=${encodeURIComponent(handle)}`,
      { headers: { 'x-api-key': apiKey }, cache: 'no-store', signal: AbortSignal.timeout(10_000) }
    );
    if (!res.ok) {
      console.warn(`ScrapeCreators ${platform} profile respondió ${res.status} para @${handle}`);
      return null;
    }
    const json = await res.json();

    if (platform === 'tiktok') {
      const user = json?.user;
      const stats = json?.stats;
      if (!user) return null;
      const link: string | undefined = user.bioLink?.link || undefined;
      return {
        platform,
        username: user.uniqueId || handle,
        fullName: user.nickname || undefined,
        bio: user.signature || undefined,
        followersCount: toNumber(stats?.followerCount),
        followingCount: toNumber(stats?.followingCount),
        likesCount: toNumber(stats?.heartCount ?? stats?.heart),
        postsCount: toNumber(stats?.videoCount),
        isVerified: typeof user.verified === 'boolean' ? user.verified : undefined,
        avatarUrl: user.avatarLarger || user.avatarMedium || undefined,
        hasLinkInBio: Boolean(link),
        linkUrl: link,
        isLiveVerified: true,
        source: 'scrapecreators'
      };
    }

    const user = json?.data?.user;
    if (!user) return null;
    const link: string | undefined = user.external_url || user.bio_links?.[0]?.url || undefined;
    const edges: any[] = Array.isArray(user.edge_owner_to_timeline_media?.edges)
      ? user.edge_owner_to_timeline_media.edges
      : [];
    const nodes = edges.map((e) => e?.node).filter(Boolean);
    const timestamps = nodes
      .map((n) => toNumber(n.taken_at_timestamp))
      .filter((t): t is number => t !== undefined);
    const lastPostDaysAgo = timestamps.length > 0
      ? Math.max(0, Math.floor((Date.now() / 1000 - Math.max(...timestamps)) / 86_400))
      : undefined;
    const reelsRatioPercentage = nodes.length > 0
      ? Math.round((nodes.filter((n) => n.product_type === 'clips').length / nodes.length) * 100)
      : undefined;

    return {
      platform,
      username: user.username || handle,
      fullName: user.full_name || undefined,
      bio: user.biography || undefined,
      followersCount: toNumber(user.edge_followed_by?.count),
      followingCount: toNumber(user.edge_follow?.count),
      postsCount: toNumber(user.edge_owner_to_timeline_media?.count),
      isVerified: typeof user.is_verified === 'boolean' ? user.is_verified : undefined,
      avatarUrl: user.profile_pic_url_hd || user.profile_pic_url || undefined,
      hasLinkInBio: Boolean(link),
      linkUrl: link,
      category: user.category_name || user.business_category_name || undefined,
      lastPostDaysAgo,
      reelsRatioPercentage,
      recentPosts: nodes.map((n): RecentPost => ({
        id: String(n.shortcode || n.id || ''),
        caption: n.edge_media_to_caption?.edges?.[0]?.node?.text || '',
        url: n.shortcode ? `https://www.instagram.com/p/${n.shortcode}/` : undefined,
        isVideo: Boolean(n.is_video),
        views: toNumber(n.video_view_count),
        likes: toNumber(n.edge_liked_by?.count ?? n.edge_media_preview_like?.count),
        comments: toNumber(n.edge_media_to_comment?.count),
        publishedAt: toNumber(n.taken_at_timestamp)
      })),
      isLiveVerified: true,
      source: 'scrapecreators'
    };
  } catch (err) {
    console.warn(`ScrapeCreators ${platform} profile falló para @${handle}:`, err);
    return null;
  }
}

async function fetchRealProfile(
  username: string,
  platform: 'instagram' | 'tiktok'
): Promise<RealSocialProfile | null> {
  const clean = cleanHandle(username, platform).handle;
  if (!clean || clean === 'competidor') return null;

  const cacheKey = `${platform}:${clean.toLowerCase()}`;
  const cached = PROFILE_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  // 1. ScrapeCreators: perfil completo con una sola llamada.
  const sc = await fetchScrapeCreatorsProfile(clean, platform);
  if (sc) {
    PROFILE_CACHE.set(cacheKey, { expiresAt: Date.now() + PROFILE_CACHE_TTL_MS, data: sc });
    return sc;
  }

  // 2. Apify: videos recientes y, en TikTok, datos del autor.
  const analysis = await scrapeCompetitorProfile(clean, platform);
  if (analysis.dataSource !== 'live_apify') {
    // Sin fuente en vivo: solo sabemos el usuario. El resto queda "sin dato".
    return { platform, username: clean, isLiveVerified: false };
  }

  const meta = analysis.profileMeta;
  return {
    platform,
    username: clean,
    fullName: meta?.fullName,
    bio: meta?.bio,
    followersCount: meta?.followersCount,
    followingCount: meta?.followingCount,
    postsCount: meta?.postsCount,
    likesCount: meta?.likesCount,
    isVerified: meta?.isVerified,
    avatarUrl: meta?.avatarUrl,
    hasLinkInBio: meta?.linkUrl ? true : undefined,
    linkUrl: meta?.linkUrl,
    isLiveVerified: true,
    source: 'apify',
    recentVideos: analysis.topViralVideos
  };
}

/**
 * Consulta un perfil real de Instagram. Solo devuelve datos obtenidos en vivo.
 */
export function fetchRealInstagramProfile(username: string): Promise<RealSocialProfile | null> {
  return fetchRealProfile(username, 'instagram');
}

/**
 * Consulta un perfil real de TikTok. Solo devuelve datos obtenidos en vivo.
 */
export function fetchRealTikTokProfile(username: string): Promise<RealSocialProfile | null> {
  return fetchRealProfile(username, 'tiktok');
}

/**
 * Últimas publicaciones de una cuenta ya consultada. Instagram las trae con el perfil;
 * TikTok necesita una llamada más (1 crédito).
 * Docs: https://docs.scrapecreators.com/v3/tiktok/profile/videos
 */
export async function fetchRecentPosts(profile: RealSocialProfile): Promise<RecentPost[]> {
  if (profile.recentPosts) return profile.recentPosts;
  if (profile.recentVideos) {
    return profile.recentVideos.map((v) => ({
      id: v.id,
      caption: v.title,
      isVideo: true,
      views: v.viewsFormatted === NO_DATA_LABEL ? undefined : v.views,
      likes: v.likesFormatted === NO_DATA_LABEL ? undefined : v.likes
    }));
  }

  const apiKey = process.env.SCRAPECREATORS_API_KEY;
  if (!apiKey || profile.platform !== 'tiktok') return [];
  try {
    const res = await fetch(
      `https://api.scrapecreators.com/v3/tiktok/profile/videos?handle=${encodeURIComponent(profile.username)}&sort_by=latest&include_pinned=false&trim=true`,
      { headers: { 'x-api-key': apiKey }, cache: 'no-store', signal: AbortSignal.timeout(10_000) }
    );
    if (!res.ok) {
      console.warn(`ScrapeCreators TikTok videos respondió ${res.status} para @${profile.username}`);
      return [];
    }
    const json = await res.json();
    const list: any[] = Array.isArray(json?.aweme_list) ? json.aweme_list : [];
    const posts = list
      .filter((v) => v?.aweme_id)
      .map((v): RecentPost => ({
        id: String(v.aweme_id),
        caption: v.desc || '',
        url: `https://www.tiktok.com/@${profile.username}/video/${v.aweme_id}`,
        isVideo: true,
        views: toNumber(v.statistics?.play_count),
        likes: toNumber(v.statistics?.digg_count),
        comments: toNumber(v.statistics?.comment_count),
        publishedAt: toNumber(v.create_time)
      }));
    // El perfil está en caché: guardarlas acá evita gastar otro crédito.
    profile.recentPosts = posts;
    return posts;
  } catch (err) {
    console.warn(`ScrapeCreators TikTok videos falló para @${profile.username}:`, err);
    return [];
  }
}
