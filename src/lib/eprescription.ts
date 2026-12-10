// Pure logic for the lesson 31 practice (e-prescription on the phone).
// Every name, number, medicine and address here is fictional. The medicines do not exist.
import { normaliseName, parseCents } from './practice.ts';
import { AMKA_LENGTH, PRACTICE_AMKA, PRACTICE_MOBILE, PRACTICE_PATIENT, normaliseAmka } from './doctor.ts';

export { PRACTICE_AMKA, PRACTICE_MOBILE, PRACTICE_PATIENT };
export const PRACTICE_DOCTOR = 'Δρ. Αγγελική Δειγματάκη';

export const CODE_LENGTH = 13;
/** Fictional prescription code of the right SMS (13 digits). */
export const PRESCRIPTION_CODE = '2701340058126';
export const ISSUED = '2027-01-13';
export const VALID_UNTIL = '2027-02-12';
export const START_DATE = '2027-01-14';
export const PARTICIPATION_PERCENT = 25;

export type MessageKind = 'mine' | 'used' | 'other-person' | 'scam' | 'ordinary';

export interface InboxMessage {
  id: string;
  sender: string;
  /** Line under the sender name. */
  from: string;
  date: string;
  time: string;
  preview: string;
  body: string[];
  links: { label: string; domain: string }[];
  kind: MessageKind;
  /** Shown after a wrong pick. */
  wrong: string;
}

