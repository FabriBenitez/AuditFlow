import { NextRequest, NextResponse } from 'next/server';
import { INVITE_COOKIE, isInviteRequired, isValidInviteCode } from '@/lib/invite';
import { checkAndCountUsage } from '@/lib/usageLimits';

/** Rutas que gastan créditos de Gemini, ScrapeCreators o Apify. */
const METERED_PREFIXES = ['/api/viral', '/api/studio', '/api/audit', '/api/video'];

function clientIp(req: NextRequest): string {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.ip || 'unknown';
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const inviteCode = req.cookies.get(INVITE_COOKIE)?.value;
  const hasValidInvite = !isInviteRequired() || isValidInviteCode(inviteCode);

  // 1. Código de invitación
  if (!hasValidInvite) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Necesitás un código de invitación para usar la beta.' },
        { status: 401 }
      );
    }
    const url = req.nextUrl.clone();
    url.pathname = '/invitacion';
    url.search = '';
    return NextResponse.redirect(url);
  }

  // 2. Tope de uso diario en las rutas que gastan créditos
  if (req.method === 'POST' && METERED_PREFIXES.some((p) => pathname.startsWith(p))) {
    const userKey = inviteCode ? `code:${inviteCode.toUpperCase()}` : `ip:${clientIp(req)}`;
    const usage = await checkAndCountUsage(userKey);
    if (!usage.allowed) {
      return NextResponse.json({ error: usage.message }, { status: 429 });
    }
  }

  return NextResponse.next();
}

export const config = {
  // Todo menos la pantalla de invitación, su API, los archivos estáticos y los internos de Next.
  matcher: ['/((?!invitacion|api/invite|_next/|favicon.ico|mascot/|videos/).*)']
};
