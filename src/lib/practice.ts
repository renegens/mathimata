// Pure helpers for the practice simulations (also used by node --test).

export function parseCents(value: string): number | null {
  const withoutCurrency = value.trim().replace(/^€|€$/, '').trim();
  const parts = /^0*(\d{1,3}(?:\.\d{3})*|\d+)[,.](\d{2})$/.exec(withoutCurrency);
  if (!parts) return null;
  return Number(parts[1].replace(/\./g, '')) * 100 + Number(parts[2]);
}

export function normaliseIban(value: string): string {
  return value.replace(/\s/g, '').toUpperCase();
}

// Message about the length of an entered IBAN, or '' when it has the expected length.
export function ibanLengthMessage(iban: string, expected = 27): string {
  const diff = expected - iban.length;
  if (diff === 0) return '';
  const n = Math.abs(diff);
  const one = n === 1;
  const chars = one ? '1 χαρακτήρας' : `${n} χαρακτήρες`;
  const verb = diff > 0 ? (one ? 'Λείπει' : 'Λείπουν') : (one ? 'Περισσεύει' : 'Περισσεύουν');
  return `${verb} ${chars}. Το IBAN έχει ${expected} χαρακτήρες.`;
}

// Trim, collapse spaces, drop accents, uppercase.
export function normaliseName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ς/g, 'σ')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function includesText(haystack: string, needle: string): boolean {
  return normaliseName(haystack).includes(normaliseName(needle));
}

// «GR00 •••• 4567»
export function maskIban(iban: string): string {
  return `${iban.slice(0, 4)} •••• ${iban.slice(-4)}`;
}

export function randomCode(random: () => number = Math.random): string {
  return String(100000 + Math.floor(random() * 900000));
}
