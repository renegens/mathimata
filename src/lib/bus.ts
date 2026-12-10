// Pure helpers for the bus ticket simulation (lesson 33), also used by node --test.
// All money is in whole cents. No floats. The company, the times and the prices are fictional.
import { samePhone } from './declaration.ts';
import { foldIcsLine } from './doctor.ts';
import { sameName } from './shop.ts';

export { formatEuro, formatCardNumber, luhnValid, parseExpiry, formatExpiry, sameExpiry, sameName, digitsOnly } from './shop.ts';

// ---------------------------------------------------------------------------
// Cities, categories and fares
// ---------------------------------------------------------------------------

export const CITIES = ['Αθήνα', 'Βόλος', 'Θεσσαλονίκη', 'Λάρισα', 'Τρίκαλα'] as const;
export type City = (typeof CITIES)[number];

export type Category = 'adult' | 'senior' | 'student' | 'child';
export const CATEGORIES: Category[] = ['adult', 'senior', 'student', 'child'];
export const CATEGORY_LABEL: Record<Category, string> = { adult: 'Ενήλικας', senior: '65+', student: 'Φοιτητής', child: 'Παιδί' };
export const CATEGORY_PERCENT_OFF: Record<Category, number> = { adult: 0, senior: 25, student: 20, child: 50 };

// Fare of a category: the adult fare minus the percentage, rounded to the nearest cent (half up).
// The adult fares below are multiples of 20 cents, so every reduction here is exact anyway.
export function fareCents(adultCents: number, category: Category): number {
  return Math.floor((adultCents * (100 - CATEGORY_PERCENT_OFF[category]) + 50) / 100);
}

interface RouteInfo { minutes: number; adultCents: number; via: string }
const ROUTES: Record<string, RouteInfo> = {
  'Αθήνα|Βόλος': { minutes: 200, adultCents: 3000, via: 'Λαμία' },
  'Αθήνα|Θεσσαλονίκη': { minutes: 330, adultCents: 4600, via: 'Λάρισα' },
  'Αθήνα|Λάρισα': { minutes: 225, adultCents: 3400, via: 'Λαμία' },
  'Αθήνα|Τρίκαλα': { minutes: 260, adultCents: 3600, via: 'Λαμία' },
  'Βόλος|Θεσσαλονίκη': { minutes: 175, adultCents: 2600, via: 'Λάρισα' },
  'Βόλος|Λάρισα': { minutes: 70, adultCents: 800, via: 'Φάρσαλα' },
  'Βόλος|Τρίκαλα': { minutes: 105, adultCents: 1200, via: 'Λάρισα' },
  'Θεσσαλονίκη|Λάρισα': { minutes: 140, adultCents: 2200, via: 'Κατερίνη' },
  'Θεσσαλονίκη|Τρίκαλα': { minutes: 200, adultCents: 2800, via: 'Λάρισα' },
  'Λάρισα|Τρίκαλα': { minutes: 55, adultCents: 600, via: 'Καρδίτσα' },
};

export function routeInfo(a: string, b: string): RouteInfo | null {
  return ROUTES[`${a}|${b}`] ?? ROUTES[`${b}|${a}`] ?? null;
}

// ---------------------------------------------------------------------------
// The travel note (the PDF)
// ---------------------------------------------------------------------------

export const NOTE = {
  from: 'Λάρισα' as City,
  to: 'Θεσσαλονίκη' as City,
  date: '2027-01-23', // Saturday
  arriveBefore: '12:00',
  passengers: [
    { first: 'Κώστας', last: 'Δοκιμάκης', category: 'adult' as Category,
      reason: 'Ο Κώστας ταξιδεύει με πλήρες εισιτήριο. Διάλεξε «Ενήλικας».' },
    { first: 'Μαρία', last: 'Δοκιμάκη', category: 'senior' as Category,
      reason: 'Η Μαρία είναι 67 ετών και δικαιούται μειωμένο εισιτήριο 65+. Διάλεξε «65+».' },
  ],
  email: 'kostas@dokimakis.example',
  mobile: '6900000133',
  card: { number: '4242424242424242', expiry: '12/29', cvv: '123', holder: 'KOSTAS DOKIMAKIS' },
};

export const COMPANY = { name: 'Οδοιπόρος Λεωφορεία', host: 'odoiporos.example' };

// ---------------------------------------------------------------------------
// Dates and times
// ---------------------------------------------------------------------------

const WEEKDAYS = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
const MONTHS = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου', 'Ιουλίου', 'Αυγούστου', 'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου'];

export function isIsoDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}

