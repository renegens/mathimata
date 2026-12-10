import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCents, normaliseIban, ibanLengthMessage, normaliseName, includesText, maskIban, randomCode } from './practice.ts';

test('parseCents', () => {
  assert.equal(parseCents('320,00'), 32000);
  assert.equal(parseCents(' 320.00 € '), 32000);
  assert.equal(parseCents('€320,00'), 32000);
  assert.equal(parseCents('1.240,00'), 124000);
  assert.equal(parseCents('85,4'), null);
  assert.equal(parseCents('abc'), null);
  assert.equal(parseCents('320'), null);
});

test('IBAN', () => {
  const iban = 'GR0001234560000000001234567';
  assert.equal(iban.length, 27);
  assert.equal(normaliseIban(' gr00 0123 4560 0000 0000 1234 567 '), iban);
  assert.equal(ibanLengthMessage(iban), '');
  assert.match(ibanLengthMessage(iban.slice(1)), /^Λείπει 1 χαρακτήρας/);
  assert.match(ibanLengthMessage(iban.slice(3)), /^Λείπουν 3 χαρακτήρες/);
  assert.match(ibanLengthMessage(iban + '12'), /^Περισσεύουν 2 χαρακτήρες/);
  assert.equal(maskIban(iban), 'GR00 •••• 4567');
});

test('names and text', () => {
  assert.equal(normaliseName('  Ελένη   Παπαδημητρίου '), normaliseName('ΕΛΕΝΗ ΠΑΠΑΔΗΜΗΤΡΙΟΥ'));
  assert.notEqual(normaliseName('Ελένη Παπαδημητρίου'), normaliseName('Ελένη Παπαδοπούλου'));
  assert.ok(includesText('ενοικιο ιανουαριου 2027 - Δ. Παπας', 'Ενοίκιο Ιανουαρίου 2027'));
  assert.ok(!includesText('ενοικιο φεβρουαριου 2027', 'Ενοίκιο Ιανουαρίου 2027'));
});

test('randomCode is six digits', () => {
  for (const r of [0, 0.5, 0.999999]) assert.match(randomCode(() => r), /^\d{6}$/);
});
