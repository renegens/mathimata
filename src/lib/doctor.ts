// Pure helpers for the doctor appointment simulation (lesson 30), also used by node --test.
// Everything here is fictional: doctors, addresses, patient and numbers.
import { normaliseName } from './practice.ts';

// ---------------------------------------------------------------------------
// Practice patient
// ---------------------------------------------------------------------------

// A real AMKA has 11 digits: birth date DDMMYY, four more digits, and a check digit (Luhn) at the end.
// This practice number is DELIBERATELY INVALID: its check digit is wrong (see amkaCheckDigitValid and the test),
// so it can never belong to a real person. The simulation accepts only this exact value.
export const PRACTICE_AMKA = '12038507418';
export const PRACTICE_SURNAME = 'Δοκιμάκης';
export const PRACTICE_PATIENT = 'Κώστας Δοκιμάκης';
// 6900000… is a block of obviously fake mobile numbers.
export const PRACTICE_MOBILE = '6900000130';

export const AMKA_LENGTH = 11;

// Spaces (and dashes) are tolerated while typing; everything else is kept so it can be reported.
export function normaliseAmka(value: string): string {
  return value.replace(/[\s-]/g, '');
}

// '' when the number has 11 digits, otherwise a message that says what is wrong.
export function amkaLengthMessage(value: string): string {
  const amka = normaliseAmka(value);
  if (amka === '') return 'Γράψε τον ΑΜΚΑ.';
  if (/\D/.test(amka)) return 'Ο ΑΜΚΑ έχει μόνο ψηφία, χωρίς γράμματα ή σύμβολα.';
  const diff = AMKA_LENGTH - amka.length;
  if (diff === 0) return '';
  const n = Math.abs(diff);
  const one = n === 1;
  const digits = one ? '1 ψηφίο' : `${n} ψηφία`;
  const verb = diff > 0 ? (one ? 'Λείπει' : 'Λείπουν') : (one ? 'Περισσεύει' : 'Περισσεύουν');
  return `${verb} ${digits}. Ο ΑΜΚΑ έχει ${AMKA_LENGTH} ψηφία.`;
}

// Luhn check over all 11 digits. Used to prove the practice number is invalid.
export function amkaCheckDigitValid(value: string): boolean {
  const amka = normaliseAmka(value);
  if (!/^\d{11}$/.test(amka)) return false;
  let sum = 0;
  [...amka].reverse().forEach((ch, index) => {
    let digit = Number(ch);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  });
  return sum % 10 === 0;
}

export function identityMatches(amka: string, surname: string): boolean {
  return normaliseAmka(amka) === PRACTICE_AMKA && normaliseName(surname) === normaliseName(PRACTICE_SURNAME);
}

// ---------------------------------------------------------------------------
// Doctors and slots
// ---------------------------------------------------------------------------

export const SPECIALTIES = ['Παθολόγος', 'Καρδιολόγος', 'Οφθαλμίατρος', 'Ορθοπεδικός'] as const;
export const AREAS = ['Λάρισα', 'Βόλος', 'Τρίκαλα', 'Καρδίτσα'] as const;

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  area: string;
  address: string;
}

export const DOCTORS: Doctor[] = [
  { id: 'a', name: 'Δρ. Αγγελική Δειγματάκη', specialty: 'Παθολόγος', area: 'Λάρισα', address: 'Οδός Δοκιμής 12, Λάρισα' },
  { id: 'b', name: 'Δρ. Θεόδωρος Ασκησάκης', specialty: 'Παθολόγος', area: 'Λάρισα', address: 'Πλατεία Παραδείγματος 3, Λάρισα' },
  { id: 'c', name: 'Παθολογικό Ιατρείο Δείγματος', specialty: 'Παθολόγος', area: 'Λάρισα', address: 'Οδός Εξάσκησης 40, Λάρισα' },
  { id: 'd', name: 'Δρ. Μαρίνα Τεστάκη', specialty: 'Καρδιολόγος', area: 'Λάρισα', address: 'Οδός Δοκιμής 20, Λάρισα' },
  { id: 'e', name: 'Δρ. Στέλιος Δείγμας', specialty: 'Οφθαλμίατρος', area: 'Λάρισα', address: 'Οδός Εξάσκησης 8, Λάρισα' },
  { id: 'f', name: 'Δρ. Ράνια Ασκησάκη', specialty: 'Ορθοπεδικός', area: 'Λάρισα', address: 'Πλατεία Παραδείγματος 9, Λάρισα' },
  { id: 'g', name: 'Δρ. Φίλιππος Τεστάκης', specialty: 'Παθολόγος', area: 'Βόλος', address: 'Οδός Δοκιμής 5, Βόλος' },
  { id: 'h', name: 'Δρ. Ηρώ Δειγματάκη', specialty: 'Καρδιολόγος', area: 'Βόλος', address: 'Οδός Εξάσκησης 17, Βόλος' },
  { id: 'i', name: 'Δρ. Λάμπρος Ασκησάκης', specialty: 'Παθολόγος', area: 'Τρίκαλα', address: 'Οδός Δοκιμής 31, Τρίκαλα' },
  { id: 'j', name: 'Δρ. Ζωή Δείγμα', specialty: 'Οφθαλμίατρος', area: 'Τρίκαλα', address: 'Πλατεία Παραδείγματος 2, Τρίκαλα' },
  { id: 'k', name: 'Δρ. Νίκος Τεστάκης', specialty: 'Παθολόγος', area: 'Καρδίτσα', address: 'Οδός Εξάσκησης 6, Καρδίτσα' },
  { id: 'l', name: 'Δρ. Άννα Ασκησάκη', specialty: 'Ορθοπεδικός', area: 'Καρδίτσα', address: 'Οδός Δοκιμής 14, Καρδίτσα' },
];

