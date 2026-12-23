import { cardStatement, classifiedSale, electricityBill } from './money.ts';
import { passwordReset, phoneStorage, scanDocument } from './phone.ts';
import { groupChat, phoneCalls, routePlan } from './people.ts';
import type { Scenario } from './types.ts';

// Step-by-step practices described as data and rendered by ScenarioPractice.astro.
// To add one: add its id here and its steps to one of the files above.
export const SCENARIO_IDS = [
  'card-statement', 'password-reset', 'scan-document', 'electricity-bill', 'route-plan',
  'group-chat', 'phone-storage', 'classified-sale', 'phone-calls',
] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  'card-statement': cardStatement,
  'password-reset': passwordReset,
  'scan-document': scanDocument,
  'electricity-bill': electricityBill,
  'route-plan': routePlan,
  'group-chat': groupChat,
  'phone-storage': phoneStorage,
  'classified-sale': classifiedSale,
  'phone-calls': phoneCalls,
};
