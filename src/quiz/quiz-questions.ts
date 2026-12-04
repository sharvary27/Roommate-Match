export interface QuizQuestion {
  id: string;
  topic: string;      // short label for "You differ on: ..."
  text: string;
  lowLabel: string;   // what 1 means
  highLabel: string;  // what 5 means
}
 
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'sleep',       topic: 'sleep schedule', text: 'When do you usually go to bed?',             lowLabel: 'Before 10pm',      highLabel: 'After 2am' },
  { id: 'cleanliness', topic: 'cleanliness',    text: 'How tidy do you keep shared spaces?',        lowLabel: 'Pretty relaxed',   highLabel: 'Spotless' },
  { id: 'guests',      topic: 'guests',         text: 'How often do you have guests over?',         lowLabel: 'Rarely',           highLabel: 'Very often' },
  { id: 'noise',       topic: 'noise',          text: 'How much noise is okay at home?',            lowLabel: 'Quiet please',     highLabel: 'Lively is fine' },
  { id: 'smoking',     topic: 'smoking',        text: 'How do you feel about smoking at home?',     lowLabel: 'Not okay',         highLabel: 'Totally fine' },
  { id: 'drinking',    topic: 'drinking',       text: 'How often do you drink at home?',            lowLabel: 'Never',            highLabel: 'Often' },
  { id: 'pets',        topic: 'pets',           text: 'How do you feel about pets at home?',        lowLabel: 'No pets please',   highLabel: 'Love them' },
  { id: 'sharing',     topic: 'sharing food',   text: 'Do you like sharing food and kitchen items?', lowLabel: 'Keep things separate', highLabel: 'Share everything' },
];

export const QUESTION_IDS = QUIZ_QUESTIONS.map((q) => q.id);