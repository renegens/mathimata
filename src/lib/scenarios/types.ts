import type { StepCheck } from '../practice-steps';

export type Field =
  | { kind: 'radio'; name: string; legend: string; options: [value: string, label: string][] }
  | { kind: 'checks'; legend: string; options: [name: string, label: string][] }
  | { kind: 'select'; name: string; label: string; options: [value: string, label: string][] }
  | { kind: 'text'; name: string; label: string; numeric?: boolean };

export interface Step {
  heading: string;
  /** Trusted HTML shown above the fields. */
  html?: string;
  fields: Field[];
  submit: string;
  /** Returns a hint when the answer is wrong, or '' to continue. */
  check: StepCheck;
}

export interface Scenario {
  brand: string;
  address: string;
  heading: string;
  intro: string;
  brief: string;
  steps: Step[];
  receipt: { heading: string; title: string; lines: string[]; file: string; download: string };
}

/** Text answer without spaces, euro sign or unit, with a dot as decimal separator. */
export const plain = (value: FormDataEntryValue | null) =>
  String(value ?? '').replace(/\s|€|kwh|gb/gi, '').replace(',', '.');
