import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MESSAGES, PRESCRIPTION_CODE, CORRECT_MESSAGE_ID, pickVerdict, linkNotice, MEDICINES, addDays, formatDate, weekdayName,
  lastDayOfCourse, daysInclusive, QUESTIONS, checkAnswer, entryLengthMessage, checkEntry, boxesTotalCents, patientPaysCents,
  insurerPaysCents, formatEuro, checkPaid, checkReminder, nextReminders, MORNING_END, START_DATE, VALID_UNTIL,
} from './eprescription.ts';

const good = { title: 'Δοκιμοσίνη πρωί', time: '08:00', repeat: 'daily', start: '2027-01-14', end: '2027-01-23' };

test('exactly one message is the right prescription', () => {
  assert.equal(MESSAGES.length, 6);
  assert.equal(MESSAGES.filter((m) => pickVerdict(m.id).correct).length, 1);
  assert.equal(pickVerdict(CORRECT_MESSAGE_ID).correct, true);
  assert.equal(PRESCRIPTION_CODE.length, 13);
  assert.ok(MESSAGES.find((m) => m.id === 'mine').body.some((l) => l.includes(PRESCRIPTION_CODE)));
});

test('each wrong pick has its own feedback', () => {
  const texts = MESSAGES.filter((m) => m.kind !== 'mine').map((m) => pickVerdict(m.id).text);
  assert.ok(texts.every((t) => t.length > 20));
  assert.match(pickVerdict('used').text, /εκτελεστεί/);
  assert.match(pickVerdict('mother').text, /μητέρα/);
  assert.match(pickVerdict('scam-delivery').text, /syntagi-apostoli\.example/);
  assert.equal(pickVerdict('nope').correct, false);
  assert.match(linkNotice('syntagi.example'), /syntagi\.example/);
});

test('scam sender is masked and uses no real numbers', () => {
  const scam = MESSAGES.find((m) => m.kind === 'scam');
  assert.match(scam.sender, /^69• ••• ••\d\d$/);
});

test('date math is inclusive of the first day', () => {
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(formatDate('2027-01-23'), '23/01/2027');
  assert.equal(weekdayName('2027-01-13'), 'Τετάρτη');
  assert.equal(weekdayName('2027-01-14'), 'Πέμπτη');
  assert.equal(lastDayOfCourse('2027-01-14', 10), '2027-01-23');
  assert.equal(daysInclusive('2027-01-14', '2027-01-23'), 10);
  assert.equal(MORNING_END, '2027-01-23');
  assert.equal(daysInclusive(START_DATE, MORNING_END), MEDICINES[0].days);
});

test('questions have one correct answer each and agree with the data', () => {
  for (const q of QUESTIONS) {
    assert.equal(q.options.filter((o) => o.value === q.answer).length, 1);
    assert.equal(checkAnswer(q.id, q.answer), true);
    assert.equal(q.options.filter((o) => checkAnswer(q.id, o.value)).length, 1);
  }
  assert.equal(checkAnswer('q-last', '2027-01-24'), false);
  assert.equal(checkAnswer('q-valid', VALID_UNTIL), true);
  assert.equal(checkAnswer('q-pills', '2'), true);
});

test('code and AMKA entry', () => {
  assert.equal(entryLengthMessage(''), 'Γράψε τον αριθμό της συνταγής ή τον ΑΜΚΑ.');
  assert.match(entryLengthMessage('12ab'), /μόνο ψηφία/);
  assert.match(entryLengthMessage('123456789012'), /Έγραψες 12 ψηφία/);
  assert.match(entryLengthMessage('1'), /Έγραψες 1 ψηφίο\./);
  assert.equal(entryLengthMessage('2701 3400 5812 6'), '');
  assert.deepEqual(checkEntry('2701340058126'), { ok: true, via: 'code' });
  assert.deepEqual(checkEntry('2701-3400-5812-6'), { ok: true, via: 'code' });
  assert.deepEqual(checkEntry('120385 07418'), { ok: true, via: 'amka' });
  assert.match(checkEntry('2611170041907').message, /παλιάς/);
  assert.match(checkEntry('2701110032845').message, /μητέρας/);
  assert.match(checkEntry('2701340058127').message, /ψηφίο προς ψηφίο/);
  assert.match(checkEntry('12038507419').message, /ΑΜΚΑ/);
  assert.equal(checkEntry('123').ok, false);
});

