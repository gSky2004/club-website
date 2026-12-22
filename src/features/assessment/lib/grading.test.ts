import { describe, expect, it } from 'vitest'

import {
  deliverQuestion,
  describeCorrectAnswer,
  formatRemaining,
  gradeAnswer,
  gradeAttempt,
  hasExpired,
  isAnswered,
  remainingMs,
} from './grading'
import type { Question, Quiz } from '@/types/assessment'

const multipleChoice: Question = {
  id: 'q1',
  type: 'multiple_choice',
  prompt: 'Which value is falsy?',
  marks: 2,
  explanation: 'An empty string is one of the six falsy values.',
  options: [
    { id: 'a', text: '[]' },
    { id: 'b', text: "''" },
    { id: 'c', text: '{}' },
  ],
  correctOptionId: 'b',
}

const multipleSelect: Question = {
  id: 'q2',
  type: 'multiple_select',
  prompt: 'Which methods return a new array?',
  marks: 3,
  explanation: 'map and filter return new arrays; sort mutates in place.',
  options: [
    { id: 'map', text: 'map' },
    { id: 'filter', text: 'filter' },
    { id: 'sort', text: 'sort' },
  ],
  correctOptionIds: ['map', 'filter'],
}

const trueFalse: Question = {
  id: 'q3',
  type: 'true_false',
  prompt: 'fetch rejects when the server returns 404.',
  marks: 1,
  explanation: 'It resolves; a 404 is a successful response with a failing status.',
  correctAnswer: false,
}

const fillBlank: Question = {
  id: 'q4',
  type: 'fill_blank',
  prompt: 'Complete the sentence.',
  marks: 2,
  explanation: 'A settled promise never changes again.',
  template: 'A promise settles ___.',
  acceptedAnswers: ['once', 'only once'],
}

const shortAnswer: Question = {
  id: 'q5',
  type: 'short_answer',
  prompt: 'Why catch at the end of a chain?',
  marks: 4,
  explanation: 'A single catch handles a rejection from any earlier step.',
  guidance: 'Two or three sentences.',
  modelAnswer: 'Because it handles a rejection from any step before it.',
}

const matching: Question = {
  id: 'q6',
  type: 'matching',
  prompt: 'Match each method to what it returns.',
  marks: 3,
  explanation: 'map transforms, filter selects, reduce accumulates.',
  pairs: [
    { id: 'p1', left: 'map', right: 'A new array of the same length' },
    { id: 'p2', left: 'filter', right: 'A new array, possibly shorter' },
    { id: 'p3', left: 'reduce', right: 'A single value' },
  ],
}

describe('isAnswered', () => {
  it('treats whitespace as unanswered', () => {
    expect(isAnswered({ kind: 'text', value: '   ' })).toBe(false)
    expect(isAnswered({ kind: 'text', value: 'once' })).toBe(true)
  })

  it('treats false as an answer, not an absence', () => {
    expect(isAnswered({ kind: 'boolean', value: false })).toBe(true)
  })

  it('treats an empty selection as unanswered', () => {
    expect(isAnswered({ kind: 'options', optionIds: [] })).toBe(false)
  })

  it('treats undefined as unanswered', () => {
    expect(isAnswered(undefined)).toBe(false)
  })
})

