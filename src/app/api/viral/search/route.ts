import { NextRequest, NextResponse } from 'next/server';
import { searchLiveVideosByPillar } from '@/lib/liveViralSearch';
import { identifyProductFromImage, AiUnavailableError } from '@/lib/gemini';

export const maxDuration = 60;

/**
 * Busca videos de referencia para las 4 bases (Educación, Entretenimiento,
 * Narración y Ventas) a partir del nombre de un producto o servicio, o de una foto.
 *
 * Body: { query?: string; imageBase64?: string (data URL) }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    let query = typeof body?.query === 'string' ? body.query.trim() : '';
    const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64 : '';

    let identifiedFromPhoto: { productName: string; niche?: string } | undefined;
    if (imageBase64) {
      const identified = await identifyProductFromImage(imageBase64);
      identifiedFromPhoto = { productName: identified.productName, niche: identified.niche };
      // Si además escribió algo, el texto del usuario manda.
      if (!query) query = identified.searchTerm;
    }

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Ingresá el nombre de un producto o servicio (mínimo 2 caracteres) o subí una foto.' },
        { status: 400 }
      );
    }

    const result = await searchLiveVideosByPillar(query);
    return NextResponse.json({ ...result, identifiedFromPhoto }, { status: 200 });
  } catch (error: unknown) {
    console.error('Error en /api/viral/search:', error);
    const message = error instanceof Error ? error.message : 'Error al buscar videos tendencia en vivo.';
    const status = error instanceof AiUnavailableError ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
