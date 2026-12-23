import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, SCENARIO_IDS } from './scenarios/index.ts';

// Per step: the accepted answers, then traps with a phrase their hint must contain.
const on = 'on';
const CASES = {
  'card-statement': [
    [{ kettle: 'plato' }, [{ kettle: 'fraud' }, 'απόδειξη']],
    [{ wrong: 'double', amount: '32,40 €' }, [{ wrong: 'plato', amount: '32,40' }, 'Μέτρησε'], [{ wrong: 'double', amount: '64,80' }, 'δεύτερης']],
    [{ action: 'report' }, [{ action: 'lock' }, 'ακύρωση'], [{ action: 'sms' }, 'μήνυμα']],
    [{ receipt: on }],
  ],
  'password-reset': [
    [{ choice: 'forgot' }, [{ choice: 'new' }, 'άδειος']],
    [{ code: '730 264' }, [{ code: '481905' }, 'έληξε']],
    [{ password: 'phrase', repeat: 'lemoni-treno-vroxi-kapelo' }, [{ password: 'same' }, 'διαρρεύσει'], [{ password: 'name' }, 'όνομα'], [{ password: 'phrase', repeat: 'lemoni treno' }, 'παύλες']],
    [{ unknown: on }, [{ unknown: on, phone: on }, 'Κράτησε']],
  ],
  'scan-document': [
    [{ retake: 'b' }, [{ retake: 'c' }, 'πλάι']],
    [{ turn: 'left' }, [{ turn: 'right' }, 'ανάποδα']],
    [{ p1: 'b', p2: 'c', p3: 'a' }, [{ p1: 'a', p2: 'b', p3: 'c' }, 'αριθμό']],
    [{ format: 'pdf', filename: 'clear' }, [{ format: 'images', filename: 'clear' }, 'ένα αρχείο'], [{ format: 'pdf', filename: 'img' }, 'όνομα']],
  ],
  'electricity-bill': [
    [{ kind: 'estimate' }, [{ kind: 'real' }, 'παρένθεση']],
    [{ supply: '417', reading: '18.462' }, [{ supply: '471', reading: '18462' }, 'παροχής'], [{ supply: '417', reading: '184627' }, 'κόκκινο'], [{ supply: '417', reading: '18462,7' }, 'κόκκινο']],
    [{ usage: '212 kWh' }, [{ usage: '310' }, '18250']],
    [{ photo: on }],
  ],
  'route-plan': [
    [{ place: 'avenue', mode: 'arrive' }, [{ place: 'street', mode: 'arrive' }, 'δρόμου'], [{ place: 'avenue', mode: 'depart' }, 'ήδη']],
    [{ route: 'b' }, [{ route: 'a' }, 'Δευτέρα'], [{ route: 'c' }, '10:04']],
    [{ leave: '840' }, [{ leave: '846' }, '6 λεπτά']],
  ],
  'group-chat': [
    [{ time: '1830', room: '2' }, [{ time: '1730', room: '2' }, 'Νίκου'], [{ time: '1800', room: '2' }, 'πρόσφατο'], [{ time: '1830', room: '1' }, 'αίθουσα']],
    [{ to: 'anna' }, [{ to: 'group' }, 'όλοι'], [{ to: 'other' }, 'επαφής']],
    [{ message: 'Το μάθημα είναι στις 18.30. Πάμε μαζί;' }, [{ message: 'Το μάθημα είναι στις 18:00' }, '18:30'], [{ message: '18:30' }, 'ζητάς']],
    [{ undo: 'all' }, [{ undo: 'me' }, 'οθόνη']],
  ],
  'phone-storage': [
    [{ video: on, downloads: on }, [{ video: on, downloads: on, photos: on }, 'χάσεις'], [{ video: on, app: on }, 'ραντεβού'], [{ video: on }, '2 GB']],
    [{ copy: 'play' }, [{ copy: 'remember' }, 'αντίγραφό']],
    [{ bin: 'empty' }, [{ bin: 'more' }, 'Κάδος']],
    [{ freed: '2,3 GB' }, [{ freed: '23' }, '1,4']],
  ],
  'classified-sale': [
    [{ photo: on, state: on, area: on }, [{ photo: on, state: on, area: on, address: on }, 'διεύθυνση'], [{ photo: on, state: on, area: on, card: on }, 'κάρτα'], [{ photo: on }, 'χρειάζεται']],
    [{ card: on, link: on, hurry: on }, [{ card: on, link: on, hurry: on, price: on }, 'έκπτωση'], [{ card: on }, 'τρία']],
    [{ reply: 'report' }, [{ reply: 'open' }, 'σύνδεσμο']],
    [{ place: 'square', pay: 'paid' }, [{ place: 'night', pay: 'paid' }, 'κόσμο'], [{ place: 'square', pay: 'screenshot' }, 'φωτογραφία']],
  ],
  'phone-calls': [
    [{ bank: 'hang' }, [{ bank: 'code' }, 'Μη δώσεις']],
    [{ tech: 'hang' }, [{ tech: 'install' }, 'πρόγραμμα']],
    [{ family: 'hang' }, [{ family: 'money' }, 'Κλείσε']],
    [{ clinic: 'yes' }, [{ clinic: 'details' }, 'τράπεζας']],
  ],
};

const form = (values) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
};

for (const id of SCENARIO_IDS) {
  test(`${id}: answers, traps and field names`, () => {
    const { steps } = SCENARIOS[id];
    assert.equal(steps.length, CASES[id].length);
    steps.forEach((step, index) => {
      const [answer, ...traps] = CASES[id][index];
      assert.equal(step.check(form(answer)), '', `${id} step ${index + 1}`);
      assert.notEqual(step.check(form({})), '', `${id} step ${index + 1} accepts an empty form`);
      for (const [values, hint] of traps) assert.ok(step.check(form(values)).includes(hint), `${id} step ${index + 1}: ${hint}`);

      // Every answer used above must be possible with the fields on the page.
      for (const values of [answer, ...traps.map(([trap]) => trap)]) for (const [name, value] of Object.entries(values)) {
        const possible = step.fields.some((field) => field.kind === 'checks'
          ? field.options.some(([option]) => option === name)
          : field.name === name && (field.kind === 'text' || field.options.some(([option]) => option === value)));
        assert.ok(possible, `${id} step ${index + 1}: ${name}=${value}`);
      }
    });
  });
}

test('the clinic call also accepts calling back', () => {
  assert.equal(SCENARIOS['phone-calls'].steps[3].check(form({ clinic: 'back' })), '');
});
