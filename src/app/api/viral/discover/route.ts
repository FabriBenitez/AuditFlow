import { NextRequest, NextResponse } from 'next/server';
import { discoverViralBenchmarks } from '@/lib/viralDiscoveryEngine';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productName, nicheOrText, competitorProfile } = body;

    if (!productName || typeof productName !== 'string') {
      return NextResponse.json(
        { error: 'Debes proporcionar el nombre de tu producto o servicio.' },
        { status: 400 }
      );
    }

    const discovery = await discoverViralBenchmarks({
      productName: productName.trim(),
      nicheOrText: typeof nicheOrText === 'string' ? nicheOrText.trim() : undefined,
      competitorProfile: typeof competitorProfile === 'string' ? competitorProfile.trim() : undefined
    });

    return NextResponse.json(discovery, { status: 200 });
  } catch (error: unknown) {
    console.error('Error en /api/viral/discover:', error);
    const message = error instanceof Error ? error.message : 'Error al procesar el descubrimiento viral.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
