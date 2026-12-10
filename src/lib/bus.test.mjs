import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CITIES, CATEGORIES, NOTE, fareCents, routeInfo, formatEuro, formatLongDate, addDaysIso, todayIso, isIsoDate,
  formatDuration, minutesOf, timeOf, searchBlocker, searchMismatches, departuresFor, departureProblems, fittingDeparture,
  passengerProblems, checkContact, seatInfo, seatLabel, seatProblem, hasFrontSeat, TAKEN_SEATS, SEAT_ROWS, computeBooking, targetCents,
  bookingCode, patternCells, buildBusIcs, INSURANCE_CENTS, PREMIUM_CENTS,
} from './bus.ts';

const goodSearch = { from: 'Λάρισα', to: 'Θεσσαλονίκη', oneWay: true, date: '2027-01-23', counts: { adult: 1, senior: 1, student: 0, child: 0 } };

test('the note date is a Saturday and dates read in Greek', () => {
  assert.equal(formatLongDate('2027-01-23'), 'Σάββατο 23 Ιανουαρίου 2027');
  assert.equal(formatLongDate('2026-12-10'), 'Πέμπτη 10 Δεκεμβρίου 2026');
  assert.equal(addDaysIso('2026-12-31', 1), '2027-01-01');
  assert.equal(todayIso(new Date(2026, 11, 9, 23, 59)), '2026-12-09');
  assert.ok(isIsoDate('2027-01-23'));
  assert.ok(!isIsoDate('2027-02-30'));
  assert.ok(!isIsoDate(''));
});

test('times and durations', () => {
  assert.equal(timeOf(minutesOf('08:45') + 140), '11:05');
  assert.equal(formatDuration(140), '2 ώρες 20 λεπτά');
  assert.equal(formatDuration(60), '1 ώρα');
  assert.equal(formatDuration(55), '55 λεπτά');
});

test('fares are exact in cents', () => {
  assert.equal(fareCents(2200, 'adult'), 2200);
  assert.equal(fareCents(2200, 'senior'), 1650);
  assert.equal(fareCents(2200, 'student'), 1760);
  assert.equal(fareCents(2200, 'child'), 1100);
  assert.equal(fareCents(2250, 'senior'), 1688); // 16,875 rounds half up
  assert.equal(formatEuro(1650), '16,50 €');
  for (const a of CITIES) for (const b of CITIES) {
    if (a === b) assert.equal(routeInfo(a, b), null);
    else assert.ok(routeInfo(a, b), `${a}-${b}`);
  }
});

test('search with wrong values is allowed, the note mismatches are listed', () => {
  assert.equal(searchBlocker(goodSearch), '');
  assert.deepEqual(searchMismatches(goodSearch), []);
  assert.equal(searchBlocker({ ...goodSearch, to: 'Λάρισα' }).startsWith('Η πόλη αναχώρησης'), true);
  assert.match(searchBlocker({ ...goodSearch, date: '' }), /ημερομηνία/);
  assert.match(searchBlocker({ ...goodSearch, counts: { adult: 0, senior: 0, student: 0, child: 0 } }), /ένας επιβάτης/);
  const reversed = searchMismatches({ ...goodSearch, from: 'Θεσσαλονίκη', to: 'Λάρισα' });
  assert.equal(reversed.length, 1);
  assert.match(reversed[0], /από Λάρισα προς Θεσσαλονίκη/);
  assert.match(searchMismatches({ ...goodSearch, oneWay: false })[0], /μόνο μετάβαση/);
  assert.match(searchMismatches({ ...goodSearch, date: '2026-12-10' })[0], /Το σημείωμα λέει Σάββατο 23 Ιανουαρίου 2027/);
  assert.match(searchMismatches({ ...goodSearch, counts: { adult: 1, senior: 0, student: 0, child: 0 } })[0], /2 επιβάτες.*έχει 1/);
  assert.equal(searchMismatches({ from: 'Αθήνα', to: 'Βόλος', oneWay: false, date: '2026-12-10', counts: { adult: 1, senior: 0, student: 0, child: 0 } }).length, 4);
});

