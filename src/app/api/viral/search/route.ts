import { NextRequest, NextResponse } from 'next/server';
import { searchLiveTrendingVideosForProduct } from '@/lib/liveViralSearch';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body?.query === 'string' ? body.query.trim() : '';

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Ingresá el nombre de un producto o servicio (mínimo 2 caracteres).' },
        { status: 400 }
      );
    }

    const result = await searchLiveTrendingVideosForProduct(query);
    return NextResponse.json(result, { status: 200 });
  } catch (error: unknown) {
    console.error('Error en /api/viral/search:', error);
    const message = error instanceof Error ? error.message : 'Error al buscar videos tendencia en vivo.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
