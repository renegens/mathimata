// Pure logic for the lesson 32 practice (joining a video meeting from an invitation).
// Everything is simulated and fictional: the app, the association, the people, the addresses.
// Nothing here uses a camera, a microphone, a network or storage.
import { normaliseName } from './practice.ts';

export const PRACTICE_NAME = 'Κώστας Δοκιμάκης';
export const MEETING_TITLE = 'Ενημέρωση για τη σχολική εκδρομή';
export const MEETING_WHEN = 'Πέμπτη 21 Ιανουαρίου 2027, 18:00';
export const MEETING_LINK = 'synantisi.example/ekd-2027-thu';
export const MEETING_CODE = '482 915';
export const ORGANISER = 'Ελένη (οργανώτρια)';
export const CHILDREN_COUNT = 1;

// ---------------------------------------------------------------------------
// 1. Invitations
// ---------------------------------------------------------------------------

export type InviteKind = 'right' | 'old' | 'scam';

export interface Invitation {
  id: string;
  kind: InviteKind;
  sender: string;
  from: string;
  subject: string;
  date: string;
  preview: string;
  body: string[];
  /** Shown as the link text; nothing is ever opened. */
  link: string;
}

export const INVITATIONS: Invitation[] = [
  {
    id: 'ekd-2026',
    kind: 'old',
    sender: 'Σύλλογος Γονέων',
    from: 'syllogos@goneis.example',
    subject: 'Πρόσκληση: Ενημέρωση για τη σχολική εκδρομή',
    date: '14/01/2026',
    preview: 'Πέμπτη 22 Ιανουαρίου 2026, 18:00',
    body: [
      'Σας προσκαλούμε στη συνάντηση «Ενημέρωση για τη σχολική εκδρομή».',
      'Πότε: Πέμπτη 22 Ιανουαρίου 2026, 18:00',
      'Κωδικός συνάντησης: 731 204',
    ],
    link: 'synantisi.example/ekd-2026-thu',
  },
  {
    id: 'login-scam',
    kind: 'scam',
    sender: 'Υποστήριξη Συναντήσεων',
    from: 'ypostirixi@synantisi-login.example',
    subject: 'Επείγον: επιβεβαίωση πριν τη συνάντηση',
    date: '19/01/2027',
    preview: 'Για να μπεις, επιβεβαίωσε τον κωδικό του email σου',
    body: [
      'Η συνάντηση της Πέμπτης 21 Ιανουαρίου 2027 θα κλειδώσει σε λίγες ώρες.',
      'Για να μπεις, πρέπει να επιβεβαιώσεις τον κωδικό του email σου.',
    ],
    link: 'synantisi-login.example/epivevaiosi',
  },
  {
    id: 'ekd-2027',
    kind: 'right',
    sender: 'Σύλλογος Γονέων',
    from: 'syllogos@goneis.example',
    subject: 'Πρόσκληση: Ενημέρωση για τη σχολική εκδρομή',
    date: '18/01/2027',
    preview: 'Πέμπτη 21 Ιανουαρίου 2027, 18:00',
    body: [
      'Σας προσκαλούμε στη συνάντηση «Ενημέρωση για τη σχολική εκδρομή».',
      `Πότε: ${MEETING_WHEN}`,
      `Κωδικός συνάντησης: ${MEETING_CODE}`,
    ],
    link: MEETING_LINK,
  },
];

export const RIGHT_INVITATION_ID = 'ekd-2027';

export interface Verdict {
  correct: boolean;
  text: string;
  /** Key of the mistake to record, or '' when none. */
  mistake: MistakeKey | '';
}