test('exactly one departure fits the note', () => {
  const list = departuresFor('Λάρισα', 'Θεσσαλονίκη', NOTE.date);
  assert.equal(list.length, 6);
  const fits = list.filter((d) => departureProblems(d).length === 0);
  assert.deepEqual(fits.map((d) => [d.depart, d.arrive, d.via]), [['08:45', '11:05', null]]);
  assert.equal(fittingDeparture()?.depart, '08:45');
  // Every other departure fails for its own reason.
  const reasons = Object.fromEntries(list.map((d) => [d.depart, departureProblems(d)]));
  assert.match(reasons['06:15'][0], /εξαντληθεί/);
  assert.match(reasons['07:30'][0], /αλλαγή στην Κατερίνη/);
  assert.match(reasons['09:50'][0], /φτάνει στις 12:10/);
  assert.match(reasons['10:30'].join(' '), /αλλαγή/);
  assert.match(reasons['13:00'][0], /πριν τις 12:00/);
  // The same timetable exists for the reversed direction.
  assert.equal(departuresFor('Θεσσαλονίκη', 'Λάρισα', NOTE.date).length, 6);
  assert.equal(departuresFor('Λάρισα', 'Λάρισα', NOTE.date).length, 0);
});

test('passengers: names of the note and the right category', () => {
  const ok = [
    { first: 'κώστας', last: 'ΔΟΚΙΜΑΚΗΣ', category: 'adult' },
    { first: 'Μαρία', last: 'Δοκιμάκη', category: 'senior' },
  ];
  assert.deepEqual(passengerProblems(ok), ['', '']);
  assert.deepEqual(passengerProblems([ok[1], ok[0]]), ['', '']); // any order
  const both = passengerProblems([ok[0], { ...ok[1], category: 'adult' }]);
  assert.equal(both[0], '');
  assert.match(both[1], /Η Μαρία είναι 67 ετών.*65\+/);
  assert.match(passengerProblems([{ ...ok[0], category: 'senior' }, ok[1]])[0], /Ο Κώστας ταξιδεύει με πλήρες/);
  assert.match(passengerProblems([{ first: '', last: '', category: 'adult' }])[0], /όνομα και επώνυμο/);
  assert.match(passengerProblems([{ first: 'Νίκος', last: 'Παπαδόπουλος', category: 'adult' }])[0], /δεν είναι ένα από τα δύο/);
  assert.match(passengerProblems([ok[0], ok[0]])[1], /ήδη μπει/);
});

test('contact is compared normalised', () => {
  assert.deepEqual(checkContact(' Kostas@Dokimakis.Example ', '+30 690 000 0133'), { email: '', mobile: '' });
  assert.match(checkContact('kostas', '').email, /μορφή/);
  assert.match(checkContact('', '').email, /Γράψε το email/);
  assert.match(checkContact('maria@dokimakis.example', '').email, /δεν είναι αυτό/);
  assert.match(checkContact('', '6900000042').mobile, /δεν είναι αυτό/);
  assert.match(checkContact('', '').mobile, /Γράψε το κινητό/);
});

test('seat layout: 2 + 2, window seats, front rows', () => {
  assert.equal(SEAT_ROWS * 4, 44);
  assert.deepEqual([1, 2, 3, 4].map((n) => seatInfo(n).window), [true, false, false, true]);
  assert.deepEqual([1, 2, 3, 4].map((n) => seatInfo(n).side), ['left', 'left', 'right', 'right']);
  assert.equal(seatInfo(8).front, true);
  assert.equal(seatInfo(9).front, false);
  assert.equal(seatLabel(15), 'Θέση 15, διάδρομος, ελεύθερη');
  assert.equal(seatLabel(13), 'Θέση 13, παράθυρο, ελεύθερη');
  assert.equal(seatLabel(4), 'Θέση 4, παράθυρο, μπροστινή σειρά, κατειλημμένη');
  assert.ok(hasFrontSeat([1, 30]));
  assert.ok(!hasFrontSeat([13, 14]));
});

