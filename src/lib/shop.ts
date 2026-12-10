// Pure helpers for the online shop simulation (lesson 29), also used by node --test.
// All money is in whole cents. No floats.
import { normaliseName } from './practice.ts';
import { samePhone } from './declaration.ts';

export interface Product {
  id: string;
  name: string;
  litersTenths: number; // 17 = 1,7 L
  priceCents: number;
  autoOff: boolean;
  rating: string; // «4,4»
  reviews: number;
}

// Fictional brands. Only the first one meets every point of the shopping list.
export const PRODUCTS: Product[] = [
  { id: 'zefyros', name: 'Ζέφυρος ΒΡ-18', litersTenths: 18, priceCents: 2990, autoOff: true, rating: '4,4', reviews: 212 },
  { id: 'meltemi', name: 'Μελτέμι ΜΛ-15', litersTenths: 15, priceCents: 2490, autoOff: true, rating: '4,6', reviews: 340 },
  { id: 'vorras', name: 'Βορράς ΒΡ-20', litersTenths: 20, priceCents: 3690, autoOff: true, rating: '4,5', reviews: 128 },
  { id: 'livadi', name: 'Λιβάδι ΛΒ-17', litersTenths: 17, priceCents: 2250, autoOff: false, rating: '4,2', reviews: 87 },
  { id: 'notos', name: 'Νότος ΝΤ-22', litersTenths: 22, priceCents: 3990, autoOff: true, rating: '4,7', reviews: 56 },
];

// The shopping list.
export const LIST = {
  minLitersTenths: 17,
  maxPriceCentsExclusive: 3500,
  couponCode: 'ΧΕΙΜΩΝΑΣ10',
  couponPercent: 10,
  warrantyCents: 990,
  expressCents: 690,
  card: { number: '4242424242424242', expiry: '12/29', cvv: '123', holder: 'ELENI DOKIMAKI' },
  address: { name: 'Ελένη Δοκιμάκη', street: 'Οδός Ανθέων 12', postcode: '11111', city: 'Αθήνα', phone: '6900000118' },
};