export const MESSAGES: InboxMessage[] = [
  {
    id: 'maria',
    sender: 'Μαρία',
    from: 'Αποθηκευμένο στο κινητό σου',
    date: '13/01/2027',
    time: '18:40',
    preview: 'Τα λέμε αύριο στις 6 στο καφέ;',
    body: ['Τα λέμε αύριο στις 6 στο καφέ; Φέρνω τις φωτογραφίες.'],
    links: [],
    kind: 'ordinary',
    wrong: 'Αυτό είναι ένα απλό μήνυμα από γνωστό πρόσωπο και δεν έχει σχέση με συνταγή. Ψάξε μήνυμα που γράφει «ηλεκτρονική συνταγή», το όνομά σου και ημερομηνία 13/01/2027.',
  },
  {
    id: 'scam-delivery',
    sender: '69• ••• ••47',
    from: 'Άγνωστος αριθμός',
    date: '13/01/2027',
    time: '14:02',
    preview: 'Η συνταγή σου είναι έτοιμη. Πλήρωσε 2,50 € για αποστολή…',
    body: ['Η συνταγή σου είναι έτοιμη. Πλήρωσε 2,50 € για αποστολή στο σπίτι.'],
    links: [{ label: 'Πληρωμή αποστολής', domain: 'syntagi-apostoli.example' }],
    kind: 'scam',
    wrong:
      'Αυτό είναι απάτη. Έρχεται από άγνωστο αριθμό, η διεύθυνση syntagi-apostoli.example δεν είναι της υπηρεσίας συνταγών (syntagi.example) και ζητά πληρωμή με σύνδεσμο. Μια πραγματική συνταγή δεν χρειάζεται πληρωμή για να σου σταλεί. Δεν πατάμε τον σύνδεσμο και δεν δίνουμε στοιχεία κάρτας.',
  },
  {
    id: 'mine',
    sender: 'Συνταγή',
    from: 'Αποθηκευμένο στο κινητό σου',
    date: '13/01/2027',
    time: '12:05',
    preview: 'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗΣ Κ. Ημερομηνία 13/01/2027…',
    body: [
      'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗΣ Κ.',
      'Ημερομηνία: 13/01/2027',
      `Κωδικός συνταγής: ${PRESCRIPTION_CODE}`,
      'Ισχύει έως: 12/02/2027',
      'Δες τη συνταγή σου στον σύνδεσμο.',
    ],
    links: [{ label: 'Δες τη συνταγή', domain: 'syntagi.example' }],
    kind: 'mine',
    wrong: '',
  },
  {
    id: 'mother',
    sender: 'Συνταγή',
    from: 'Αποθηκευμένο στο κινητό σου',
    date: '11/01/2027',
    time: '10:30',
    preview: 'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗ Μ. Ημερομηνία 11/01/2027…',
    body: [
      'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗ Μ.',
      'Ημερομηνία: 11/01/2027',
      'Κωδικός συνταγής: 2701110032845',
      'Ισχύει έως: 10/02/2027',
      'Δες τη συνταγή σου στον σύνδεσμο.',
    ],
    links: [{ label: 'Δες τη συνταγή', domain: 'syntagi.example' }],
    kind: 'other-person',
    wrong: 'Αυτή η συνταγή είναι για ΔΟΚΙΜΑΚΗ Μ. (η μητέρα σου), όχι για σένα. Διάβασε το όνομα και την ημερομηνία: ψάχνεις τη συνταγή για ΔΟΚΙΜΑΚΗΣ Κ. της 13/01/2027.',
  },
  {
    id: 'library',
    sender: 'Δημοτική Βιβλιοθήκη',
    from: 'Αποθηκευμένο στο κινητό σου',
    date: '05/01/2027',
    time: '09:10',
    preview: 'Το βιβλίο που ζήτησες είναι διαθέσιμο έως 19/01.',
    body: ['Το βιβλίο που ζήτησες είναι διαθέσιμο για παραλαβή έως 19/01.'],
    links: [],
    kind: 'ordinary',
    wrong: 'Αυτό είναι μήνυμα της βιβλιοθήκης και δεν έχει σχέση με συνταγή. Ψάξε μήνυμα με το όνομά σου και ημερομηνία 13/01/2027.',
  },
  {
    id: 'used',
    sender: 'Συνταγή',
    from: 'Αποθηκευμένο στο κινητό σου',
    date: '17/11/2026',
    time: '11:20',
    preview: 'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗΣ Κ. Ημερομηνία 17/11/2026…',
    body: [
      'Ηλεκτρονική συνταγή για ΔΟΚΙΜΑΚΗΣ Κ.',
      'Ημερομηνία: 17/11/2026',
      'Κωδικός συνταγής: 2611170041907',
      'Κατάσταση: εκτελέστηκε στις 18/11/2026',
    ],
    links: [{ label: 'Δες τη συνταγή', domain: 'syntagi.example' }],
    kind: 'used',
    wrong: 'Αυτή είναι δική σου συνταγή, αλλά παλιά (17/11/2026) και έχει ήδη εκτελεστεί, γράφει «εκτελέστηκε». Δεν μπορεί να εκτελεστεί ξανά. Ψάξε τη συνταγή που σου έδωσε η γιατρός στις 13/01/2027.',
  },
];

// The inbox is listed newest first, in the order of this array.
export const CORRECT_MESSAGE_ID = 'mine';

export function pickVerdict(id: string): { correct: boolean; text: string } {
  const message = MESSAGES.find((m) => m.id === id);
  if (!message) return { correct: false, text: '' };
  if (message.kind === 'mine') {
    return {
      correct: true,
      text: 'Σωστά! Είναι για ΔΟΚΙΜΑΚΗΣ Κ., έχει ημερομηνία 13/01/2027 και ισχύει ακόμα. Έρχεται από τον αποθηκευμένο αποστολέα «Συνταγή». Πάτα τον σύνδεσμο για να δεις τη συνταγή.',
    };
  }
  return { correct: false, text: message.wrong };
}

export function linkNotice(domain: string): string {
  return `Σε πραγματικό μήνυμα αυτό θα άνοιγε: ${domain}. Στην άσκηση δεν ανοίγει.`;
}

// ---- Medicines and dates ----

export interface Medicine {
  name: string;
  dosage: string;
  days: number;
  boxes: number;
  /** Price of one box in cents. */
  boxCents: number;
}

