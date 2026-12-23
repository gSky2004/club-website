/**
 * Marking arithmetic.
 *
 * Pure, so the same marks always produce the same result, and so the rules can be tested
 * without a browser. The server must apply the identical arithmetic: a score the client
 * computed is a suggestion, not a grade (BR-055, docs/api-contracts.md §7.4).
 */

import type { RubricCriterion, RubricScore } from '@/types/assessment'

/** Rubric weights are a mark scheme; they only make sense when they total 100 (BR-055). */
export function rubricWeight(rubric: RubricCriterion[]): number {
  return rubric.reduce((sum, criterion) => sum + criterion.weight, 0)
}

export function rubricWeightsValid(rubric: RubricCriterion[]): boolean {
  return rubric.length === 0 || rubricWeight(rubric) === 100
}

/**
 * Turns per-criterion marks, each out of 100, into a mark out of the assignment total.
 * A criterion with no mark recorded contributes nothing, so a half-filled rubric cannot
 * quietly award full marks.
 */
export function scoreFromRubric(
  rubric: RubricCriterion[],
  scores: RubricScore[],
  maxScore: number,
): number {
  if (rubric.length === 0) return 0

  const weighted = rubric.reduce((sum, criterion) => {
    const given = scores.find((entry) => entry.criterionId === criterion.id)
    if (!given) return sum
    const bounded = Math.max(0, Math.min(100, given.score))
    return sum + (bounded * criterion.weight) / 100
  }, 0)

  return Math.round((weighted / 100) * maxScore)
}

/**
 * The settled percentage for a quiz attempt: the machine's marks plus the human's, over
 * the whole paper. Deliberately not the provisional percentage the learner saw, which
 * excluded everything nobody had marked (ADR-025).
 */
export function finalPercentage(
  objectiveAwarded: number,
  manualAwarded: number,
  totalMarks: number,
): number {
  if (totalMarks <= 0) return 0
  const awarded = Math.max(0, objectiveAwarded + manualAwarded)
  return Math.round((awarded / totalMarks) * 1000) / 10
}

/** Whether every question a human has to mark now carries a mark. */
export function allManuallyMarked(
  manualQuestionIds: string[],
  marks: Record<string, { awarded: number }>,
): boolean {
  return manualQuestionIds.every((id) => marks[id] !== undefined)
}