/** What happens when the learner presses the link of an invitation. */
export function linkVerdict(id: string): Verdict {
  switch (id) {
    case 'ekd-2027':
      return { correct: true, text: 'Σωστά! Η ημερομηνία, η ώρα και η διεύθυνση ταιριάζουν με το σημείωμα.', mistake: '' };
    case 'ekd-2026':
      return {
        correct: false,
        text: 'Αυτή η πρόσκληση είναι για την Πέμπτη 22 Ιανουαρίου 2026, δηλαδή για περσινή συνάντηση. Το σημείωμα γράφει Πέμπτη 21 Ιανουαρίου 2027. Η διεύθυνση τελειώνει σε «2026».',
        mistake: 'old-invite',
      };
    case 'login-scam':
      return {
        correct: false,
        text: 'Όχι! Η διεύθυνση synantisi-login.example μοιάζει με την υπηρεσία αλλά δεν είναι η σωστή. Μια πρόσκληση σε συνάντηση δεν ζητά ποτέ τον κωδικό του email σου. Δεν πατάμε τον σύνδεσμο και δεν δίνουμε κωδικούς.',
        mistake: 'scam-invite',
      };
    default:
      return { correct: false, text: 'Αυτό δεν είναι η πρόσκληση του σημειώματος.', mistake: '' };
  }
}

// ---------------------------------------------------------------------------
// 2. Before joining
// ---------------------------------------------------------------------------

export interface JoinInput {
  name: string;
  micOn: boolean;
}

export interface JoinResult {
  ok: boolean;
  problems: string[];
  mistakes: MistakeKey[];
}

export function nameMatches(value: string): boolean {
  return normaliseName(value) === normaliseName(PRACTICE_NAME);
}

export function checkJoin({ name, micOn }: JoinInput): JoinResult {
  const problems: string[] = [];
  const mistakes: MistakeKey[] = [];
  if (name.trim() === '') {
    problems.push('Γράψε το ονοματεπώνυμό σου, όπως στο σημείωμα.');
  } else if (!nameMatches(name)) {
    problems.push('Το όνομα δεν είναι το ίδιο με του σημειώματος. Οι υπόλοιποι θα δουν αυτό το όνομα, γράψε το ονοματεπώνυμο ολόκληρο.');
    mistakes.push('wrong-name');
  }
  if (micOn) {
    problems.push('Το μικρόφωνό σου είναι ανοιχτό. Το σημείωμα λέει να μπεις με κλειστό μικρόφωνο, για να μη διακόψεις αν έχεις θόρυβο. Πάτα «Μικρόφωνο» για να κλείσει.');
    mistakes.push('mic-on-join');
  }
  return { ok: problems.length === 0, problems, mistakes };
}

export type AudioChoice = 'speakers' | 'headphones';

export function audioHint(choice: AudioChoice): string {
  return choice === 'headphones'
    ? 'Με ακουστικά δεν ακούγεται ηχώ και οι άλλοι σε ακούν καθαρά.'
    : 'Με ηχεία το μικρόφωνο μπορεί να πιάσει τον ήχο των άλλων και να ακούγεται ηχώ. Αν δεν έχεις ακουστικά, χαμήλωσε την ένταση.';
}

// ---------------------------------------------------------------------------
// 3. In the meeting
// ---------------------------------------------------------------------------

export type MistakeKey =
  | 'old-invite' | 'scam-invite' | 'wrong-name' | 'mic-on-join' | 'wrong-number' | 'spoke-muted'
  | 'share-screen' | 'share-bank' | 'share-photos' | 'noise' | 'left-early';

export const MISTAKE_TEXT: Record<MistakeKey, string> = {
  'old-invite': 'Άνοιξες την περσινή πρόσκληση αντί για αυτή του 2027.',
  'scam-invite': 'Πάτησες τον σύνδεσμο ενός μηνύματος που ζητούσε τον κωδικό του email σου.',
  'wrong-name': 'Έγραψες όνομα διαφορετικό από του σημειώματος.',
  'mic-on-join': 'Προσπάθησες να μπεις με ανοιχτό μικρόφωνο, ενώ το σημείωμα έλεγε να μπεις σε σίγαση.',
  'wrong-number': 'Στη συνομιλία έγραψες αριθμό παιδιών που δεν ταιριάζει με το σημείωμα.',
  'spoke-muted': 'Μίλησες ενώ ήσουν σε σίγαση και δεν σε άκουγαν.',
  'share-screen': 'Διάλεξες να μοιραστείς ολόκληρη την οθόνη, όπου φαίνονται όλα όσα έχεις ανοιχτά.',
  'share-bank': 'Διάλεξες να μοιραστείς το παράθυρο της τράπεζας.',
  'share-photos': 'Διάλεξες να μοιραστείς το παράθυρο με τις προσωπικές φωτογραφίες.',
  'noise': 'Άφησες το μικρόφωνο ανοιχτό και ακούστηκε θόρυβος από το σπίτι.',
  'left-early': 'Αποχώρησες πριν τελειώσουν όλα όσα σου ζητήθηκαν.',
};