export const MEDICINES: Medicine[] = [
  { name: 'Δοκιμοσίνη 500 mg', dosage: '1 χάπι το πρωί μετά το φαγητό, για 10 ημέρες', days: 10, boxes: 1, boxCents: 835 },
  { name: 'Παράδειγμαλ 20 mg', dosage: '1 χάπι το βράδυ, για 30 ημέρες', days: 30, boxes: 2, boxCents: 630 },
];

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

// «23/01/2027»
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const WEEKDAYS = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
export function weekdayName(iso: string): string {
  return WEEKDAYS[parseIso(iso).getUTCDay()];
}

/** Last day of a course that starts on `start` and lasts `days` days, counting the first day: 14/01 + 10 days = 23/01. */
export function lastDayOfCourse(start: string, days: number): string {
  return addDays(start, days - 1);
}

/** Number of calendar days from `start` to `end`, both included. */
export function daysInclusive(start: string, end: string): number {
  return Math.round((parseIso(end).getTime() - parseIso(start).getTime()) / 86400000) + 1;
}

// ---- Questions of step 2 ----

export interface Question {
  id: string;
  text: string;
  options: { value: string; label: string }[];
  answer: string;
  right: string;
  wrong: string;
}

const firstMedicine = MEDICINES[0];
const pillsPerDay = 2; // one in the morning, one in the evening
export const QUESTIONS: Question[] = [
  {
    id: 'q-pills',
    text: 'Πόσα χάπια παίρνεις συνολικά κάθε ημέρα τις πρώτες 10 ημέρες;',
    options: [
      { value: '1', label: '1 χάπι' },
      { value: String(pillsPerDay), label: '2 χάπια' },
      { value: '3', label: '3 χάπια' },
    ],
    answer: String(pillsPerDay),
    right: 'Σωστά: 1 το πρωί και 1 το βράδυ, δηλαδή 2 χάπια.',
    wrong: 'Όχι ακριβώς. Διάβασε τις δύο γραμμές: ένα χάπι το πρωί και ένα το βράδυ. Τις πρώτες 10 ημέρες παίρνεις και τα δύο φάρμακα.',
  },
  {
    id: 'q-last',
    text: 'Αν ξεκινήσεις το πρωινό φάρμακο στις 14/01/2027, ποια είναι η τελευταία ημέρα που το παίρνεις;',
    options: [
      { value: '2027-01-22', label: '22/01/2027' },
      { value: lastDayOfCourse(START_DATE, firstMedicine.days), label: '23/01/2027' },
      { value: '2027-01-24', label: '24/01/2027' },
    ],
    answer: lastDayOfCourse(START_DATE, firstMedicine.days),
    right: 'Σωστά: η 14/01 είναι η πρώτη ημέρα και η 23/01 η δέκατη.',
    wrong: 'Όχι ακριβώς. Η πρώτη ημέρα μετράει: 14/01 είναι η 1η, 15/01 η 2η, και η 10η ημέρα είναι η 23/01.',
  },
  {
    id: 'q-valid',
    text: 'Μέχρι ποια ημερομηνία μπορεί να εκτελεστεί η συνταγή στο φαρμακείο;',
    options: [
      { value: ISSUED, label: '13/01/2027' },
      { value: VALID_UNTIL, label: '12/02/2027' },
      { value: '2027-01-23', label: '23/01/2027' },
    ],
    answer: VALID_UNTIL,
    right: 'Σωστά: η συνταγή ισχύει έως 12/02/2027.',
    wrong: 'Όχι ακριβώς. Η ημερομηνία που ψάχνεις γράφει δίπλα στο «Ισχύει έως». Η 13/01 είναι η ημέρα έκδοσης και η 23/01 η λήξη του πρωινού φαρμάκου, όχι της συνταγής.',
  },
];

export function checkAnswer(questionId: string, value: string): boolean {
  return QUESTIONS.find((q) => q.id === questionId)?.answer === value;
}

// ---- Pharmacy ----