test('amount to pay is exact in cents', () => {
  assert.equal(boxesTotalCents(), 835 + 2 * 630);
  assert.equal(boxesTotalCents(), 2095);
  assert.equal(patientPaysCents(), 524); // 523,75 cents rounds half up
  assert.equal(insurerPaysCents(), 1571);
  assert.equal(formatEuro(524), '5,24 €');
  assert.equal(formatEuro(2095), '20,95 €');
  assert.equal(formatEuro(500), '5,00 €');
});

test('checkPaid accepts the right amount and explains the typical mistakes', () => {
  assert.equal(checkPaid('5,24').ok, true);
  assert.equal(checkPaid('5,24 €').ok, true);
  assert.equal(checkPaid('5.24').ok, true);
  assert.match(checkPaid('20,95').message, /σύνολο/);
  assert.match(checkPaid('15,71').message, /ταμείο/);
  assert.match(checkPaid('3,66').message, /2 κουτιά/);
  assert.match(checkPaid('7,00').message, /Δεν βγαίνει/);
  assert.match(checkPaid('5').message, /δύο δεκαδικά/);
  assert.match(checkPaid('').message, /δύο δεκαδικά/);
});

test('reminder checker', () => {
  assert.deepEqual(checkReminder(good), { ok: true, problems: [] });
  assert.equal(checkReminder({ ...good, title: 'Παράδειγμαλ βράδυ' }).ok, false);
  assert.match(checkReminder({ ...good, title: 'Παράδειγμαλ βράδυ' }).problems[0], /βραδινό/);
  assert.match(checkReminder({ ...good, title: '' }).problems[0], /τίτλο/);
  assert.match(checkReminder({ ...good, title: 'Φάρμακο' }).problems[0], /Δοκιμοσίνη/);
  assert.equal(checkReminder({ ...good, title: 'ΔΟΚΙΜΟΣΙΝΗ' }).ok, true);
  assert.match(checkReminder({ ...good, time: '20:00' }).problems[0], /ώρα/);
  assert.match(checkReminder({ ...good, repeat: 'weekly' }).problems[0], /κάθε μέρα/);
  assert.match(checkReminder({ ...good, repeat: '' }).problems[0], /κάθε μέρα/);
  assert.match(checkReminder({ ...good, start: '2027-01-13' }).problems[0], /έναρξης/);
  assert.match(checkReminder({ ...good, end: '' }).problems[0], /λήξης/);
  assert.match(checkReminder({ ...good, end: '2027-01-24' }).problems[0], /μετά το τέλος/);
  assert.match(checkReminder({ ...good, end: '2027-01-22' }).problems[0], /10 ημέρες/);
  assert.equal(checkReminder({ title: '', time: '', repeat: '', start: '', end: '' }).problems.length, 5);
});

test('next reminders', () => {
  assert.deepEqual(nextReminders(good), [
    { date: '2027-01-14', time: '08:00' }, { date: '2027-01-15', time: '08:00' }, { date: '2027-01-16', time: '08:00' },
  ]);
  assert.equal(nextReminders({ ...good, repeat: 'once' }).length, 1);
  assert.deepEqual(nextReminders({ ...good, repeat: 'weekly' }).map((x) => x.date), ['2027-01-14', '2027-01-21']);
  assert.equal(nextReminders({ ...good, end: '2027-01-15' }).length, 2);
  assert.equal(nextReminders({ ...good, end: '' }).length, 3);
  assert.deepEqual(nextReminders({ ...good, start: '' }), []);
});