describe('objective grading (BR-043)', () => {
  it('marks a correct multiple choice answer', () => {
    expect(gradeAnswer(multipleChoice, { kind: 'option', optionId: 'b' })).toEqual({
      awarded: 2,
      correct: true,
    })
  })

  it('marks a wrong multiple choice answer', () => {
    expect(gradeAnswer(multipleChoice, { kind: 'option', optionId: 'a' })).toEqual({
      awarded: 0,
      correct: false,
    })
  })

  it('awards nothing for an unanswered question', () => {
    expect(gradeAnswer(multipleChoice, undefined)).toEqual({ awarded: 0, correct: false })
  })

  // BR-047: all-or-nothing by default.
  it('gives no marks for a partially correct multiple selection', () => {
    expect(gradeAnswer(multipleSelect, { kind: 'options', optionIds: ['map'] })).toEqual({
      awarded: 0,
      correct: false,
    })
  })

  it('gives full marks only for the exact multiple selection', () => {
    expect(gradeAnswer(multipleSelect, { kind: 'options', optionIds: ['filter', 'map'] })).toEqual({
      awarded: 3,
      correct: true,
    })
  })

  it('penalises a wrong extra choice when partial credit is enabled', () => {
    const partial: Question = { ...multipleSelect, partialCredit: true }

    expect(gradeAnswer(partial, { kind: 'options', optionIds: ['map'] }).awarded).toBe(1.5)
    expect(
      gradeAnswer(partial, { kind: 'options', optionIds: ['map', 'filter', 'sort'] }).awarded,
    ).toBe(1.5)
    expect(gradeAnswer(partial, { kind: 'options', optionIds: ['sort'] }).awarded).toBe(0)
  })

  it('marks true or false, including a correct answer of false', () => {
    expect(gradeAnswer(trueFalse, { kind: 'boolean', value: false }).correct).toBe(true)
    expect(gradeAnswer(trueFalse, { kind: 'boolean', value: true }).correct).toBe(false)
  })

  it('accepts any of the accepted fill-in answers, ignoring case and spacing', () => {
    expect(gradeAnswer(fillBlank, { kind: 'text', value: 'Once' }).correct).toBe(true)
    expect(gradeAnswer(fillBlank, { kind: 'text', value: '  only   once ' }).correct).toBe(true)
    expect(gradeAnswer(fillBlank, { kind: 'text', value: 'twice' }).correct).toBe(false)
  })

  it('respects case sensitivity when the question asks for it', () => {
    const strict: Question = { ...fillBlank, caseSensitive: true }
    expect(gradeAnswer(strict, { kind: 'text', value: 'Once' }).correct).toBe(false)
    expect(gradeAnswer(strict, { kind: 'text', value: 'once' }).correct).toBe(true)
  })

  it('marks matching proportionally', () => {
    const allRight = gradeAnswer(matching, {
      kind: 'matching',
      pairs: {
        p1: 'A new array of the same length',
        p2: 'A new array, possibly shorter',
        p3: 'A single value',
      },
    })
    expect(allRight).toEqual({ awarded: 3, correct: true })

    const twoRight = gradeAnswer(matching, {
      kind: 'matching',
      pairs: {
        p1: 'A new array of the same length',
        p2: 'A single value',
        p3: 'A single value',
      },
    })
    expect(twoRight.awarded).toBe(2)
    expect(twoRight.correct).toBe(false)
  })
})

describe('subjective grading (BR-044)', () => {
  it('leaves a short answer for a human to mark', () => {
    expect(
      gradeAnswer(shortAnswer, { kind: 'text', value: 'Because it catches everything.' }),
    ).toEqual({ awarded: 0, correct: null })
  })

  it('leaves a code answer for a human, even when unanswered', () => {
    const code: Question = {
      id: 'q7',
      type: 'code',
      prompt: 'Write a function that doubles each number.',
      marks: 5,
      explanation: 'map is the natural choice.',
      language: 'javascript',
      modelAnswer: 'const double = (ns) => ns.map((n) => n * 2)',
    }
    expect(gradeAnswer(code, undefined).correct).toBeNull()
  })
})

