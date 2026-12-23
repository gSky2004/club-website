import { describe, expect, it } from 'vitest'

import {
  allManuallyMarked,
  finalPercentage,
  rubricWeight,
  rubricWeightsValid,
  scoreFromRubric,
} from '@/features/instructor/lib/marking'
import type { RubricCriterion } from '@/types/assessment'

/** Unit tests for the marking rules (BR-055, BR-057, ADR-025). */

const rubric: RubricCriterion[] = [
  { id: 'r1', title: 'Correctness', description: 'It does what was asked', weight: 50 },
  { id: 'r2', title: 'Readability', description: 'A stranger could follow it', weight: 30 },
  { id: 'r3', title: 'Accessibility', description: 'Usable by keyboard', weight: 20 },
]

describe('rubric weights (BR-055)', () => {
  it('adds the weights up', () => {
    expect(rubricWeight(rubric)).toBe(100)
  })

  it('accepts an empty rubric, because not every item is marked by one', () => {
    expect(rubricWeightsValid([])).toBe(true)
  })

  it('rejects weights that do not total 100', () => {
    expect(rubricWeightsValid(rubric.slice(0, 2))).toBe(false)
    expect(
      rubricWeightsValid([{ id: 'r1', title: 'All of it', description: '', weight: 120 }]),
    ).toBe(false)
  })
})

describe('scoreFromRubric (BR-055)', () => {
  it('awards full marks when every criterion is full', () => {
    const scores = rubric.map((criterion) => ({ criterionId: criterion.id, score: 100 }))
    expect(scoreFromRubric(rubric, scores, 100)).toBe(100)
  })

  it('weights each criterion by its share', () => {
    // 100 on a 50% criterion, nothing elsewhere, is half the marks.
    expect(scoreFromRubric(rubric, [{ criterionId: 'r1', score: 100 }], 100)).toBe(50)
  })

  it('scales to the assignment total rather than assuming 100', () => {
    const scores = rubric.map((criterion) => ({ criterionId: criterion.id, score: 50 }))
    expect(scoreFromRubric(rubric, scores, 40)).toBe(20)
  })

  it('counts a criterion with no mark as zero, not as full marks', () => {
    expect(scoreFromRubric(rubric, [{ criterionId: 'r2', score: 100 }], 100)).toBe(30)
  })

  it('bounds a mark outside 0 to 100', () => {
    expect(scoreFromRubric(rubric, [{ criterionId: 'r1', score: 400 }], 100)).toBe(50)
    expect(scoreFromRubric(rubric, [{ criterionId: 'r1', score: -20 }], 100)).toBe(0)
  })

  it('returns zero when there is no rubric to apply', () => {
    expect(scoreFromRubric([], [{ criterionId: 'r1', score: 100 }], 100)).toBe(0)
  })
})

describe('finalPercentage (ADR-025)', () => {
  it('adds the human marks to the machine marks over the whole paper', () => {
    // 6 of 6 objective marks, 3 of 4 written: 9 out of 10.
    expect(finalPercentage(6, 3, 10)).toBe(90)
  })

  it('is not the provisional percentage, which ignored the unmarked questions', () => {
    // The learner saw 6/6 = 100% provisionally; the settled result is 60%.
    expect(finalPercentage(6, 0, 10)).toBe(60)
  })

  it('keeps one decimal place', () => {
    expect(finalPercentage(2, 0, 3)).toBe(66.7)
  })

  it('handles a paper worth nothing without dividing by zero', () => {
    expect(finalPercentage(0, 0, 0)).toBe(0)
  })

  it('never returns a negative percentage', () => {
    expect(finalPercentage(-5, 0, 10)).toBe(0)
  })
})

describe('allManuallyMarked', () => {
  it('is true only when every question a human owns has a mark', () => {
    expect(allManuallyMarked(['q1', 'q2'], { q1: { awarded: 2 } })).toBe(false)
    expect(allManuallyMarked(['q1', 'q2'], { q1: { awarded: 2 }, q2: { awarded: 0 } })).toBe(true)
  })

  it('treats a zero as marked, because zero is a mark', () => {
    expect(allManuallyMarked(['q1'], { q1: { awarded: 0 } })).toBe(true)
  })

  it('is true when nothing needs a human', () => {
    expect(allManuallyMarked([], {})).toBe(true)
  })
})
