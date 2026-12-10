import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRACTICE_AMKA, normaliseAmka, amkaLengthMessage, amkaCheckDigitValid, identityMatches,
  doctorsFor, baseSlots, baseIsFree, firstFreeSlot, weekDates, weekStartOf, addDays, formatDate, dayShort,
  weekLabel, taskOneSlots, checkBooking, checkReschedule, firstAfterFive, bookingCode, buildIcs, foldIcsLine, isMorningWindow,
  DOCTORS, WEEK_STARTS,
} from './doctor.ts';

test('practice AMKA is invalid on purpose', () => {
  assert.equal(PRACTICE_AMKA.length, 11);
  assert.equal(amkaCheckDigitValid(PRACTICE_AMKA), false);
  assert.equal(amkaCheckDigitValid('12038500000'), true); // a number with a correct check digit, for contrast
});

test('AMKA normalisation and length message', () => {
  assert.equal(normaliseAmka('120385 07418'), '12038507418');
  assert.equal(amkaLengthMessage('12038507418'), '');
  assert.equal(amkaLengthMessage('120385 07418'), '');
  assert.equal(amkaLengthMessage('1203850741'), 'Λείπει 1 ψηφίο. Ο ΑΜΚΑ έχει 11 ψηφία.');
  assert.equal(amkaLengthMessage('12038507'), 'Λείπουν 3 ψηφία. Ο ΑΜΚΑ έχει 11 ψηφία.');
  assert.equal(amkaLengthMessage('120385074189'), 'Περισσεύει 1 ψηφίο. Ο ΑΜΚΑ έχει 11 ψηφία.');
  assert.equal(amkaLengthMessage('1203850741899'), 'Περισσεύουν 2 ψηφία. Ο ΑΜΚΑ έχει 11 ψηφία.');
  assert.match(amkaLengthMessage('1203850741a'), /μόνο ψηφία/);
  assert.equal(amkaLengthMessage('  '), 'Γράψε τον ΑΜΚΑ.');
});

test('identity', () => {
  assert.ok(identityMatches('120385 07418', 'ΔΟΚΙΜΑΚΗΣ'));
  assert.ok(identityMatches('12038507418', ' δοκιμακης '));
  assert.ok(!identityMatches('12038507419', 'Δοκιμάκης'));
  assert.ok(!identityMatches('12038507418', 'Δοκιμάκη'));
});