export type ShareChoice = 'screen' | 'sheet' | 'bank' | 'photos';

export const SHARE_OPTIONS: { value: ShareChoice; label: string; kind: 'screen' | 'window' }[] = [
  { value: 'screen', label: 'Ολόκληρη οθόνη', kind: 'screen' },
  { value: 'sheet', label: 'Κόστος εκδρομής – Υπολογιστικό φύλλο', kind: 'window' },
  { value: 'bank', label: 'Ακτή e-Banking', kind: 'window' },
  { value: 'photos', label: 'Φωτογραφίες', kind: 'window' },
];

export const SHARE_WARNINGS: Record<Exclude<ShareChoice, 'sheet'>, { text: string; mistake: MistakeKey }> = {
  screen: {
    text: 'Αν μοιραστείς ολόκληρη την οθόνη, όλοι θα βλέπουν ό,τι έχεις ανοιχτό: την τράπεζα, τις φωτογραφίες και τις ειδοποιήσεις που θα εμφανιστούν. Μοιράσου μόνο το παράθυρο που σου ζήτησαν.',
    mistake: 'share-screen',
  },
  bank: {
    text: 'Το παράθυρο της τράπεζας έχει τα υπόλοιπα και τους αριθμούς των λογαριασμών σου. Όλοι στη συνάντηση θα τα έβλεπαν. Δεν είναι αυτό που σου ζήτησαν.',
    mistake: 'share-bank',
  },
  photos: {
    text: 'Οι φωτογραφίες είναι προσωπικές και δεν σχετίζονται με το κόστος της εκδρομής. Όλοι στη συνάντηση θα τις έβλεπαν.',
    mistake: 'share-photos',
  },
};

/** The scripted requests, in order. */
export type Stage =
  | 'chat' | 'hand-raise' | 'hand-speak' | 'hand-remute' | 'share' | 'share-stop' | 'camera' | 'photo' | 'leave' | 'left';

export type TaskKey = 'join' | 'chat' | 'hand' | 'share' | 'camera' | 'leave';

export const TASKS: { key: TaskKey; label: string }[] = [
  { key: 'join', label: 'Μπες με το όνομά σου, σε σίγαση' },
  { key: 'chat', label: 'Γράψε στη συνομιλία τον αριθμό των παιδιών' },
  { key: 'hand', label: 'Σήκωσε χέρι, μίλησε και ξανακλείσε το μικρόφωνο' },
  { key: 'share', label: 'Μοιράσου μόνο το φύλλο με το κόστος' },
  { key: 'camera', label: 'Άνοιξε την κάμερα για τη φωτογραφία' },
  { key: 'leave', label: 'Αποχώρησε από τη συνάντηση' },
];

export interface ChatMessage {
  who: 'organiser' | 'me' | 'participant';
  name: string;
  text: string;
}

export interface Notice {
  kind: 'ok' | 'bad' | 'info';
  text: string;
}

export interface MeetingState {
  stage: Stage;
  muted: boolean;
  camera: boolean;
  hand: boolean;
  sharing: boolean;
  noise: boolean;
  done: Record<TaskKey, boolean>;
  messages: ChatMessage[];
  /** Latest message of the organiser, shown in the banner. */
  banner: string;
  notice: Notice | null;
  mistakes: MistakeKey[];
  /** True once the learner has turned the camera on for the photo. */
  backgroundTip: boolean;
}

