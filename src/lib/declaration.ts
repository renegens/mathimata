// Pure helpers for the declaration simulation (lesson 28), also used by node --test.
import { includesText } from './practice.ts';

export type LoginResult = 'ok' | 'caps' | 'wrong';

function swapCase(value: string): string {
  return [...value].map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase())).join('');
}

// 'caps' means the password is right except for upper/lower case (caps lock on).
// The user name ignores case and surrounding spaces; the password must match exactly.
export function checkCredentials(
  user: string, password: string, expected: { user: string; password: string },
): LoginResult {
  if (user.trim().toLowerCase() !== expected.user.toLowerCase()) return 'wrong';
  if (password === expected.password) return 'ok';
  if (password !== '' && password === swapCase(expected.password)) return 'caps';
  return 'wrong';
}

// Digits only, without a leading +30 or 0030.
export function normalisePhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('0030')) return digits.slice(4);
  if (digits.startsWith('30') && digits.length === 12) return digits.slice(2);
  return digits;
}

export function samePhone(a: string, b: string): boolean {
  const first = normalisePhone(a);
  return first !== '' && first === normalisePhone(b);
}

// «••• ••15»: only the last two digits are shown.
export function maskPhone(value: string): string {
  return `••• ••${normalisePhone(value).slice(-2)}`;
}

// Case, accent and whitespace insensitive: does the text contain the required sentence?
export function containsSentence(text: string, sentence: string): boolean {
  return includesText(text, sentence);
}

// «K7M2-9PQ4-XH3T-6WRD». No I, O, 0 or 1, so the code is easy to read out.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function verificationCode(random: () => number = Math.random, groups = 4): string {
  const parts: string[] = [];
  for (let g = 0; g < groups; g++) {
    let part = '';
    for (let i = 0; i < 4; i++) part += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
    parts.push(part);
  }
  return parts.join('-');
}
