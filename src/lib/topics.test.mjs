import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FIRST_STEPS, TOPIC_IDS, byTopic, firstSteps, neighbours } from './topics.ts';

const dir = new URL('../content/adults/', import.meta.url);
const lessons = readdirSync(dir).map((file) => {
  const text = readFileSync(new URL(file, dir), 'utf8');
  const value = (key) => JSON.parse(text.match(new RegExp(`^${key}: (.*)$`, 'm'))[1]);
  return { text, data: { number: value('number'), slug: value('slug'), topic: value('topic'), optional: value('optional') } };
});

test('the beginner course is exactly the core lessons, in teacher guide order', () => {
  assert.deepEqual(firstSteps(lessons).map((l) => l.data.number), FIRST_STEPS);
  const guide = readFileSync(new URL('../content/adults-guide/teacher-guide.md', import.meta.url), 'utf8');
  const order = [...guide.matchAll(/^\| \d+ \| \[.*?\]\(\.\.\/adult-lesson-(\d+)/gm)].map((m) => Number(m[1]));
  assert.deepEqual(order, FIRST_STEPS);
});

test('every lesson is in one topic and every topic has lessons', () => {
  const groups = byTopic(lessons);
  assert.equal(groups.length, TOPIC_IDS.length);
  assert.equal(groups.flatMap((g) => g.lessons).length, lessons.length);
  for (const group of groups) assert.ok(group.lessons.length > 0, group.id);
});

test('next lesson follows the course, or stays in the topic', () => {
  const at = (number) => lessons.find((l) => l.data.number === number);
  const next = (number) => neighbours(lessons, at(number)).next?.data.number;
  assert.equal(next(8), 9);
  assert.equal(next(9), 1);
  assert.equal(next(20), undefined);
  assert.equal(next(42), 45);
  assert.equal(neighbours(lessons, at(8)).prev, undefined);
});

test('exercises sit inside a step, never after the last one', () => {
  for (const { text, data } of lessons) {
    assert.ok(!text.includes('<section class="card exercise">'), data.slug);
    assert.ok(!text.includes('## Αρχείο εξάσκησης'), data.slug);
  }
});