// «Σάββατο 23 Ιανουαρίου 2027»
export function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${weekday} ${d} ${MONTHS[m - 1]} ${y}`;
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

// Today in the browser's own time zone, as 2026-12-10.
export function todayIso(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function timeOf(minutes: number): string {
  const rest = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(rest / 60)).padStart(2, '0')}:${String(rest % 60).padStart(2, '0')}`;
}

// «2 ώρες 20 λεπτά»
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = `${h} ${h === 1 ? 'ώρα' : 'ώρες'}`;
  return m === 0 ? hours : h === 0 ? `${m} λεπτά` : `${hours} ${m} λεπτά`;
}

// ---------------------------------------------------------------------------
// Search and timetable
// ---------------------------------------------------------------------------

export interface Search {
  from: string;
  to: string;
  oneWay: boolean;
  date: string; // 2027-01-23
  counts: Record<Category, number>;
}

export const MAX_PASSENGERS = 6;

export function totalPassengers(counts: Record<Category, number>): number {
  return CATEGORIES.reduce((sum, c) => sum + (counts[c] || 0), 0);
}

// What stops the search itself. The search with wrong but possible values is allowed.
export function searchBlocker(search: Search): string {
  if (!search.from || !search.to) return 'Διάλεξε πόλη αναχώρησης και πόλη άφιξης.';
  if (search.from === search.to) return 'Η πόλη αναχώρησης και η πόλη άφιξης είναι ίδιες. Διάλεξε διαφορετική πόλη άφιξης.';
  if (!isIsoDate(search.date)) return 'Διάλεξε ημερομηνία ταξιδιού.';
  if (totalPassengers(search.counts) < 1) return 'Χρειάζεται τουλάχιστον ένας επιβάτης.';
  return '';
}

// What the search gets wrong against the travel note (empty = it matches). Shown only when
// the learner tries to pick a departure.
export function searchMismatches(search: Search): string[] {
  const problems: string[] = [];
  if (search.from !== NOTE.from || search.to !== NOTE.to) {
    problems.push(`Το σημείωμα λέει από ${NOTE.from} προς ${NOTE.to}. Η αναζήτησή σου είναι από ${search.from} προς ${search.to}.`);
  }
  if (!search.oneWay) {
    problems.push('Το σημείωμα λέει μόνο μετάβαση, χωρίς επιστροφή. Η αναζήτησή σου είναι με επιστροφή.');
  }
  if (search.date !== NOTE.date) {
    problems.push(`Το σημείωμα λέει ${formatLongDate(NOTE.date)}. Η αναζήτησή σου είναι για ${formatLongDate(search.date)}.`);
  }
  const total = totalPassengers(search.counts);
  if (total !== NOTE.passengers.length) {
    problems.push(`Το σημείωμα έχει ${NOTE.passengers.length} επιβάτες. Η αναζήτησή σου έχει ${total}.`);
  }
  return problems;
}

export interface Departure {
  id: string;
  from: string;
  to: string;
  date: string;
  depart: string; // 08:45
  arrive: string; // 11:05
  minutes: number;
  via: string | null; // the place of the change, or null when the coach is direct
  seatsLeft: number;
  adultCents: number;
}

// Six departures a day, the same on every route. The 08:45 is the only one that fits the note on
// Λάρισα → Θεσσαλονίκη: direct, with seats, arriving before 12:00.
const TEMPLATES: { depart: string; change: boolean; seatsLeft: number }[] = [
  { depart: '06:15', change: false, seatsLeft: 0 }, // sold out
  { depart: '07:30', change: true, seatsLeft: 9 }, // arrives early but changes coach
  { depart: '08:45', change: false, seatsLeft: 14 }, // the one
  { depart: '09:50', change: false, seatsLeft: 22 }, // arrives 12:10
  { depart: '10:30', change: true, seatsLeft: 17 },
  { depart: '13:00', change: false, seatsLeft: 30 },
];
export const CHANGE_EXTRA_MINUTES = 25;

export function departuresFor(from: string, to: string, date: string): Departure[] {
  const route = routeInfo(from, to);
  if (!route) return [];
  return TEMPLATES.map((t, index) => {
    const minutes = route.minutes + (t.change ? CHANGE_EXTRA_MINUTES : 0);
    return {
      id: `d${index}`,
      from,
      to,
      date,
      depart: t.depart,
      arrive: timeOf(minutesOf(t.depart) + minutes),
      minutes,
      via: t.change ? route.via : null,
      seatsLeft: t.seatsLeft,
      adultCents: route.adultCents,
    };
  });
}

