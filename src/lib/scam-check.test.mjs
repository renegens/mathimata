import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAnswer, scoreAnswers, progressLabel, nextUnanswered, linkNotice } from './scam-check.ts';
import { MESSAGES, SIGNS } from './scam-messages.ts';

test('message data is consistent', () => {
  assert.equal(MESSAGES.length, 10);
  assert.equal(new Set(MESSAGES.map((m) => m.id)).size, 10);
  assert.equal(MESSAGES.filter((m) => m.scam).length, 6);
  const signIds = SIGNS.map((s) => s.id);
  for (const m of MESSAGES) {
    assert.ok(m.explain && m.instead && m.body.length);
    for (const s of m.signs) assert.ok(signIds.includes(s));
    if (m.scam) assert.ok(m.signs.length > 0, m.id);
    else assert.deepEqual(m.signs, [], m.id);
    for (const l of m.links) assert.match(l.domain, /^[a-z0-9-]+\.example$/);
    if (m.signs.includes('link')) assert.ok(m.links.length > 0, m.id);
  }
  const genuineCode = MESSAGES.find((m) => m.id === 'bank-code-ok');
  assert.match(genuineCode.body[0], /320,00 € στο GR00 •••• 4567/);
});

test('evaluateAnswer', () => {
  const scam = { scam: true, signs: ['sender', 'link'] };
  const safe = { scam: false, signs: [] };
  const a = evaluateAnswer(scam, { verdict: 'scam', signs: ['link', 'offer'] });
  assert.equal(a.correct, true);
  const states = Object.fromEntries(a.signStates.map((s) => [s.id, s.state]));
  assert.deepEqual(states, { sender: 'missed', link: 'found', urgency: 'none', secrets: 'none', offer: 'extra' });
  assert.equal(evaluateAnswer(scam, { verdict: 'safe', signs: [] }).correct, false);
  assert.equal(evaluateAnswer(safe, { verdict: 'safe', signs: [] }).correct, true);
  assert.equal(evaluateAnswer(safe, { verdict: 'scam', signs: ['link'] }).correct, false);
  // signs are ignored when the learner said "safe"
  assert.ok(evaluateAnswer(scam, { verdict: 'safe', signs: ['link'] }).signStates.every((s) => s.state !== 'found'));
});

test('scoreAnswers, progress and next', () => {
  const ms = [
    { id: 'a', scam: true, signs: ['link'] },
    { id: 'b', scam: false, signs: [] },
    { id: 'c', scam: false, signs: [] },
  ];
  const s = scoreAnswers(ms, { a: { verdict: 'scam', signs: [] }, b: { verdict: 'scam', signs: [] } });
  assert.deepEqual(s, { total: 3, answered: 2, correct: 1, wrongIds: ['b'], done: false });
  assert.equal(scoreAnswers(ms, {}).answered, 0);
  assert.equal(scoreAnswers(ms, { a: { verdict: 'scam', signs: [] }, b: { verdict: 'safe', signs: [] }, c: { verdict: 'safe', signs: [] } }).done, true);
  assert.equal(progressLabel(7, 10), '7 από 10');
  assert.equal(nextUnanswered(['a', 'b', 'c'], { b: 1 }, 0), 2);
  assert.equal(nextUnanswered(['a', 'b', 'c'], { b: 1, c: 1 }, 2), 0);
  assert.equal(nextUnanswered(['a', 'b'], { a: 1, b: 1 }, 0), -1);
  assert.equal(linkNotice('x.example'), 'Σε πραγματικό μήνυμα αυτό θα άνοιγε: x.example');
});