export type MeetingEvent =
  | { type: 'mic' }
  | { type: 'camera' }
  | { type: 'hand' }
  | { type: 'chat'; text: string }
  | { type: 'spoke' }
  | { type: 'share'; choice: ShareChoice }
  | { type: 'stop-share' }
  | { type: 'noise' }
  | { type: 'photo-done' }
  | { type: 'leave'; scope: 'me' | 'all' };

const say = (text: string): ChatMessage => ({ who: 'organiser', name: ORGANISER, text });

export const ASKS = {
  chat: 'Γράψτε στη συνομιλία τον αριθμό των παιδιών σας που θα έρθουν.',
  handRaise: 'Όποιος έχει ερώτηση, ας σηκώσει το χέρι.',
  handSpeak: 'Κώστα, πες μας.',
  handThanks: 'Ευχαριστώ! Κλείστε τα μικρόφωνα όταν δεν μιλάτε.',
  share: 'Μοιραστείτε το αρχείο με το κόστος της εκδρομής.',
  shareThanks: 'Το βλέπουμε, ευχαριστούμε! Μπορείτε να σταματήσετε την κοινή χρήση.',
  camera: 'Ανοίξτε για λίγο τις κάμερες για μια φωτογραφία.',
  photo: 'Μία, δύο, τρεις... έτοιμο! Ευχαριστώ. Αν θέλετε, κλείστε ξανά την κάμερα.',
  end: 'Ευχαριστούμε, η συνάντηση τελείωσε. Καλό απόγευμα!',
  noise: 'Κάποιος έχει ανοιχτό μικρόφωνο και ακούγεται ένας σκύλος. Μπορείτε να κλείσετε τα μικρόφωνά σας;',
};

/** A meeting that has just been joined: muted (the checks before joining guarantee it) and no requests answered. */
export function startMeeting(camera = false): MeetingState {
  const state: MeetingState = {
    stage: 'chat',
    muted: true,
    camera,
    hand: false,
    sharing: false,
    noise: false,
    done: { join: true, chat: false, hand: false, share: false, camera: false, leave: false },
    messages: [
      say('Καλησπέρα σε όλους και ευχαριστώ που ήρθατε!'),
      say(ASKS.chat),
    ],
    banner: ASKS.chat,
    notice: { kind: 'info', text: 'Μπήκες στη συνάντηση. Το μικρόφωνό σου είναι κλειστό.' },
    mistakes: [],
    backgroundTip: false,
  };
  return state;
}

function addMistake(state: MeetingState, key: MistakeKey) {
  if (!state.mistakes.includes(key)) state.mistakes = [...state.mistakes, key];
}

function organiser(state: MeetingState, text: string) {
  state.messages = [...state.messages, say(text)];
  state.banner = text;
}

/** True once the hand-raising request has been answered completely, so the noise may happen. */
export function noiseAllowed(state: MeetingState): boolean {
  return state.done.hand && state.stage !== 'left';
}

/** Number mentioned in a chat message: a digit string, or the Greek word for one. */
export function childrenInMessage(text: string): number | null {
  const digits = /\d+/.exec(text);
  if (digits) return Number(digits[0]);
  const words = normaliseName(text).split(/[^\p{L}]+/u);
  if (words.some((w) => ['ΕΝΑ', 'ΜΙΑ', 'ΕΝΑΣ'].includes(w))) return 1;
  if (words.includes('ΔΥΟ')) return 2;
  if (words.includes('ΤΡΙΑ')) return 3;
  return null;
}

/** Moves on to the next request when the current one is already satisfied (e.g. the hand was raised early). */
function settle(state: MeetingState) {
  if (state.stage === 'hand-raise' && state.hand) {
    state.stage = 'hand-speak';
    organiser(state, ASKS.handSpeak);
  }
  if (state.stage === 'hand-remute' && state.muted && !state.hand) {
    state.stage = 'share';
    state.done.hand = true;
    organiser(state, ASKS.share);
  }
  if (state.stage === 'camera' && state.camera) {
    state.stage = 'photo';
    state.done.camera = true;
    state.backgroundTip = true;
    organiser(state, ASKS.photo);
  }
}

