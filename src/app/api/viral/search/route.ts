import { NextRequest, NextResponse } from 'next/server';
import { searchLiveVideosByPillar, LiveViralSearchResponse } from '@/lib/liveViralSearch';
import { identifyProductFromImage, adaptPillarsToProfile, AiUnavailableError } from '@/lib/gemini';
import { fetchRealInstagramProfile, fetchRealTikTokProfile, RealSocialProfile } from '@/lib/socialScraper';

export const maxDuration = 60;

/**
 * Busca videos de referencia para las 4 bases (Educación, Entretenimiento,
 * Narración y Ventas) a partir del nombre de un producto o servicio, o de una foto.
 * Si llega la cuenta del cliente, ordena los videos según su tamaño y adapta
 * un gancho y una idea por base a su perfil real.
 *
 * Body: {
 *   query?: string;
 *   imageBase64?: string;            // data URL
 *   clientHandle?: string;           // @usuario o URL de su cuenta
 *   clientPlatform?: 'instagram' | 'tiktok';
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    let query = typeof body?.query === 'string' ? body.query.trim() : '';
    const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64 : '';
    const clientHandle = typeof body?.clientHandle === 'string' ? body.clientHandle.trim() : '';
    const clientPlatform: 'instagram' | 'tiktok' =
      body?.clientPlatform === 'tiktok' || /tiktok\.com/i.test(clientHandle) ? 'tiktok' : 'instagram';

    // La foto y el perfil son independientes: se consultan en paralelo.
    const [identified, profile] = await Promise.all([
      imageBase64 ? identifyProductFromImage(imageBase64) : Promise.resolve(null),
      clientHandle
        ? (clientPlatform === 'tiktok' ? fetchRealTikTokProfile(clientHandle) : fetchRealInstagramProfile(clientHandle))
        : Promise.resolve(null as RealSocialProfile | null)
    ]);

    const identifiedFromPhoto = identified
      ? { productName: identified.productName, niche: identified.niche }
      : undefined;
    // Si además escribió algo, el texto del usuario manda.
    if (!query && identified) query = identified.searchTerm;

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Ingresá el nombre de un producto o servicio (mínimo 2 caracteres) o subí una foto.' },
        { status: 400 }
      );
    }

    const liveProfile = profile?.isLiveVerified ? profile : null;
    const result: LiveViralSearchResponse = await searchLiveVideosByPillar(query, {
      clientFollowers: liveProfile?.followersCount
    });

    const response: LiveViralSearchResponse = { ...result, identifiedFromPhoto };

    if (profile) {
      response.clientProfile = {
        handle: profile.username,
        platform: profile.platform,
        isLiveVerified: Boolean(profile.isLiveVerified),
        followersCount: profile.followersCount,
        category: profile.category
      };
    }

    if (liveProfile && result.videos.length > 0) {
      try {
        response.pillarAdaptations = await adaptPillarsToProfile({
          productQuery: query,
          profile: liveProfile,
          videos: result.videos
        });
      } catch (err) {
        response.adaptationError = err instanceof Error ? err.message : 'No pudimos adaptar las ideas a tu cuenta.';
      }
    }

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    console.error('Error en /api/viral/search:', error);
    const message = error instanceof Error ? error.message : 'Error al buscar videos tendencia en vivo.';
    const status = error instanceof AiUnavailableError ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