// What the departure gets wrong against the note (empty = it fits).
export function departureProblems(dep: Departure): string[] {
  const problems: string[] = [];
  if (dep.seatsLeft < NOTE.passengers.length) {
    problems.push(dep.seatsLeft === 0
      ? `Το δρομολόγιο των ${dep.depart} έχει εξαντληθεί. Δεν υπάρχουν θέσεις.`
      : `Το δρομολόγιο των ${dep.depart} έχει ${dep.seatsLeft} θέση. Χρειάζονται ${NOTE.passengers.length}.`);
  }
  if (dep.via) problems.push(`Το δρομολόγιο των ${dep.depart} έχει αλλαγή στην ${dep.via}. Το σημείωμα θέλει απευθείας δρομολόγιο.`);
  if (minutesOf(dep.arrive) >= minutesOf(NOTE.arriveBefore)) {
    problems.push(`Το δρομολόγιο των ${dep.depart} φτάνει στις ${dep.arrive}. Το σημείωμα θέλει άφιξη πριν τις ${NOTE.arriveBefore}.`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Passengers and contact
// ---------------------------------------------------------------------------

export interface PassengerInput { first: string; last: string; category: Category }

// One message per passenger (empty = fine): the names of the note and the right fare category.
export function passengerProblems(list: PassengerInput[]): string[] {
  const seen = new Set<number>();
  return list.map((p) => {
    if (p.first.trim() === '' || p.last.trim() === '') return 'Συμπλήρωσε όνομα και επώνυμο.';
    const index = NOTE.passengers.findIndex((n) => sameName(`${p.first} ${p.last}`, `${n.first} ${n.last}`));
    if (index < 0) return 'Αυτό το όνομα δεν είναι ένα από τα δύο ονόματα του σημειώματος.';
    if (seen.has(index)) return 'Αυτός ο επιβάτης έχει ήδη μπει. Γράψε τον άλλον επιβάτη του σημειώματος.';
    seen.add(index);
    return p.category === NOTE.passengers[index].category ? '' : NOTE.passengers[index].reason;
  });
}

export function checkContact(email: string, mobile: string): { email: string; mobile: string } {
  const e = email.trim().toLowerCase();
  let emailMessage = '';
  if (e === '') emailMessage = 'Γράψε το email επικοινωνίας.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) emailMessage = 'Το email πρέπει να έχει τη μορφή όνομα@διεύθυνση.gr.';
  else if (e !== NOTE.email) emailMessage = 'Το email δεν είναι αυτό του σημειώματος.';
  let mobileMessage = '';
  if (mobile.replace(/\D/g, '') === '') mobileMessage = 'Γράψε το κινητό επικοινωνίας.';
  else if (!samePhone(mobile, NOTE.mobile)) mobileMessage = 'Το κινητό δεν είναι αυτό του σημειώματος.';
  return { email: emailMessage, mobile: mobileMessage };
}

// ---------------------------------------------------------------------------
// Seats: 11 rows of 2 + 2. In a row r (1..11) the seats are 4r-3, 4r-2 | aisle | 4r-1, 4r.
// The seats 4r-3 and 4r are by the window.
// ---------------------------------------------------------------------------

export const SEAT_ROWS = 11;
export const FRONT_ROWS = 2; // rows 1 and 2 are the «premium» front rows
export const TAKEN_SEATS: number[] = [3, 4, 6, 7, 10, 11, 17, 18, 21, 24, 25, 28, 29, 32, 33, 36, 40, 41, 43];

export interface SeatInfo { number: number; row: number; col: number; side: 'left' | 'right'; window: boolean; front: boolean; taken: boolean }

export function seatInfo(n: number): SeatInfo {
  const row = Math.ceil(n / 4);
  const col = (n - 1) % 4;
  return { number: n, row, col, side: col < 2 ? 'left' : 'right', window: col === 0 || col === 3, front: row <= FRONT_ROWS, taken: TAKEN_SEATS.includes(n) };
}

export function seatLabel(n: number): string {
  const s = seatInfo(n);
  const place = s.window ? 'παράθυρο' : 'διάδρομος';
  return `Θέση ${n}, ${place}${s.front ? ', μπροστινή σειρά' : ''}, ${s.taken ? 'κατειλημμένη' : 'ελεύθερη'}`;
}

export function hasFrontSeat(seats: number[]): boolean {
  return seats.some((n) => seatInfo(n).front);
}

// Message about the chosen seats, or '' when they are two seats side by side in the same row,
// on the same side of the aisle, one of them by the window.
export function seatProblem(seats: number[], needed = NOTE.passengers.length): string {
  if (seats.length !== needed) {
    return `Διάλεξε ακριβώς ${needed} θέσεις, μία για κάθε επιβάτη. Έχεις διαλέξει ${seats.length}.`;
  }
  const [a, b] = seats.map(seatInfo);
  if (a.row !== b.row) return `Οι θέσεις ${a.number} και ${b.number} είναι σε διαφορετικές σειρές. Διάλεξε θέσεις στην ίδια σειρά, δίπλα-δίπλα.`;
  if (a.side !== b.side) return `Ανάμεσα στις θέσεις ${Math.min(a.number, b.number)} και ${Math.max(a.number, b.number)} υπάρχει ο διάδρομος. Διάλεξε θέσεις στην ίδια πλευρά, δίπλα-δίπλα.`;
  if (!a.window && !b.window) return 'Μία από τις δύο θέσεις πρέπει να είναι δίπλα στο παράθυρο.';
  return '';
}

// ---------------------------------------------------------------------------
// Extras and totals
// ---------------------------------------------------------------------------

export const INSURANCE_CENTS = 290; // per passenger
export const PREMIUM_CENTS = 150; // once per booking

export interface BookingInput { adultCents: number; categories: Category[]; insurance: boolean; premium: boolean }
export interface BookingTotals { fares: number[]; subtotal: number; insurance: number; premium: number; total: number }

export function computeBooking(input: BookingInput): BookingTotals {
  const fares = input.categories.map((c) => fareCents(input.adultCents, c));
  const subtotal = fares.reduce((a, b) => a + b, 0);
  const insurance = input.insurance ? INSURANCE_CENTS * input.categories.length : 0;
  const premium = input.premium ? PREMIUM_CENTS : 0;
  return { fares, subtotal, insurance, premium, total: subtotal + insurance + premium };
}

// The amount on the note: the right departure, Κώστας full fare, Μαρία 65+, no extras.
export function targetCents(): number {
  const route = routeInfo(NOTE.from, NOTE.to);
  if (!route) throw new Error('route missing');
  return computeBooking({ adultCents: route.adultCents, categories: NOTE.passengers.map((p) => p.category), insurance: false, premium: false }).total;
}

// The one departure that fits the note, or null when none (or several) do.
export function fittingDeparture(): Departure | null {
  const fits = departuresFor(NOTE.from, NOTE.to, NOTE.date).filter((d) => departureProblems(d).length === 0);
  return fits.length === 1 ? fits[0] : null;
}

// ---------------------------------------------------------------------------
// Booking code, decorative pattern and calendar file
// ---------------------------------------------------------------------------

// «ΟΔ-7K4M2Q». No I, O, 0 or 1, so the code is easy to read out.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function bookingCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return `ΟΔ-${code}`;
}

// A 7 × 7 pattern of squares from the code and the seat. Mirrored left to right and without the three
// corner squares of a real QR code, so nobody mistakes it for one.
export function patternCells(seed: string, size = 7): boolean[][] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  const next = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h; };
  const half = Math.ceil(size / 2);
  return Array.from({ length: size }, () => {
    const left = Array.from({ length: half }, () => (next() >>> 16) % 2 === 0);
    return [...left, ...left.slice(0, size - half).reverse()];
  });
}