describe('attempt grading', () => {
  const quiz: Quiz = {
    id: 'quiz-1',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-12',
    title: 'Module 3 quiz',
    instructions: '',
    timeLimitMinutes: 20,
    attemptLimit: 2,
    passingScore: 70,
    questions: [multipleChoice, trueFalse, shortAnswer],
  }

  it('scores only the machine-markable questions and counts the rest as pending', () => {
    const grade = gradeAttempt(quiz, {
      q1: { kind: 'option', optionId: 'b' },
      q3: { kind: 'boolean', value: false },
      q5: { kind: 'text', value: 'Because a single catch handles any earlier rejection.' },
    })

    expect(grade.provisionalScore).toBe(3)
    expect(grade.pendingReviewCount).toBe(1)
    // 3 of the 3 machine-marked marks, so 100% provisionally — the 4-mark short answer
    // is excluded until a human marks it.
    expect(grade.percentage).toBe(100)
    expect(grade.passed).toBe(true)
  })

  it('fails an attempt below the passing score', () => {
    const grade = gradeAttempt(quiz, { q1: { kind: 'option', optionId: 'a' } })

    expect(grade.percentage).toBe(0)
    expect(grade.passed).toBe(false)
  })

  it('records which questions went unanswered', () => {
    const grade = gradeAttempt(quiz, { q1: { kind: 'option', optionId: 'b' } })

    expect(grade.results.filter((result) => !result.answered)).toHaveLength(2)
  })

  // BR-042: an expired attempt is graded on what was recorded.
  it('grades a time-expired attempt on the answers it has', () => {
    const grade = gradeAttempt(
      quiz,
      { q1: { kind: 'option', optionId: 'b' }, q3: { kind: 'boolean', value: false } },
      'time_expired',
    )

    expect(grade.provisionalScore).toBe(3)
    expect(grade.passed).toBe(true)
  })

  it('does not pass an attempt that is still in progress', () => {
    const grade = gradeAttempt(quiz, { q1: { kind: 'option', optionId: 'b' } }, 'in_progress')
    expect(grade.passed).toBe(false)
  })

  it('carries the explanation and correct answer into the result (BR-046)', () => {
    const grade = gradeAttempt(quiz, {})
    const first = grade.results[0]

    expect(first?.correctAnswer).toBe("''")
    expect(first?.explanation).toContain('falsy')
  })
})

describe('question delivery (BR-046)', () => {
  it('removes the answer key from a multiple choice question', () => {
    const delivered = deliverQuestion(multipleChoice) as Record<string, unknown>

    expect(delivered['correctOptionId']).toBeUndefined()
    expect(delivered['explanation']).toBeUndefined()
    expect(delivered['options']).toHaveLength(3)
  })

  it('removes the right-hand side of matching pairs and offers shuffled choices', () => {
    const delivered = deliverQuestion(matching) as unknown as {
      pairs: Array<{ id: string; left: string; right?: string }>
      choices: string[]
    }

    expect(delivered.pairs.every((pair) => pair.right === undefined)).toBe(true)
    expect(delivered.choices).toHaveLength(3)
  })

  it('removes the model answer from a short answer question', () => {
    const delivered = deliverQuestion(shortAnswer) as Record<string, unknown>
    expect(delivered['modelAnswer']).toBeUndefined()
    expect(delivered['guidance']).toBe('Two or three sentences.')
  })
})

describe('the timer (BR-041, BR-042)', () => {
  const now = new Date('2026-12-22T10:00:00Z').getTime()

  it('reports the time left', () => {
    expect(remainingMs('2026-12-22T10:05:00Z', now)).toBe(300_000)
  })

  it('floors at zero rather than going negative', () => {
    expect(remainingMs('2026-12-22T09:55:00Z', now)).toBe(0)
  })

  it('treats an untimed quiz as never expiring', () => {
    expect(remainingMs(null, now)).toBe(Number.POSITIVE_INFINITY)
    expect(hasExpired(null, now)).toBe(false)
  })

  it('detects expiry', () => {
    expect(hasExpired('2026-12-22T09:59:59Z', now)).toBe(true)
    expect(hasExpired('2026-12-22T10:00:01Z', now)).toBe(false)
  })

  it('formats the time left for display', () => {
    expect(formatRemaining(300_000)).toBe('5:00')
    expect(formatRemaining(61_000)).toBe('1:01')
    expect(formatRemaining(0)).toBe('0:00')
    expect(formatRemaining(Number.POSITIVE_INFINITY)).toBe('No time limit')
  })
})

describe('answer descriptions', () => {
  it('describes the correct answer for every type', () => {
    expect(describeCorrectAnswer(multipleChoice)).toBe("''")
    expect(describeCorrectAnswer(trueFalse)).toBe('False')
    expect(describeCorrectAnswer(fillBlank)).toBe('once or only once')
    expect(describeCorrectAnswer(matching)).toContain('map → A new array')
  })
})
