export const SITE = {
  name: 'lilidaya',
  tagline: 'A beautiful place for your memories.',
  // TODO: replace with your real support inbox before deploying.
  supportEmail: 'support@lilidaya.app',
  effectiveDate: 'December 12, 2026',
};

export function envAdminEmails(): string[] {
  const raw = (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) || '';
  return raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isEnvAdmin(email?: string | null): boolean {
  return !!email && envAdminEmails().includes(email.toLowerCase());
}