function icsLocal(date: string, time: string): string {
  return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

export interface BusIcsInput {
  uid: string;
  date: string;
  depart: string; // local time in Greece
  arrive: string;
  summary: string;
  location: string;
  description: string;
  stamp: string; // 20261210T080000Z, when the file was made
}

// A minimal iCalendar file with a reminder one hour before. Times are Europe/Athens, with the time zone rules included.
export function buildBusIcs(input: BusIcsInput): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Οδοιπόρος Λεωφορεία (προσομοίωση)//EL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Athens',
    'BEGIN:STANDARD',
    'DTSTART:19701025T040000',
    'TZOFFSETFROM:+0300',
    'TZOFFSETTO:+0200',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
    'TZNAME:EET',
    'END:STANDARD',
    'BEGIN:DAYLIGHT',
    'DTSTART:19700329T030000',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0300',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'TZNAME:EEST',
    'END:DAYLIGHT',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${input.uid}`,
    `DTSTAMP:${input.stamp}`,
    `DTSTART;TZID=Europe/Athens:${icsLocal(input.date, input.depart)}`,
    `DTEND;TZID=Europe/Athens:${icsLocal(input.date, input.arrive)}`,
    `SUMMARY:${icsEscape(input.summary)}`,
    `LOCATION:${icsEscape(input.location)}`,
    `DESCRIPTION:${icsEscape(input.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Το λεωφορείο φεύγει σε 1 ώρα (προσομοίωση)',
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
