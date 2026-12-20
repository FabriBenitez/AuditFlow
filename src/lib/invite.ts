/**
 * Acceso a la beta con código de invitación.
 * INVITE_CODES: códigos separados por coma (por ejemplo "PEGALA-ANA,PEGALA-LUIS").
 * Si está vacía, la app queda abierta (útil en desarrollo).
 */
export const INVITE_COOKIE = 'af_invite';

export function getInviteCodes(): string[] {
  return (process.env.INVITE_CODES || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
}

export function isInviteRequired(): boolean {
  return getInviteCodes().length > 0;
}

export function isValidInviteCode(code: string | undefined | null): boolean {
  if (!code) return false;
  const normalized = code.trim().toUpperCase();
  return getInviteCodes().some((c) => c.toUpperCase() === normalized);
}