/** '' when the text is a plausible code (13 digits) or AMKA (11 digits), otherwise what is wrong with it. */
export function entryLengthMessage(value: string): string {
  const entry = normaliseAmka(value);
  if (entry === '') return 'Γράψε τον αριθμό της συνταγής ή τον ΑΜΚΑ.';
  if (/\D/.test(entry)) return 'Ο αριθμός έχει μόνο ψηφία, χωρίς γράμματα ή σύμβολα.';
  if (entry.length === AMKA_LENGTH || entry.length === CODE_LENGTH) return '';
  const n = entry.length;
  const count = n === 1 ? '1 ψηφίο' : `${n} ψηφία`;
  return `Έγραψες ${count}. Ο αριθμός συνταγής έχει ${CODE_LENGTH} ψηφία και ο ΑΜΚΑ ${AMKA_LENGTH}.`;
}

export type EntryResult = { ok: true; via: 'code' | 'amka' } | { ok: false; message: string };

export function checkEntry(value: string): EntryResult {
  const lengthMessage = entryLengthMessage(value);
  if (lengthMessage) return { ok: false, message: lengthMessage };
  const entry = normaliseAmka(value);
  if (entry === PRESCRIPTION_CODE) return { ok: true, via: 'code' };
  if (entry === PRACTICE_AMKA) return { ok: true, via: 'amka' };
  for (const m of MESSAGES) {
    if (m.kind === 'used' && m.body.some((line) => line.endsWith(entry))) {
      return { ok: false, message: 'Αυτός είναι ο αριθμός της παλιάς συνταγής του Νοεμβρίου, που έχει ήδη εκτελεστεί. Δες το SMS της 13/01/2027.' };
    }
    if (m.kind === 'other-person' && m.body.some((line) => line.endsWith(entry))) {
      return { ok: false, message: 'Αυτός είναι ο αριθμός της συνταγής της μητέρας σου. Ο φαρμακοποιός δεν μπορεί να σου δώσει φάρμακα με αυτήν.' };
    }
  }
  return {
    ok: false,
    message: entry.length === CODE_LENGTH
      ? 'Ο φαρμακοποιός δεν βρίσκει συνταγή με αυτόν τον αριθμό. Σύγκρινε ψηφίο προς ψηφίο με το SMS.'
      : 'Ο φαρμακοποιός δεν βρίσκει ασφαλισμένο με αυτόν τον ΑΜΚΑ. Έλεγξε τον ΑΜΚΑ της κάρτας.',
  };
}

export function boxesTotalCents(): number {
  return MEDICINES.reduce((sum, m) => sum + m.boxes * m.boxCents, 0);
}

/**
 * What the patient pays: PARTICIPATION_PERCENT of the total of all boxes.
 * Rounding: computed in whole cents and rounded half up to the nearest cent
 * (2095 × 25 / 100 = 523,75 cents → 524 cents = 5,24 €), so there is no floating point error.
 */
export function patientPaysCents(): number {
  return Math.floor((boxesTotalCents() * PARTICIPATION_PERCENT + 50) / 100);
}

export function insurerPaysCents(): number {
  return boxesTotalCents() - patientPaysCents();
}

export function formatEuro(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, '0');
  return `${euros},${rest} €`;
}

export type PaidResult = { ok: boolean; message: string };

