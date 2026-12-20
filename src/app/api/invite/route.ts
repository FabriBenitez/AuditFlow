import { NextRequest, NextResponse } from 'next/server';
import { INVITE_COOKIE, isValidInviteCode } from '@/lib/invite';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const code = typeof body?.code === 'string' ? body.code.trim() : '';

  if (!isValidInviteCode(code)) {
    return NextResponse.json({ error: 'Ese código no es válido.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(INVITE_COOKIE, code.toUpperCase(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 90
  });
  return res;
}
