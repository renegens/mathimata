// Pure scoring helpers for the lesson 27 scam-check practice (also used by node --test).
import type { ScamMessage, SignId } from './scam-messages';

export type Verdict = 'safe' | 'scam';
export interface Answer {
  verdict: Verdict;
  signs: SignId[];
}
export type SignState = 'found' | 'missed' | 'extra' | 'none';

export interface Evaluation {
  correct: boolean;
  signStates: { id: SignId; state: SignState }[];
}

export const ALL_SIGNS: SignId[] = ['sender', 'link', 'urgency', 'secrets', 'offer'];

// The verdict decides right or wrong. The signs are feedback only.
export function evaluateAnswer(message: Pick<ScamMessage, 'scam' | 'signs'>, answer: Answer): Evaluation {
  const correct = answer.verdict === (message.scam ? 'scam' : 'safe');
  const picked = answer.verdict === 'scam' ? answer.signs : [];
  const signStates = ALL_SIGNS.map((id) => {
    const expected = message.signs.includes(id);
    const chosen = picked.includes(id);
    const state: SignState = expected ? (chosen ? 'found' : 'missed') : chosen ? 'extra' : 'none';
    return { id, state };
  });
  return { correct, signStates };
}

export interface Score {
  total: number;
  answered: number;
  correct: number;
  wrongIds: string[];
  done: boolean;
}

export function scoreAnswers(messages: Pick<ScamMessage, 'id' | 'scam' | 'signs'>[], answers: Record<string, Answer | undefined>): Score {
  let answered = 0;
  let correct = 0;
  const wrongIds: string[] = [];
  for (const message of messages) {
    const answer = answers[message.id];
    if (!answer) continue;
    answered += 1;
    if (evaluateAnswer(message, answer).correct) correct += 1;
    else wrongIds.push(message.id);
  }
  return { total: messages.length, answered, correct, wrongIds, done: answered === messages.length };
}

// «7 από 10»
export function progressLabel(answered: number, total: number): string {
  return `${answered} από ${total}`;
}

// Index of the next unanswered message after `from` (wrapping), or -1.
export function nextUnanswered(ids: string[], answers: Record<string, unknown>, from: number): number {
  for (let step = 1; step <= ids.length; step += 1) {
    const index = (from + step) % ids.length;
    if (!answers[ids[index]]) return index;
  }
  return -1;
}

export function linkNotice(domain: string): string {
  return `Σε πραγματικό μήνυμα αυτό θα άνοιγε: ${domain}`;
}