export function checkPaid(value: string): PaidResult {
  const cents = parseCents(value);
  if (cents === null) return { ok: false, message: 'Γράψε το ποσό με δύο δεκαδικά, για παράδειγμα 12,50.' };
  if (cents === patientPaysCents()) {
    return { ok: true, message: `Σωστά: το ${PARTICIPATION_PERCENT}% των ${formatEuro(boxesTotalCents())} είναι ${formatEuro(patientPaysCents())}.` };
  }
  if (cents === boxesTotalCents()) {
    return { ok: false, message: 'Αυτό είναι το σύνολο των κουτιών, πριν από τη συμμετοχή. Εσύ πληρώνεις μόνο το ποσοστό συμμετοχής.' };
  }
  if (cents === insurerPaysCents()) {
    return { ok: false, message: 'Αυτό είναι το ποσό που καλύπτει το ταμείο. Εσύ πληρώνεις το υπόλοιπο, δηλαδή το ποσοστό συμμετοχής του συνόλου.' };
  }
  const unitsOnly = MEDICINES.reduce((s, m) => s + m.boxCents, 0);
  if (cents === Math.floor((unitsOnly * PARTICIPATION_PERCENT + 50) / 100)) {
    return { ok: false, message: 'Μέτρησες ένα κουτί από κάθε φάρμακο. Το δεύτερο φάρμακο έχει 2 κουτιά.' };
  }
  return { ok: false, message: `Δεν βγαίνει. Πρώτα πρόσθεσε όλα τα κουτιά (κάθε γραμμή: κουτιά × τιμή) και μετά βρες το ${PARTICIPATION_PERCENT}% του συνόλου.` };
}

// ---- Reminder ----

export type Repeat = 'once' | 'daily' | 'weekly';
export const REPEAT_LABELS: Record<Repeat, string> = { once: 'Μία φορά', daily: 'Κάθε μέρα', weekly: 'Κάθε εβδομάδα' };

export interface ReminderSettings {
  title: string;
  time: string;
  repeat: Repeat | '';
  start: string;
  end: string;
}

export const MORNING_TIME = '08:00';
export const MORNING_END = lastDayOfCourse(START_DATE, MEDICINES[0].days);

export function checkReminder(r: ReminderSettings): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  const title = normaliseName(r.title);
  if (title === '') {
    problems.push('Γράψε έναν τίτλο, με το όνομα του φαρμάκου που παίρνεις το πρωί.');
  } else if (title.includes(normaliseName('Παράδειγμαλ'))) {
    problems.push('Ο τίτλος αναφέρεται στο βραδινό φάρμακο. Η υπενθύμιση είναι για το πρωινό, τη Δοκιμοσίνη.');
  } else if (!title.includes(normaliseName('Δοκιμοσίνη'))) {
    problems.push('Ο τίτλος πρέπει να λέει ποιο φάρμακο παίρνεις το πρωί (Δοκιμοσίνη).');
  }
  if (r.time !== MORNING_TIME) problems.push(`Η ώρα δεν είναι σωστή. Το σημείωμα λέει ${MORNING_TIME} το πρωί.`);
  if (r.repeat !== 'daily') problems.push('Το φάρμακο το παίρνεις κάθε μέρα. Διάλεξε «Κάθε μέρα» στην επανάληψη.');
  if (r.start !== START_DATE) problems.push(`Η ημερομηνία έναρξης δεν είναι σωστή. Ξεκινάς στις ${formatDate(START_DATE)}.`);
  if (r.end === '') {
    problems.push('Βάλε ημερομηνία λήξης, αλλιώς η υπενθύμιση θα συνεχίζει και μετά το τέλος της αγωγής.');
  } else if (r.end !== MORNING_END) {
    problems.push(
      r.end > MORNING_END
        ? 'Η ημερομηνία λήξης είναι μετά το τέλος της αγωγής. Η πρώτη ημέρα μετράει, δες την ερώτηση της συνταγής.'
        : 'Η ημερομηνία λήξης δεν είναι σωστή. Η αγωγή του πρωινού φαρμάκου κρατά 10 ημέρες, με την πρώτη ημέρα μέσα.',
    );
  }
  return { ok: problems.length === 0, problems };
}

/** The next reminders (date + time), at most `limit`, never after `end`. */
export function nextReminders(r: ReminderSettings, limit = 3): { date: string; time: string }[] {
  if (!r.start || !r.time || !r.repeat) return [];
  const step = r.repeat === 'daily' ? 1 : 7;
  const out: { date: string; time: string }[] = [];
  let date = r.start;
  while (out.length < limit && (!r.end || date <= r.end)) {
    out.push({ date, time: r.time });
    if (r.repeat === 'once') break;
    date = addDays(date, step);
  }
  return out;
}
