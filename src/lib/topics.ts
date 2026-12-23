// How adult lessons are grouped and ordered. Lesson numbers are only stable codes.
export const TOPIC_IDS = ['device', 'internet', 'files', 'messages', 'safety', 'money', 'services'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

export const TOPICS: Record<TopicId, { title: string; blurb: string }> = {
  device: { title: 'Υπολογιστής και κινητό', blurb: 'Ποντίκι, πληκτρολόγιο, παράθυρα και λύσεις σε απλά προβλήματα.' },
  internet: { title: 'Διαδίκτυο και αναζήτηση', blurb: 'Ιστοσελίδες, καρτέλες και πληροφορίες που μπορείς να εμπιστευτείς.' },
  files: { title: 'Αρχεία και έγγραφα', blurb: 'PDF, φάκελοι, κείμενα, πίνακες και εκτύπωση.' },
  messages: { title: 'Μηνύματα και κλήσεις', blurb: 'Email, ομαδικές συνομιλίες, ημερολόγιο και βιντεοκλήσεις.' },
  safety: { title: 'Ασφάλεια', blurb: 'Κωδικοί, απάτες, ύποπτα τηλεφωνήματα και άδειες εφαρμογών.' },
  money: { title: 'Χρήματα και αγορές', blurb: 'Πληρωμές, τράπεζα, ηλεκτρονικές αγορές και σύγκριση τιμών.' },
  services: { title: 'Υπηρεσίες, υγεία και μετακινήσεις', blurb: 'Αιτήσεις, δηλώσεις, ραντεβού, συνταγές και εισιτήρια.' },
};

/** The 20-hour beginner course in teaching order (same as the teacher guide). */
export const FIRST_STEPS = [8, 9, 1, 11, 10, 2, 3, 4, 5, 6, 7, 15, 12, 13, 14, 16, 17, 18, 19, 20];

interface Sortable { data: { number: number; topic: TopicId; optional: boolean } }

const stepOf = (lesson: Sortable) => {
  const index = FIRST_STEPS.indexOf(lesson.data.number);
  return index < 0 ? FIRST_STEPS.length + lesson.data.number : index;
};

/** Beginner lessons first, in course order, then the rest by number. */
export const inOrder = <T extends Sortable>(lessons: T[]) => [...lessons].sort((a, b) => stepOf(a) - stepOf(b));

export const firstSteps = <T extends Sortable>(lessons: T[]) => inOrder(lessons.filter((l) => !l.data.optional));

export const byTopic = <T extends Sortable>(lessons: T[]) => TOPIC_IDS.map((id) => ({
  id, ...TOPICS[id], lessons: inOrder(lessons.filter((l) => l.data.topic === id)),
}));

/** Beginner lessons lead through the course; the others stay inside their topic. */
export function neighbours<T extends Sortable>(lessons: T[], current: T): { prev?: T; next?: T } {
  const list = current.data.optional
    ? inOrder(lessons.filter((l) => l.data.optional && l.data.topic === current.data.topic))
    : firstSteps(lessons);
  const index = list.indexOf(current);
  return { prev: list[index - 1], next: list[index + 1] };
}
