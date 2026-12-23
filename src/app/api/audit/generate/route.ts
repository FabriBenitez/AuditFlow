import { NextRequest, NextResponse } from 'next/server';
import { AiUnavailableError } from '@/lib/gemini';
import { ProfileUnavailableError, runStrategyAudit } from '@/lib/strategyAudit';

export const maxDuration = 60;

const text = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

/** Acepta una lista o un texto separado por comas o renglones. */
function items(value: unknown, max: number): string[] {
  const raw = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,;\n]/) : [];
  return Array.from(new Set(raw.map((v) => text(v, 120)).filter(Boolean))).slice(0, max);
}

const isoCode = (value: unknown): string => (/^[a-z]{2}$/i.test(text(value, 10)) ? text(value, 10) : '');

/** Auditoría estratégica de un perfil. El cuerpo es un StrategyAuditInput. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) ?? {};
    const input = {
      igUsername: text(body.igUsername, 200),
      ttUsername: text(body.ttUsername, 200),
      description: text(body.description, 3000),
      niche: text(body.niche, 200),
      region: isoCode(body.region).toUpperCase(),
      language: isoCode(body.language).toLowerCase(),
      competitors: items(body.competitors, 5),
      exclusions: items(body.exclusions, 20)
    };

    if (!input.igUsername && !input.ttUsername && !input.description) {
      return NextResponse.json(
        { error: 'Ingresá tu usuario de Instagram o TikTok, o contanos de tu negocio.' },
        { status: 400 }
      );
    }

    return NextResponse.json(await runStrategyAudit(input), { status: 200 });
  } catch (error: unknown) {
    console.error('Error en /api/audit/generate:', error);
    if (error instanceof ProfileUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    if (error instanceof AiUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json({ error: 'No pudimos completar la auditoría. Probá de nuevo.' }, { status: 500 });
  }
}