export function doctorById(id: string): Doctor {
  const doctor = DOCTORS.find((entry) => entry.id === id);
  if (!doctor) throw new Error(`Unknown doctor ${id}`);
  return doctor;
}

export function doctorsFor(specialty: string, area: string): Doctor[] {
  return DOCTORS.filter((doctor) => doctor.specialty === specialty && doctor.area === area);
}

// The Monday of each week the practice service shows.
export const WEEK_STARTS = ['2027-01-11', '2027-01-18', '2027-01-25'];
export const TARGET_WEEK = '2027-01-11';

export interface Slot {
  time: string; // «09:40»
  booked: boolean;
}

// "09:00 09:40x" -> a trailing x means already booked by someone else.
function parseSlots(text: string): Slot[] {
  return text.split(' ').filter(Boolean).map((part) => ({
    time: part.slice(0, 5),
    booked: part.endsWith('x'),
  }));
}

// Hand-made data for the three Larisa general practitioners in the target week. See the test for why
// exactly one slot fits task 1 and exactly one fits task 2.
const TARGET_WEEK_SLOTS: Record<string, string[]> = {
  a: [
    '09:00 09:40x 11:00 17:20x',
    '09:00x 09:40x 10:20x 11:00x 11:40x 16:40 17:00x',
    '08:30 09:00x 09:40 10:20 11:00x 12:20 17:20x 18:00x',
    '09:00 11:40 16:40 17:20 18:00x',
    '10:20 17:40',
  ],
  b: [
    '08:30 10:20x',
    '09:00x 10:20x 11:40x 16:40',
    '10:20 11:40 17:20x',
    '09:40 17:40x',
    '09:00 16:40',
  ],
  c: [
    '09:40 11:00x',
    '09:00x 09:40x 11:00x 17:00',
    '11:00 11:40x',
    '10:20x 16:40',
    '11:00',
  ],
};

const GENERATED_TIMES = ['08:30', '09:00', '09:40', '10:20', '11:00', '11:40', '16:40', '17:20', '18:00'];

// Plain deterministic pattern for every other doctor and week, so each calendar has free and booked slots.
function generatedSlots(doctorIndex: number, weekIndex: number, dayIndex: number): Slot[] {
  return GENERATED_TIMES.flatMap((time, timeIndex) => {
    const key = doctorIndex * 7 + weekIndex * 5 + dayIndex * 3 + timeIndex * 2;
    if (key % 4 === 0) return []; // no slot offered at this time
    return [{ time, booked: key % 3 === 0 }];
  });
}

export function weekDates(weekStart: string): string[] {
  return [0, 1, 2, 3, 4].map((offset) => addDays(weekStart, offset));
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const result = new Date(Date.UTC(y, m - 1, d + days));
  return result.toISOString().slice(0, 10);
}

export function weekStartOf(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(date, -((weekday + 6) % 7));
}

// Slots of one doctor on one day, as published by the (fictional) service, before any learner booking.
export function baseSlots(doctorId: string, date: string): Slot[] {
  const weekStart = weekStartOf(date);
  const weekIndex = WEEK_STARTS.indexOf(weekStart);
  if (weekIndex === -1) return [];
  const dayIndex = weekDates(weekStart).indexOf(date);
  if (dayIndex === -1) return [];
  if (weekIndex === 0 && TARGET_WEEK_SLOTS[doctorId]) return parseSlots(TARGET_WEEK_SLOTS[doctorId][dayIndex]);
  const doctorIndex = DOCTORS.findIndex((doctor) => doctor.id === doctorId);
  return generatedSlots(doctorIndex, weekIndex, dayIndex);
}