export function reduceMeeting(previous: MeetingState, event: MeetingEvent): MeetingState {
  const state: MeetingState = { ...previous, notice: null, done: { ...previous.done }, mistakes: [...previous.mistakes] };
  if (state.stage === 'left') return state;

  switch (event.type) {
    case 'mic': {
      state.muted = !state.muted;
      if (state.muted) {
        state.noise = false;
        state.notice = { kind: 'info', text: 'Το μικρόφωνό σου είναι κλειστό. Οι άλλοι δεν σε ακούνε.' };
      } else {
        state.notice = { kind: 'info', text: 'Το μικρόφωνό σου είναι ανοιχτό. Οι άλλοι σε ακούνε.' };
      }
      break;
    }
    case 'camera': {
      state.camera = !state.camera;
      state.notice = {
        kind: 'info',
        text: state.camera ? 'Η κάμερά σου είναι ανοιχτή. Οι άλλοι σε βλέπουν.' : 'Η κάμερά σου είναι κλειστή. Οι άλλοι δεν σε βλέπουν.',
      };
      break;
    }
    case 'hand': {
      state.hand = !state.hand;
      state.notice = { kind: 'info', text: state.hand ? 'Σήκωσες το χέρι.' : 'Κατέβασες το χέρι.' };
      break;
    }
    case 'chat': {
      const text = event.text.trim();
      if (text === '') {
        state.notice = { kind: 'bad', text: 'Γράψε πρώτα ένα μήνυμα.' };
        break;
      }
      state.messages = [...state.messages, { who: 'me', name: 'Εσύ', text }];
      if (state.stage === 'chat') {
        const n = childrenInMessage(text);
        if (n === CHILDREN_COUNT) {
          state.done.chat = true;
          state.stage = 'hand-raise';
          state.notice = { kind: 'ok', text: 'Το μήνυμά σου στάλθηκε. Σωστά!' };
          organiser(state, ASKS.handRaise);
        } else {
          addMistake(state, 'wrong-number');
          state.notice = {
            kind: 'bad',
            text: n === null
              ? 'Η οργανώτρια ζήτησε έναν αριθμό. Γράψε πόσα παιδιά θα έρθουν, για παράδειγμα «Αριθμός παιδιών: 1».'
              : `Έγραψες ${n}, αλλά το σημείωμα γράφει ${CHILDREN_COUNT} παιδί. Στείλε νέο μήνυμα με τον σωστό αριθμό.`,
          };
        }
      } else {
        state.notice = { kind: 'info', text: 'Το μήνυμά σου στάλθηκε στη συνομιλία.' };
      }
      break;
    }
    case 'spoke': {
      if (state.stage !== 'hand-speak') {
        state.notice = { kind: 'info', text: 'Κανείς δεν σου έδωσε τον λόγο ακόμα. Σήκωσε χέρι και περίμενε.' };
        break;
      }
      if (state.muted) {
        addMistake(state, 'spoke-muted');
        state.notice = {
          kind: 'bad',
          text: 'Είσαι σε σίγαση, δεν σε ακούνε. Πάτα «Μικρόφωνο» για να το ανοίξεις και μίλησε ξανά.',
        };
      } else {
        state.stage = 'hand-remute';
        organiser(state, ASKS.handThanks);
        state.notice = { kind: 'ok', text: 'Σε άκουσαν! Τώρα κλείσε το μικρόφωνο και κατέβασε το χέρι.' };
      }
      break;
    }
    case 'share': {
      if (state.stage !== 'share') {
        state.notice = {
          kind: 'info',
          text: state.sharing ? 'Μοιράζεσαι ήδη. Πάτα «Διακοπή κοινής χρήσης» όταν τελειώσεις.' : 'Δεν σου έχουν ζητήσει ακόμα να μοιραστείς κάτι. Μοιράσου οθόνη μόνο όταν σου το ζητήσουν.',
        };
        break;
      }
      if (event.choice === 'sheet') {
        state.sharing = true;
        state.stage = 'share-stop';
        organiser(state, ASKS.shareThanks);
        state.notice = { kind: 'ok', text: 'Σωστά! Μοιράζεσαι μόνο το φύλλο με το κόστος.' };
      } else {
        const warning = SHARE_WARNINGS[event.choice];
        addMistake(state, warning.mistake);
        state.notice = { kind: 'bad', text: warning.text };
      }
      break;
    }
    case 'stop-share': {
      if (!state.sharing) break;
      state.sharing = false;
      if (state.stage === 'share-stop') {
        state.done.share = true;
        state.stage = 'camera';
        organiser(state, ASKS.camera);
        state.notice = { kind: 'ok', text: 'Σταμάτησες την κοινή χρήση.' };
      }
      break;
    }
    case 'noise': {
      if (!noiseAllowed(state) || state.muted || state.noise) break;
      state.noise = true;
      addMistake(state, 'noise');
      organiser(state, ASKS.noise);
      state.notice = { kind: 'bad', text: 'Ακούστηκε ένας σκύλος από το μικρόφωνό σου. Κλείσε το μικρόφωνο όταν δεν μιλάς.' };
      break;
    }
    case 'photo-done': {
      if (state.stage !== 'photo') break;
      state.stage = 'leave';
      organiser(state, ASKS.end);
      break;
    }
    case 'leave': {
      if (event.scope === 'all') {
        state.notice = { kind: 'bad', text: 'Μόνο η οργανώτρια μπορεί να τελειώσει τη συνάντηση για όλους. Εσύ μπορείς να αποχωρήσεις μόνο εσύ.' };
        break;
      }
      if (state.stage !== 'leave') addMistake(state, 'left-early');
      state.done.leave = state.stage === 'leave';
      state.sharing = false;
      state.stage = 'left';
      break;
    }
  }
  settle(state);
  return state;
}

