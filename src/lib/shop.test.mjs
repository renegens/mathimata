import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRODUCTS, LIST, formatEuro, failedRequirements, foldCoupon, couponPercent, computeTotals, targetCents,
  formatCardNumber, luhnValid, parseExpiry, formatExpiry, sameExpiry, sameName, normaliseStreet, addressMismatches,
} from './shop.ts';

test('money formatting', () => {
  assert.equal(formatEuro(2691), '26,91 €');
  assert.equal(formatEuro(5), '0,05 €');
  assert.equal(formatEuro(123456), '1.234,56 €');
});

test('only the first kettle fits the list', () => {
  const fits = PRODUCTS.filter((p) => failedRequirements(p).length === 0).map((p) => p.id);
  assert.deepEqual(fits, ['zefyros']);
  for (const p of PRODUCTS.slice(1)) assert.equal(failedRequirements(p).length, 1, p.id);
});

test('coupon tolerates case, accents, spaces and Latin look-alikes', () => {
  for (const code of ['ΧΕΙΜΩΝΑΣ10', 'χειμωνας10', ' χειμώνας 10 ', 'XEIMΩNAΣ10', 'xeimwnas10', 'XEIMONAS10']) {
    assert.equal(couponPercent(code), 10, code);
  }
  for (const code of ['', 'ΧΕΙΜΩΝΑΣ20', 'ΧΕΙΜΩΝΑΣ', 'ΚΑΛΟΚΑΙΡΙ10']) assert.equal(couponPercent(code), 0, code);
  assert.equal(foldCoupon('ΧΕΙΜΩΝΑΣ10'), foldCoupon('XEIMONAΣ10'));
});

test('totals and target', () => {
  assert.equal(targetCents(), 2691);
  const base = { unitCents: 2990, quantity: 1, percentOff: 10, warranty: false, express: false };
  assert.deepEqual(computeTotals(base), { subtotal: 2990, discount: 299, warranty: 0, shipping: 0, total: 2691 });
  assert.equal(computeTotals({ ...base, warranty: true }).total, 3681);
  assert.equal(computeTotals({ ...base, express: true }).total, 3381);
  assert.equal(computeTotals({ ...base, percentOff: 0 }).total, 2990);
  assert.equal(computeTotals({ ...base, unitCents: 1005, percentOff: 10 }).discount, 101); // 100,5 rounds up
  assert.equal(computeTotals({ ...base, quantity: 2 }).total, 5382);
});

test('no wrong combination reaches the target', () => {
  const target = targetCents();
  for (const p of PRODUCTS.slice(1)) {
    for (const percentOff of [0, 10]) for (const warranty of [false, true]) for (const express of [false, true]) {
      assert.notEqual(computeTotals({ unitCents: p.priceCents, quantity: 1, percentOff, warranty, express }).total, target);
    }
  }
});

test('card helpers', () => {
  assert.equal(formatCardNumber('42424242 4242'), '4242 4242 4242');
  assert.equal(formatCardNumber('4242-4242-4242-4242-99'), '4242 4242 4242 4242');
  assert.ok(luhnValid('4242 4242 4242 4242'));
  assert.ok(!luhnValid('4242 4242 4242 4243'));
  assert.ok(!luhnValid('1234'));
  assert.deepEqual(parseExpiry('12/29'), { month: 12, year: 29 });
  assert.deepEqual(parseExpiry('12 / 2029'), { month: 12, year: 29 });
  assert.equal(parseExpiry('13/29'), null);
  assert.equal(parseExpiry('1/9'), null);
  assert.equal(formatExpiry('1229'), '12/29');
  assert.equal(formatExpiry('12'), '12');
  assert.ok(sameExpiry('1229', LIST.card.expiry));
  assert.ok(!sameExpiry('12/28', LIST.card.expiry));
});

test('address', () => {
  assert.ok(sameName('ΔΟΚΙΜΑΚΗ ελένη', 'Ελένη Δοκιμάκη'));
  assert.ok(!sameName('Ελένη', 'Ελένη Δοκιμάκη'));
  assert.equal(normaliseStreet('ΟΔ. ΑΝΘΕΩΝ, 12'), 'ΑΝΘΕΩΝ 12');
  assert.equal(normaliseStreet('Οδός  ανθέων 12'), 'ΑΝΘΕΩΝ 12');
  const ok = { name: 'ελενη δοκιμακη', street: 'ανθεων 12', postcode: '111 11', city: 'αθήνα', phone: '+30 6900000118' };
  assert.deepEqual(addressMismatches(ok), []);
  assert.deepEqual(addressMismatches({ ...ok, street: 'Ανθέων 21', phone: '6900000042' }), ['street', 'phone']);
});