export type IsFree = (doctorId: string, date: string, time: string) => boolean;

export const baseIsFree: IsFree = (doctorId, date, time) =>
  baseSlots(doctorId, date).some((slot) => slot.time === time && !slot.booked);

// Earliest free slot of a doctor from the start of the first week.
export function firstFreeSlot(doctorId: string, isFree: IsFree = baseIsFree): { date: string; time: string } | null {
  for (const weekStart of WEEK_STARTS) {
    for (const date of weekDates(weekStart)) {
      for (const slot of baseSlots(doctorId, date)) {
        if (isFree(doctorId, date, slot.time)) return { date, time: slot.time };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Dates in Greek
// ---------------------------------------------------------------------------

const DAY_NAMES = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
const DAY_SHORT = ['Κυρ', 'Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ'];
const MONTHS_GENITIVE = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου', 'Ιουλίου', 'Αυγούστου',
  'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου'];

function parts(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

export function dayName(date: string): string {
  return DAY_NAMES[parts(date).weekday];
}

export function dayShort(date: string): string {
  return DAY_SHORT[parts(date).weekday];
}

// «Τετάρτη 13 Ιανουαρίου 2027»
export function formatDate(date: string): string {
  const { year, month, day, weekday } = parts(date);
  return `${DAY_NAMES[weekday]} ${day} ${MONTHS_GENITIVE[month - 1]} ${year}`;
}

// «13 Ιανουαρίου»
export function formatDayMonth(date: string): string {
  const { month, day } = parts(date);
  return `${day} ${MONTHS_GENITIVE[month - 1]}`;
}

// «11–15 Ιανουαρίου 2027», or «29 Ιανουαρίου – 2 Φεβρουαρίου 2027» when the week crosses a month.
export function weekLabel(weekStart: string): string {
  const last = addDays(weekStart, 4);
  const first = parts(weekStart);
  const end = parts(last);
  if (first.month === end.month) return `${first.day}–${end.day} ${MONTHS_GENITIVE[end.month - 1]} ${end.year}`;
  return `${formatDayMonth(weekStart)} – ${formatDayMonth(last)} ${end.year}`;
}

// ---------------------------------------------------------------------------
// Rules of the cards
// ---------------------------------------------------------------------------

export interface Pick {
  specialty: string;
  area: string;
  doctorId: string;
  date: string;
  time: string;
}

export interface RuleFailure {
  id: 'specialty' | 'area' | 'week' | 'monday' | 'morning' | 'earliest' | 'doctor' | 'evening';
  message: string;
}

export function isMonday(date: string): boolean {
  return parts(date).weekday === 1;
}

// Task 1 asks for a start time from 9:00 up to (not including) 12:00.
export function isMorningWindow(time: string): boolean {
  return time >= '09:00' && time < '12:00';
}

function fitsTaskOne(doctor: Doctor, date: string, time: string): boolean {
  return doctor.specialty === 'Παθολόγος' && doctor.area === 'Λάρισα' && weekStartOf(date) === TARGET_WEEK
    && !isMonday(date) && isMorningWindow(time);
}

// Every free slot that satisfies all the rules of task 1, in time order.
export function taskOneSlots(isFree: IsFree = baseIsFree): { doctorId: string; date: string; time: string }[] {
  const found: { doctorId: string; date: string; time: string }[] = [];
  for (const date of weekDates(TARGET_WEEK)) {
    for (const doctor of DOCTORS) {
      for (const slot of baseSlots(doctor.id, date)) {
        if (fitsTaskOne(doctor, date, slot.time) && isFree(doctor.id, date, slot.time)) {
          found.push({ doctorId: doctor.id, date, time: slot.time });
        }
      }
    }
  }
  return found.sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
}

// Rules of card 1. An empty list means the booking is the correct one.
export function checkBooking(pick: Pick, isFree: IsFree = baseIsFree): RuleFailure[] {
  const failures: RuleFailure[] = [];
  if (pick.specialty !== 'Παθολόγος') failures.push({ id: 'specialty', message: 'Το σημείωμα ζητά Παθολόγο.' });
  if (pick.area !== 'Λάρισα') failures.push({ id: 'area', message: 'Το σημείωμα ζητά ραντεβού στη Λάρισα.' });
  if (weekStartOf(pick.date) !== TARGET_WEEK) failures.push({ id: 'week', message: 'Το σημείωμα ζητά την εβδομάδα 11–15 Ιανουαρίου 2027.' });
  if (isMonday(pick.date)) failures.push({ id: 'monday', message: 'Το σημείωμα λέει όχι Δευτέρα, γιατί έχεις δουλειά.' });
  if (!isMorningWindow(pick.time)) {
    failures.push({ id: 'morning', message: 'Το σημείωμα ζητά πρωινή ώρα, από τις 9:00 έως τις 12:00.' });
  }
  if (failures.length === 0) {
    const first = taskOneSlots(isFree)[0];
    if (!first || first.doctorId !== pick.doctorId || first.date !== pick.date || first.time !== pick.time) {
      failures.push({
        id: 'earliest',
        message: 'Το σημείωμα ζητά την πρώτη ελεύθερη ώρα που ταιριάζει. Υπάρχει νωρίτερη, σε αυτόν ή σε άλλον γιατρό της λίστας.',
      });
    }
  }
  return failures;
}

// Task 2: same doctor, same week, a start time after 17:00, and the first such free slot.
export function checkReschedule(
  current: { doctorId: string; date: string },
  next: { doctorId: string; date: string; time: string },
  isFree: IsFree,
): RuleFailure[] {
  const failures: RuleFailure[] = [];
  if (next.doctorId !== current.doctorId) failures.push({ id: 'doctor', message: 'Η αλλαγή γίνεται στον ίδιο γιατρό.' });
  if (weekStartOf(next.date) !== weekStartOf(current.date)) {
    failures.push({ id: 'week', message: 'Το σημείωμα ζητά την ίδια εβδομάδα, 11–15 Ιανουαρίου 2027.' });
  }
  if (next.time <= '17:00') failures.push({ id: 'evening', message: 'Το σημείωμα ζητά ώρα μετά τις 17:00.' });
  if (failures.length === 0) {
    const first = firstAfterFive(current.doctorId, weekStartOf(current.date), isFree);
    if (!first || first.date !== next.date || first.time !== next.time) {
      failures.push({ id: 'earliest', message: 'Το σημείωμα ζητά την επόμενη ελεύθερη ώρα μετά τις 17:00. Υπάρχει νωρίτερη την ίδια εβδομάδα.' });
    }
  }
  return failures;
}

export function firstAfterFive(doctorId: string, weekStart: string, isFree: IsFree): { date: string; time: string } | null {
  for (const date of weekDates(weekStart)) {
    for (const slot of baseSlots(doctorId, date)) {
      if (slot.time > '17:00' && isFree(doctorId, date, slot.time)) return { date, time: slot.time };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Booking code, mobile and calendar file
// ---------------------------------------------------------------------------

// «RY-7K4M2Q». No I, O, 0 or 1, so the code is easy to read out.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function bookingCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return `RY-${code}`;
}

export const APPOINTMENT_MINUTES = 30;

function addMinutes(date: string, time: string, minutes: number): { date: string; time: string } {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const extraDays = Math.floor(total / 1440);
  const rest = total % 1440;
  const hh = String(Math.floor(rest / 60)).padStart(2, '0');
  const mm = String(rest % 60).padStart(2, '0');
  return { date: addDays(date, extraDays), time: `${hh}:${mm}` };
}

function icsLocal(date: string, time: string): string {
  return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

// Lines are folded at 75 octets (not characters): Greek letters take two bytes each.
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (bytes + size > limit) {
      out.push(current);
      current = ch;
      bytes = size;
      limit = 74; // continuation lines start with one space
    } else {
      current += ch;
      bytes += size;
    }
  }
  out.push(current);
  return out.join('\r\n ');
}

export interface IcsInput {
  uid: string;
  date: string; // 2027-01-13
  time: string; // 09:40, local time in Greece
  summary: string;
  location: string;
  description: string;
  stamp: string; // 20261210T080000Z, when the file was made
}

// A minimal iCalendar file. Times are Europe/Athens, with the time zone rules included.
export function buildIcs(input: IcsInput): string {
  const end = addMinutes(input.date, input.time, APPOINTMENT_MINUTES);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ραντεβού Υγείας (προσομοίωση)//EL',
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
    `DTSTART;TZID=Europe/Athens:${icsLocal(input.date, input.time)}`,
    `DTEND;TZID=Europe/Athens:${icsLocal(end.date, end.time)}`,
    `SUMMARY:${icsEscape(input.summary)}`,
    `LOCATION:${icsEscape(input.location)}`,
    `DESCRIPTION:${icsEscape(input.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Ραντεβού υγείας (προσομοίωση) σε 1 ώρα',
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