export function formatEuro(cents: number): string {
  const euros = Math.floor(Math.abs(cents) / 100);
  const rest = String(Math.abs(cents) % 100).padStart(2, '0');
  const grouped = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cents < 0 ? '-' : ''}${grouped},${rest} €`;
}

export function formatLiters(tenths: number): string {
  return `${Math.floor(tenths / 10)},${tenths % 10} λίτρα`;
}

// What the product gets wrong against the list (empty = it fits).
export function failedRequirements(product: Product): string[] {
  const problems: string[] = [];
  if (product.litersTenths < LIST.minLitersTenths) {
    problems.push(`Χωρητικότητα ${formatLiters(product.litersTenths)}. Η λίστα θέλει τουλάχιστον ${formatLiters(LIST.minLitersTenths)}.`);
  }
  if (product.priceCents >= LIST.maxPriceCentsExclusive) {
    problems.push(`Τιμή ${formatEuro(product.priceCents)}. Η λίστα θέλει κάτω από ${formatEuro(LIST.maxPriceCentsExclusive)}.`);
  }
  if (!product.autoOff) problems.push('Δεν έχει αυτόματο σβήσιμο. Η λίστα το θέλει.');
  return problems;
}

const LATIN_TO_GREEK: Record<string, string> = {
  A: 'Α', B: 'Β', E: 'Ε', H: 'Η', I: 'Ι', K: 'Κ', M: 'Μ', N: 'Ν', O: 'Ο', P: 'Ρ', T: 'Τ', X: 'Χ', Y: 'Υ', Z: 'Ζ', S: 'Σ', W: 'Ω',
};

// Case, accent, spacing and Latin/Greek look-alike tolerant form of a coupon code
// (typing «XEIMΩNAΣ10» with a Latin X is the most common slip).
export function foldCoupon(value: string): string {
  return normaliseName(value)
    .replace(/\s/g, '')
    .replace(/[A-Z]/g, (ch) => LATIN_TO_GREEK[ch] ?? ch)
    .replace(/Ω/g, 'Ο');
}

// Percent off for a code, or 0 when the code is unknown.
export function couponPercent(code: string): number {
  return code.trim() !== '' && foldCoupon(code) === foldCoupon(LIST.couponCode) ? LIST.couponPercent : 0;
}

export interface CartInput {
  unitCents: number;
  quantity: number;
  percentOff: number;
  warranty: boolean;
  express: boolean;
}
export interface Totals {
  subtotal: number;
  discount: number;
  warranty: number;
  shipping: number;
  total: number;
}

export function computeTotals(cart: CartInput): Totals {
  const subtotal = cart.unitCents * cart.quantity;
  const discount = Math.floor((subtotal * cart.percentOff + 50) / 100); // rounded to the nearest cent
  const warranty = cart.warranty ? LIST.warrantyCents * cart.quantity : 0;
  const shipping = cart.express ? LIST.expressCents : 0;
  return { subtotal, discount, warranty, shipping, total: subtotal - discount + warranty + shipping };
}

// The amount the list asks for: the right kettle, the coupon, no extras, standard delivery.
export function targetCents(): number {
  const kettle = PRODUCTS[0];
  return computeTotals({ unitCents: kettle.priceCents, quantity: 1, percentOff: LIST.couponPercent, warranty: false, express: false }).total;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

// «4242 4242 4242 4242», groups of four, at most 16 digits.
export function formatCardNumber(value: string): string {
  return (digitsOnly(value).slice(0, 16).match(/.{1,4}/g) ?? []).join(' ');
}

export function luhnValid(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

// «12/29», «12 / 2029» and «1229» all give { month: 12, year: 29 }.
export function parseExpiry(value: string): { month: number; year: number } | null {
  const digits = digitsOnly(value);
  if (digits.length !== 4 && digits.length !== 6) return null;
  const month = Number(digits.slice(0, 2));
  const year = Number(digits.slice(2)) % 100;
  return month >= 1 && month <= 12 ? { month, year } : null;
}

// «12/2» while typing becomes «12/2»; a slash is added after the month.
export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function sameExpiry(entered: string, expected: string): boolean {
  const a = parseExpiry(entered);
  const b = parseExpiry(expected);
  return a !== null && b !== null && a.month === b.month && a.year === b.year;
}

// Same words in any order, ignoring case, accents and extra spaces.
export function sameName(a: string, b: string): boolean {
  const words = (v: string) => normaliseName(v).split(' ').filter(Boolean).sort().join(' ');
  return words(a) !== '' && words(a) === words(b);
}

// «Οδός Ανθέων 12», «ανθεων 12», «ΟΔ. ΑΝΘΕΩΝ, 12» all give «ΑΝΘΕΩΝ 12».
export function normaliseStreet(value: string): string {
  return normaliseName(value)
    .replace(/[.,;]/g, ' ')
    .replace(/^(ΟΔΟΣ|ΟΔ)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface AddressInput { name: string; street: string; postcode: string; city: string; phone: string }
export type AddressField = keyof AddressInput;

// Which fields differ from the address on the list (empty = all match).
export function addressMismatches(entered: AddressInput, expected: AddressInput = LIST.address): AddressField[] {
  const bad: AddressField[] = [];
  if (!sameName(entered.name, expected.name)) bad.push('name');
  if (normaliseStreet(entered.street) !== normaliseStreet(expected.street)) bad.push('street');
  if (digitsOnly(entered.postcode) !== digitsOnly(expected.postcode)) bad.push('postcode');
  if (normaliseName(entered.city) !== normaliseName(expected.city)) bad.push('city');
  if (!samePhone(entered.phone, expected.phone)) bad.push('phone');
  return bad;
}
