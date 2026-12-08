/** A display name guessed from an email address, so sign-up need not ask for one. Editable in Settings. */
export function nameFromEmail(email: string): string {
  const local = email.trim().split('@')[0].split('+')[0];
  const words = local.split(/[^\p{L}]+/u).filter(Boolean);
  return words.map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase()).join(' ') || 'Student';
}
