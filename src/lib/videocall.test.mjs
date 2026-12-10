import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INVITATIONS, RIGHT_INVITATION_ID, linkVerdict, checkJoin, nameMatches, audioHint, startMeeting, reduceMeeting,
  childrenInMessage, unfinished, allMistakes, shareBlocked, noiseAllowed, MISTAKE_TEXT, TASKS, SHARE_OPTIONS, MEETING_LINK, MEETING_WHEN,
} from './videocall.ts';

const run = (state, ...events) => events.reduce((s, e) => reduceMeeting(s, e), state);
const toHandSpeak = () => run(startMeeting(), { type: 'chat', text: 'Αριθμός παιδιών: 1' }, { type: 'hand' });
const toShare = () => run(toHandSpeak(), { type: 'mic' }, { type: 'spoke' }, { type: 'mic' }, { type: 'hand' });

test('exactly one invitation is right and matches the PDF data', () => {
  assert.equal(INVITATIONS.length, 3);
  assert.equal(INVITATIONS.filter((i) => linkVerdict(i.id).correct).length, 1);
  const right = INVITATIONS.find((i) => i.id === RIGHT_INVITATION_ID);
  assert.equal(right.link, MEETING_LINK);
  assert.ok(right.body.some((l) => l.includes(MEETING_WHEN)));
});

test('wrong invitations get specific feedback and a mistake', () => {
  const old = linkVerdict('ekd-2026');
  assert.match(old.text, /2026/);
  assert.equal(old.mistake, 'old-invite');
  const scam = linkVerdict('login-scam');
  assert.match(scam.text, /synantisi-login\.example/);
  assert.match(scam.text, /κωδικό/);
  assert.equal(scam.mistake, 'scam-invite');
  assert.equal(linkVerdict('ekd-2027').mistake, '');
  const scamMail = INVITATIONS.find((i) => i.kind === 'scam');
  assert.match(scamMail.from, /synantisi-login\.example$/);
  assert.match(scamMail.preview, /κωδικό του email/);
});

test('name check ignores case and accents', () => {
  assert.ok(nameMatches('Κώστας Δοκιμάκης'));
  assert.ok(nameMatches('  κωστας   δοκιμακης '));
  assert.ok(nameMatches('ΚΩΣΤΑΣ ΔΟΚΙΜΑΚΗΣ'));
  assert.ok(!nameMatches('Κώστας'));
  assert.ok(!nameMatches('Κώστα Δοκιμάκη'));
  assert.ok(!nameMatches(''));
});

test('joining needs the right name and a muted microphone', () => {
  assert.deepEqual(checkJoin({ name: 'Κώστας Δοκιμάκης', micOn: false }), { ok: true, problems: [], mistakes: [] });
  const wrongName = checkJoin({ name: 'Κώστας', micOn: false });
  assert.equal(wrongName.ok, false);
  assert.deepEqual(wrongName.mistakes, ['wrong-name']);
  const mic = checkJoin({ name: 'Κώστας Δοκιμάκης', micOn: true });
  assert.equal(mic.ok, false);
  assert.match(mic.problems[0], /κλειστό μικρόφωνο/);
  assert.deepEqual(mic.mistakes, ['mic-on-join']);
  const both = checkJoin({ name: '', micOn: true });
  assert.equal(both.problems.length, 2);
  assert.match(both.problems[0], /Γράψε/);
});

test('audio hint mentions echo for speakers only', () => {
  assert.match(audioHint('speakers'), /ηχώ/);
  assert.match(audioHint('headphones'), /δεν ακούγεται ηχώ/);
});

test('children number in a chat message', () => {
  assert.equal(childrenInMessage('Αριθμός παιδιών: 1'), 1);
  assert.equal(childrenInMessage('1 παιδί'), 1);
  assert.equal(childrenInMessage('ένα παιδί'), 1);
  assert.equal(childrenInMessage('Ένα'), 1);
  assert.equal(childrenInMessage('δύο'), 2);
  assert.equal(childrenInMessage('2 παιδιά'), 2);
  assert.equal(childrenInMessage('Γεια σας'), null);
});

test('the meeting starts muted with the first request', () => {
  const s = startMeeting();
  assert.equal(s.muted, true);
  assert.equal(s.camera, false);
  assert.equal(s.stage, 'chat');
  assert.equal(s.done.join, true);
  assert.match(s.banner, /αριθμό των παιδιών/);
});