test('dates', () => {
  assert.deepEqual(weekDates('2027-01-11'), ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15']);
  assert.equal(weekStartOf('2027-01-15'), '2027-01-11');
  assert.equal(weekStartOf('2027-01-17'), '2027-01-11');
  assert.equal(addDays('2027-01-30', 3), '2027-02-02');
  assert.equal(formatDate('2027-01-13'), 'Τετάρτη 13 Ιανουαρίου 2027');
  assert.equal(dayShort('2027-01-11'), 'Δευ');
  assert.equal(weekLabel('2027-01-11'), '11–15 Ιανουαρίου 2027');
  assert.equal(weekLabel('2027-01-25'), '25–29 Ιανουαρίου 2027');
  assert.equal(weekLabel('2027-01-28'), '28 Ιανουαρίου – 1 Φεβρουαρίου 2027');
  assert.ok(isMorningWindow('09:00') && isMorningWindow('11:40'));
  assert.ok(!isMorningWindow('08:30') && !isMorningWindow('12:00') && !isMorningWindow('12:20'));
});

test('doctor lists', () => {
  assert.equal(doctorsFor('Παθολόγος', 'Λάρισα').length, 3);
  assert.ok(doctorsFor('Καρδιολόγος', 'Τρίκαλα').length === 0);
  for (const doctor of DOCTORS) assert.ok(firstFreeSlot(doctor.id), `${doctor.name} has a free slot`);
  assert.deepEqual(firstFreeSlot('a'), { date: '2027-01-11', time: '09:00' });
});

test('every doctor has slots in every week, sorted by time, with no duplicates', () => {
  for (const doctor of DOCTORS) {
    for (const week of WEEK_STARTS) {
      const free = weekDates(week).flatMap((date) => baseSlots(doctor.id, date).filter((slot) => !slot.booked));
      assert.ok(free.length > 0, `${doctor.id} ${week}`);
    }
    for (const date of weekDates(WEEK_STARTS[1])) {
      const times = baseSlots(doctor.id, date).map((slot) => slot.time);
      assert.deepEqual(times, [...times].sort());
      assert.equal(new Set(times).size, times.length);
    }
  }
  assert.deepEqual(baseSlots('a', '2027-02-01'), []);
  assert.deepEqual(baseSlots('a', '2027-01-16'), []);
});

test('task 1 has exactly one correct slot: doctor a, Wednesday 13 January, 09:40', () => {
  const fits = taskOneSlots();
  assert.ok(fits.length > 1, 'several slots fit the rules, only the first is correct');
  assert.deepEqual(fits[0], { doctorId: 'a', date: '2027-01-13', time: '09:40' });
  const correct = { specialty: 'Παθολόγος', area: 'Λάρισα', doctorId: 'a', date: '2027-01-13', time: '09:40' };
  assert.deepEqual(checkBooking(correct), []);
  // Every other free slot of every doctor fails at least one rule.
  let passing = 0;
  for (const doctor of DOCTORS) {
    for (const week of WEEK_STARTS) {
      for (const date of weekDates(week)) {
        for (const slot of baseSlots(doctor.id, date)) {
          if (slot.booked) continue;
          const failures = checkBooking({ specialty: doctor.specialty, area: doctor.area, doctorId: doctor.id, date, time: slot.time });
          if (failures.length === 0) passing += 1;
        }
      }
    }
  }
  assert.equal(passing, 1);
});

test('task 1 rule messages', () => {
  const base = { specialty: 'Παθολόγος', area: 'Λάρισα', doctorId: 'a', date: '2027-01-13', time: '09:40' };
  const ids = (change) => checkBooking({ ...base, ...change }).map((f) => f.id);
  assert.deepEqual(ids({ date: '2027-01-11', time: '09:00' }), ['monday']);
  assert.deepEqual(ids({ date: '2027-01-13', time: '12:20' }), ['morning']);
  assert.deepEqual(ids({ date: '2027-01-13', time: '08:30' }), ['morning']);
  assert.deepEqual(ids({ date: '2027-01-19', time: '09:40' }), ['week']);
  assert.deepEqual(ids({ specialty: 'Καρδιολόγος', doctorId: 'd' }), ['specialty']);
  assert.deepEqual(ids({ area: 'Βόλος', doctorId: 'g' }), ['area']);
  assert.deepEqual(ids({ doctorId: 'b', time: '10:20' }), ['earliest']);
  assert.deepEqual(ids({ date: '2027-01-14', time: '09:00' }), ['earliest']);
  assert.deepEqual(ids({ date: '2027-01-11', time: '08:30', doctorId: 'b' }), ['monday', 'morning']);
});

test('task 2 has exactly one correct slot: doctor a, Thursday 14 January, 17:20', () => {
  const current = { doctorId: 'a', date: '2027-01-13' };
  // The learner's Wednesday slot is theirs, so it is not free for anyone else.
  const isFree = (d, date, time) => baseIsFree(d, date, time) && !(d === 'a' && date === '2027-01-13' && time === '09:40');
  assert.deepEqual(firstAfterFive('a', '2027-01-11', isFree), { date: '2027-01-14', time: '17:20' });
  assert.deepEqual(checkReschedule(current, { doctorId: 'a', date: '2027-01-14', time: '17:20' }, isFree), []);
  const fails = (next) => checkReschedule(current, { doctorId: 'a', ...next }, isFree).map((f) => f.id);
  assert.deepEqual(fails({ date: '2027-01-14', time: '16:40' }), ['evening']);
  assert.deepEqual(fails({ date: '2027-01-15', time: '17:40' }), ['earliest']);
  assert.deepEqual(fails({ date: '2027-01-19', time: '17:20' }), ['week']);
  assert.deepEqual(checkReschedule(current, { doctorId: 'b', date: '2027-01-14', time: '17:20' }, isFree).map((f) => f.id), ['doctor']);
  let passing = 0;
  for (const date of weekDates('2027-01-11')) {
    for (const slot of baseSlots('a', date)) {
      if (slot.booked) continue;
      if (checkReschedule(current, { doctorId: 'a', date, time: slot.time }, isFree).length === 0) passing += 1;
    }
  }
  assert.equal(passing, 1);
  // Nothing after 17:00 is free on the Wednesday, the day with the obstacle.
  assert.ok(baseSlots('a', '2027-01-13').filter((s) => s.time > '17:00').every((s) => s.booked));
});

test('booking code', () => {
  assert.match(bookingCode(), /^RY-[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(bookingCode(() => 0), 'RY-AAAAAA');
});

test('ics file', () => {
  const ics = buildIcs({
    uid: 'RY-7K4M2Q@rantevou.example', date: '2027-01-13', time: '09:40', summary: 'Ραντεβού, Παθολόγος',
    location: 'Οδός Δοκιμής 12, Λάρισα', description: 'Κωδικός RY-7K4M2Q', stamp: '20261210T080000Z',
  });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(ics.includes('DTSTART;TZID=Europe/Athens:20270113T094000\r\n'));
  assert.ok(ics.includes('DTEND;TZID=Europe/Athens:20270113T101000\r\n'));
  assert.ok(ics.includes('TZID:Europe/Athens'));
  assert.ok(ics.includes('SUMMARY:Ραντεβού\\, Παθολόγος'));
  assert.ok(!ics.includes('http'));
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  const late = buildIcs({ uid: 'x', date: '2027-01-14', time: '23:50', summary: 's', location: 'l', description: 'd', stamp: '20261210T080000Z' });
  assert.ok(late.includes('DTEND;TZID=Europe/Athens:20270115T002000'));
});

test('ics line folding keeps characters whole', () => {
  const folded = foldIcsLine('DESCRIPTION:' + 'ά'.repeat(60));
  const lines = folded.split('\r\n');
  assert.ok(lines.length > 1);
  assert.ok(lines.slice(1).every((line) => line.startsWith(' ')));
  assert.equal(lines.map((line, i) => (i ? line.slice(1) : line)).join(''), 'DESCRIPTION:' + 'ά'.repeat(60));
});
