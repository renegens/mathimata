import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCredentials, normalisePhone, samePhone, maskPhone, containsSentence, verificationCode } from './declaration.ts';

const expected = { user: 'mathitis28', password: 'Askisi-2027' };

test('credentials', () => {
  assert.equal(checkCredentials('mathitis28', 'Askisi-2027', expected), 'ok');
  assert.equal(checkCredentials(' Mathitis28 ', 'Askisi-2027', expected), 'ok');
  assert.equal(checkCredentials('mathitis28', 'aSKISI-2027', expected), 'caps');
  assert.equal(checkCredentials('mathitis28', 'askisi-2027', expected), 'wrong');
  assert.equal(checkCredentials('mathitis28', '', expected), 'wrong');
  assert.equal(checkCredentials('allos', 'Askisi-2027', expected), 'wrong');
});

test('phones', () => {
  assert.equal(normalisePhone('690 000 0115'), '6900000115');
  assert.equal(normalisePhone('+30 690 000 0115'), '6900000115');
  assert.equal(normalisePhone('0030 6900000115'), '6900000115');
  assert.ok(samePhone('6900000115', '+306900000115'));
  assert.ok(!samePhone('6900000042', '6900000115'));
  assert.ok(!samePhone('', ''));
  assert.equal(maskPhone('6900000115'), '••• ••15');
});

test('sentence', () => {
  const s = 'Δηλώνω ότι το παιδί μου θα το παραλαμβάνει η γιαγιά του.';
  assert.ok(containsSentence('Προσοχή.  ΔΗΛΩΝΩ οτι το παιδι μου\nθα το παραλαμβανει η γιαγια του. Ευχαριστώ', s));
  assert.ok(!containsSentence('Δηλώνω ότι το παιδί μου θα το παραλαμβάνει ο παππούς του.', s));
});

test('verification code', () => {
  let n = 0;
  const code = verificationCode(() => ((n++ * 7) % 32) / 32);
  assert.match(code, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
  assert.match(verificationCode(), /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.equal(verificationCode(() => 0.999999), 'ZZZZ'.replace(/Z/g, '9') + '-9999-9999-9999');
});