test('happy path: every request in order', () => {
  let s = startMeeting();
  s = run(s, { type: 'chat', text: 'Αριθμός παιδιών: 1' });
  assert.equal(s.stage, 'hand-raise');
  assert.equal(s.done.chat, true);
  assert.match(s.banner, /σηκώσει το χέρι/);
  s = run(s, { type: 'hand' });
  assert.equal(s.stage, 'hand-speak');
  assert.match(s.banner, /Κώστα, πες μας/);
  s = run(s, { type: 'mic' });
  assert.equal(s.muted, false);
  s = run(s, { type: 'spoke' });
  assert.equal(s.stage, 'hand-remute');
  assert.match(s.banner, /Κλείστε τα μικρόφωνα όταν δεν μιλάτε/);
  s = run(s, { type: 'mic' });
  assert.equal(s.stage, 'hand-remute', 'hand still up');
  s = run(s, { type: 'hand' });
  assert.equal(s.stage, 'share');
  assert.equal(s.done.hand, true);
  assert.match(s.banner, /κόστος της εκδρομής/);
  s = run(s, { type: 'share', choice: 'sheet' });
  assert.equal(s.sharing, true);
  assert.equal(s.stage, 'share-stop');
  s = run(s, { type: 'stop-share' });
  assert.equal(s.sharing, false);
  assert.equal(s.stage, 'camera');
  assert.equal(s.done.share, true);
  assert.match(s.banner, /κάμερες/);
  s = run(s, { type: 'camera' });
  assert.equal(s.stage, 'photo');
  assert.equal(s.done.camera, true);
  assert.equal(s.backgroundTip, true);
  s = run(s, { type: 'photo-done' });
  assert.equal(s.stage, 'leave');
  assert.match(s.banner, /η συνάντηση τελείωσε/);
  s = run(s, { type: 'leave', scope: 'me' });
  assert.equal(s.stage, 'left');
  assert.equal(s.done.leave, true);
  assert.deepEqual(unfinished(s), []);
  assert.deepEqual(s.mistakes, []);
  assert.equal(TASKS.length, 6);
  assert.ok(Object.values(s.done).every(Boolean));
});

test('trap: wrong or missing number in the chat does not move on', () => {
  let s = run(startMeeting(), { type: 'chat', text: 'Γεια σας' });
  assert.equal(s.stage, 'chat');
  assert.match(s.notice.text, /αριθμό/);
  s = run(s, { type: 'chat', text: '3 παιδιά' });
  assert.equal(s.stage, 'chat');
  assert.match(s.notice.text, /Έγραψες 3/);
  assert.deepEqual(s.mistakes, ['wrong-number']);
  assert.equal(s.messages.filter((m) => m.who === 'me').length, 2);
  s = run(s, { type: 'chat', text: '   ' });
  assert.equal(s.messages.filter((m) => m.who === 'me').length, 2);
  s = run(s, { type: 'chat', text: '1 παιδί' });
  assert.equal(s.stage, 'hand-raise');
});

test('trap: speaking while muted', () => {
  let s = toHandSpeak();
  assert.equal(s.muted, true);
  s = run(s, { type: 'spoke' });
  assert.equal(s.stage, 'hand-speak');
  assert.match(s.notice.text, /Είσαι σε σίγαση, δεν σε ακούνε/);
  assert.deepEqual(s.mistakes, ['spoke-muted']);
  s = run(s, { type: 'spoke' });
  assert.deepEqual(s.mistakes, ['spoke-muted'], 'recorded once');
});

test('speaking before being given the floor is only a hint', () => {
  const s = run(startMeeting(), { type: 'spoke' });
  assert.equal(s.stage, 'chat');
  assert.deepEqual(s.mistakes, []);
});

test('a hand raised early is picked up when the request comes', () => {
  let s = run(startMeeting(), { type: 'hand' }, { type: 'chat', text: '1' });
  assert.equal(s.stage, 'hand-speak');
  assert.equal(s.hand, true);
});

test('trap: sharing the whole screen, the bank or the photos', () => {
  const base = toShare();
  assert.equal(base.stage, 'share');
  for (const [choice, key, re] of [['screen', 'share-screen', /ολόκληρη την οθόνη/], ['bank', 'share-bank', /τράπεζας/], ['photos', 'share-photos', /φωτογραφίες/]]) {
    const s = run(base, { type: 'share', choice });
    assert.equal(s.sharing, false, choice);
    assert.equal(s.stage, 'share');
    assert.match(s.notice.text, re);
    assert.deepEqual(s.mistakes, [key]);
  }
  const twice = run(base, { type: 'share', choice: 'screen' }, { type: 'share', choice: 'screen' }, { type: 'share', choice: 'bank' });
  assert.deepEqual(twice.mistakes, ['share-screen', 'share-bank']);
  assert.equal(SHARE_OPTIONS.filter((o) => o.value === 'sheet').length, 1);
});