test('seat rules', () => {
  assert.equal(seatProblem([13, 14]), '');
  assert.equal(seatProblem([15, 16]), '');
  assert.equal(seatProblem([19, 20]), '');
  assert.equal(seatProblem([37, 38]), '');
  assert.match(seatProblem([13]), /ακριβώς 2.*Έχεις διαλέξει 1/);
  assert.match(seatProblem([13, 14, 15]), /Έχεις διαλέξει 3/);
  assert.match(seatProblem([13, 17]), /διαφορετικές σειρές/);
  assert.match(seatProblem([22, 23]), /διάδρομος/); // next to each other by number, but across the aisle
  assert.match(seatProblem([13, 16]), /διάδρομος/);
  assert.match(seatProblem([5, 3]), /διαφορετικές σειρές/);
  assert.equal(TAKEN_SEATS.length, new Set(TAKEN_SEATS).size);
  // At least four valid pairs are free and outside the front rows, so there is a choice.
  const freePairs = [];
  for (let n = 1; n < 44; n++) {
    if (seatProblem([n, n + 1]) === '' && ![n, n + 1].some((s) => seatInfo(s).taken) && !hasFrontSeat([n, n + 1])) freePairs.push([n, n + 1]);
  }
  assert.deepEqual(freePairs, [[13, 14], [15, 16], [19, 20], [37, 38]]);
  // The front row trap is reachable: a free valid pair in row 1.
  assert.equal(seatProblem([1, 2]), '');
  assert.ok(!seatInfo(1).taken && !seatInfo(2).taken);
});

test('totals and target', () => {
  assert.equal(targetCents(), 3850);
  assert.equal(formatEuro(targetCents()), '38,50 €');
  const base = { adultCents: 2200, categories: ['adult', 'senior'], insurance: false, premium: false };
  assert.deepEqual(computeBooking(base), { fares: [2200, 1650], subtotal: 3850, insurance: 0, premium: 0, total: 3850 });
  assert.equal(computeBooking({ ...base, insurance: true }).total, 3850 + 2 * INSURANCE_CENTS);
  assert.equal(computeBooking({ ...base, premium: true }).total, 3850 + PREMIUM_CENTS);
  assert.equal(computeBooking({ ...base, insurance: true, premium: true }).total, 3850 + 580 + 150);
  assert.equal(computeBooking({ ...base, categories: ['adult', 'adult'] }).total, 4400);
});

test('only the correct combination reaches the target total', () => {
  const target = targetCents();
  const reaching = [];
  for (const a of CITIES) for (const b of CITIES) {
    const route = routeInfo(a, b);
    if (!route) continue;
    for (const c1 of CATEGORIES) for (const c2 of CATEGORIES) {
      for (const insurance of [false, true]) for (const premium of [false, true]) {
        const total = computeBooking({ adultCents: route.adultCents, categories: [c1, c2], insurance, premium }).total;
        if (total === target) reaching.push([a, b, c1, c2, insurance, premium].join('/'));
      }
    }
  }
  // Each direction of the route and both orders of the two passengers give the same total; nothing else does.
  assert.deepEqual(reaching.sort(), [
    'Θεσσαλονίκη/Λάρισα/adult/senior/false/false',
    'Θεσσαλονίκη/Λάρισα/senior/adult/false/false',
    'Λάρισα/Θεσσαλονίκη/adult/senior/false/false',
    'Λάρισα/Θεσσαλονίκη/senior/adult/false/false',
  ]);
});

test('booking code and decorative pattern', () => {
  assert.match(bookingCode(() => 0), /^ΟΔ-AAAAAA$/);
  assert.match(bookingCode(), /^ΟΔ-[A-HJ-NP-Z2-9]{6}$/);
  const cells = patternCells('ΟΔ-7K4M2Q-13');
  assert.equal(cells.length, 7);
  assert.ok(cells.every((row) => row.length === 7 && row.every((c, i) => c === row[6 - i])));
  assert.deepEqual(cells, patternCells('ΟΔ-7K4M2Q-13'));
  assert.notDeepEqual(cells, patternCells('ΟΔ-7K4M2Q-14'));
});

test('ics file', () => {
  const ics = buildBusIcs({
    uid: 'ΟΔ-7K4M2Q@odoiporos.example', date: '2027-01-23', depart: '08:45', arrive: '11:05',
    summary: 'Λεωφορείο Λάρισα → Θεσσαλονίκη (προσομοίωση)', location: 'Σταθμός Λάρισας (φανταστικός)',
    description: 'Θέσεις 13, 14; κωδικός ΟΔ-7K4M2Q', stamp: '20261210T080000Z',
  });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(ics.includes('DTSTART;TZID=Europe/Athens:20270123T084500\r\n'));
  assert.ok(ics.includes('DTEND;TZID=Europe/Athens:20270123T110500\r\n'));
  assert.ok(ics.includes('TRIGGER:-PT1H'));
  assert.ok(ics.replace(/\r\n /g, '').includes('Θέσεις 13\\, 14\\; κωδικός'));
  assert.ok(!ics.includes('http'));
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
});
