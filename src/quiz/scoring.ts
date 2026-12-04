import { Importance } from './quiz-answer.entity';
import { QUIZ_QUESTIONS } from './quiz-questions';

export interface Answer {
  questionId: string;
  answer: number;
  importance: Importance;
}
const WEIGHT: Record<Importance, number> = {
  [Importance.NICE]: 1,
  [Importance.IMPORTANT]: 2,
  [Importance.DEALBREAKER]: 3,
};

export function scoreCompatibility(mine : Answer[], theirs : Answer[]) {
    const theirById = new Map(theirs.map((a) => [a.questionId, a]));

    let mySum = 0, myWeight = 0;
    let theirSum = 0, theirWeight = 0;
    let dealbreaker = false;
    const gaps: { questionId: string; gap: number }[] = [];

    for (const a of mine) {
    const b = theirById.get(a.questionId);
    if (!b) continue; // they skipped this question

    const gap = Math.abs(a.answer - b.answer); // 0 (same) to 4 (opposite)
    const similarity = 1 - gap / 4;            // 1.0 (same) to 0.0 (opposite)

    // Either side's dealbreaker + answers 2+ apart → not compatible
    const isDealbreaker =
      a.importance === Importance.DEALBREAKER || b.importance === Importance.DEALBREAKER;
    if (isDealbreaker && gap > 1) dealbreaker = true;

    // Weighted by how much it matters to ME...
    mySum += WEIGHT[a.importance] * similarity;
    myWeight += WEIGHT[a.importance];
    // ...and how much it matters to THEM
    theirSum += WEIGHT[b.importance] * similarity;
    theirWeight += WEIGHT[b.importance];

    if (gap >= 2) gaps.push({ questionId: a.questionId, gap });
  }

    if (myWeight === 0) return { score: null, dealbreaker: false, differences: [] };

    const score = Math.round(((mySum / myWeight + theirSum / theirWeight) / 2) * 100); // 0.0 to 1.0

    const differences = gaps
    .sort((x, y) => y.gap - x.gap)
    .slice(0, 3)
    .map((g) => QUIZ_QUESTIONS.find((q) => q.id === g.questionId)!.topic);

  return { score, dealbreaker, differences };
}