test('sharing is blocked before it is asked for and while done', () => {
  const s = startMeeting();
  assert.match(shareBlocked(s), /ακόμα/);
  const blocked = run(s, { type: 'share', choice: 'sheet' });
  assert.equal(blocked.sharing, false);
  assert.equal(blocked.stage, 'chat');
  assert.equal(shareBlocked(toShare()), '');
  const sharing = run(toShare(), { type: 'share', choice: 'sheet' });
  assert.equal(shareBlocked(sharing), '');
  assert.match(run(sharing, { type: 'share', choice: 'sheet' }).notice.text, /ήδη/);
});

test('the share only counts after it is stopped', () => {
  const s = run(toShare(), { type: 'share', choice: 'sheet' });
  assert.equal(s.done.share, false);
  assert.equal(s.stage, 'share-stop');
});

test('trap: noise only when unmuted after the hand task', () => {
  // Muted: nothing happens.
  let s = toShare();
  assert.equal(noiseAllowed(s), true);
  assert.equal(run(s, { type: 'noise' }).noise, false);
  // Not yet allowed during the hand task, even if unmuted.
  const early = run(toHandSpeak(), { type: 'mic' }, { type: 'noise' });
  assert.equal(early.noise, false);
  // Unmuted after the hand task: the dog barks and the organiser asks.
  s = run(s, { type: 'mic' }, { type: 'noise' });
  assert.equal(s.noise, true);
  assert.match(s.banner, /σκύλος/);
  assert.deepEqual(s.mistakes, ['noise']);
  assert.equal(s.messages.at(-1).who, 'organiser');
  // Only once per unmute.
  assert.equal(run(s, { type: 'noise' }).messages.length, s.messages.length);
  // Muting clears it.
  s = run(s, { type: 'mic' });
  assert.equal(s.noise, false);
});

test('camera: already on when asked counts at once', () => {
  let s = run(toShare(), { type: 'camera' });
  assert.equal(s.stage, 'share');
  s = run(s, { type: 'share', choice: 'sheet' }, { type: 'stop-share' });
  assert.equal(s.stage, 'photo');
  assert.equal(s.done.camera, true);
});

test('camera may be switched off again after the photo', () => {
  let s = run(toShare(), { type: 'share', choice: 'sheet' }, { type: 'stop-share' }, { type: 'camera' }, { type: 'camera' });
  assert.equal(s.camera, false);
  assert.equal(s.done.camera, true);
  assert.equal(s.stage, 'photo');
});

test('leaving: «end for everyone» is refused, leaving early is a mistake', () => {
  let s = toShare();
  s = run(s, { type: 'leave', scope: 'all' });
  assert.equal(s.stage, 'share');
  assert.match(s.notice.text, /Μόνο η οργανώτρια/);
  s = run(s, { type: 'leave', scope: 'me' });
  assert.equal(s.stage, 'left');
  assert.deepEqual(s.mistakes, ['left-early']);
  assert.equal(s.done.leave, false);
  assert.equal(unfinished(s).length, 3);
  assert.equal(run(s, { type: 'mic' }).muted, s.muted, 'frozen after leaving');
});

test('all mistakes are merged without repeats and all have text', () => {
  const s = run(toShare(), { type: 'share', choice: 'bank' });
  const merged = allMistakes(['wrong-name', 'share-bank'], s);
  assert.deepEqual(merged, ['wrong-name', 'share-bank']);
  for (const key of ['old-invite', 'scam-invite', 'wrong-name', 'mic-on-join', 'wrong-number', 'spoke-muted', 'share-screen', 'share-bank', 'share-photos', 'noise', 'left-early']) {
    assert.ok(MISTAKE_TEXT[key].length > 10, key);
  }
});

test('state is never mutated', () => {
  const s = startMeeting();
  const copy = structuredClone(s);
  reduceMeeting(s, { type: 'chat', text: '1' });
  reduceMeeting(s, { type: 'mic' });
  assert.deepEqual(s, copy);
});

test('every stage has a hint except the last', async () => {
  const { stageHint } = await import('./videocall.ts');
  for (const stage of ['chat', 'hand-raise', 'hand-speak', 'hand-remute', 'share', 'share-stop', 'camera', 'photo', 'leave']) {
    assert.ok(stageHint(stage).length > 10, stage);
  }
  assert.equal(stageHint('left'), '');
});