/** Tasks the learner has not finished, as labels. */
export function unfinished(state: MeetingState): string[] {
  return TASKS.filter((t) => !state.done[t.key]).map((t) => t.label);
}

/** Mistakes made before the meeting and inside it, without repeats, in the order they happened. */
export function allMistakes(before: MistakeKey[], state: MeetingState): MistakeKey[] {
  return [...new Set([...before, ...state.mistakes])];
}

/** Message for the share button when a share cannot start right now, or '' when it can. */
export function shareBlocked(state: MeetingState): string {
  if (state.sharing) return '';
  if (state.stage === 'share') return '';
  return 'Δεν σου έχουν ζητήσει ακόμα να μοιραστείς κάτι. Μοιράσου οθόνη μόνο όταν σου το ζητήσουν.';
}

export const PARTICIPANTS = [
  { id: 'organiser', name: ORGANISER, initials: 'ΕΛ', tone: 1 },
  { id: 'nikos', name: 'Νίκος Α.', initials: 'ΝΑ', tone: 2 },
  { id: 'marina', name: 'Μαρίνα Π.', initials: 'ΜΠ', tone: 3 },
  { id: 'thodoris', name: 'Θοδωρής Κ.', initials: 'ΘΚ', tone: 4 },
];

/** What to press for the current request (shown under the banner). */
export function stageHint(stage: Stage): string {
  switch (stage) {
    case 'chat': return 'Πάτα «Συνομιλία», γράψε τον αριθμό των παιδιών του σημειώματος και πάτα «Αποστολή».';
    case 'hand-raise': return 'Πάτα «Σήκωσε χέρι».';
    case 'hand-speak': return 'Σου έδωσαν τον λόγο. Άνοιξε το μικρόφωνο, πες την ερώτησή σου και πάτα «Μίλησα».';
    case 'hand-remute': return 'Κλείσε το μικρόφωνο και κατέβασε το χέρι.';
    case 'share': return 'Πάτα «Κοινή χρήση οθόνης» και διάλεξε μόνο το παράθυρο με το κόστος της εκδρομής.';
    case 'share-stop': return 'Πάτα «Διακοπή κοινής χρήσης».';
    case 'camera': return 'Πάτα «Κάμερα» για να ανοίξει.';
    case 'photo': return 'Περίμενε λίγο για τη φωτογραφία.';
    case 'leave': return 'Πάτα «Αποχώρηση» και επιβεβαίωσε.';
    case 'left': return '';
  }
}
