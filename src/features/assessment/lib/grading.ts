/**
 * Quiz grading.
 *
 * Pure, so the same answers always produce the same marks. This runs in the browser for
 * the demonstration; the server must grade again on submit and is the authority — a client
 * that marks its own work is not an assessment (BR-043, docs/api-contracts.md §6.5).
 */

import type {
  AnswerValue,
  AttemptStatus,
  DeliveredQuestion,
  Question,
  QuestionResult,
  Quiz,
} from '@/types/assessment'
import { objectiveTypes } from '@/types/assessment'

export function isObjective(question: Pick<Question, 'type'>): boolean {
  return objectiveTypes.includes(question.type)
}

export function isAnswered(answer: AnswerValue | undefined): boolean {
  if (!answer) return false

  switch (answer.kind) {
    case 'option':
      return answer.optionId.length > 0
    case 'options':
      return answer.optionIds.length > 0
    case 'boolean':
      return true
    case 'text':
      return answer.value.trim().length > 0
    case 'matching':
      return Object.values(answer.pairs).some((value) => value.length > 0)
    default:
      return false
  }
}

function normalise(value: string, caseSensitive = false): string {
  const trimmed = value.trim().replace(/\s+/g, ' ')
  return caseSensitive ? trimmed : trimmed.toLowerCase()
}

export interface AnswerGrade {
  awarded: number
  /** Null means a human has to decide (BR-044). */
  correct: boolean | null
}

export function gradeAnswer(question: Question, answer: AnswerValue | undefined): AnswerGrade {
  // Subjective types are never marked here.
  if (question.type === 'short_answer' || question.type === 'code') {
    return { awarded: 0, correct: null }
  }

  if (!isAnswered(answer)) return { awarded: 0, correct: false }

  switch (question.type) {
    case 'multiple_choice': {
      const correct = answer?.kind === 'option' && answer.optionId === question.correctOptionId
      return { awarded: correct ? question.marks : 0, correct }
    }

    case 'true_false': {
      const correct = answer?.kind === 'boolean' && answer.value === question.correctAnswer
      return { awarded: correct ? question.marks : 0, correct }
    }

    case 'multiple_select': {
      if (answer?.kind !== 'options') return { awarded: 0, correct: false }

      const chosen = new Set(answer.optionIds)
      const expected = new Set(question.correctOptionIds)
      const hits = [...expected].filter((id) => chosen.has(id)).length
      const wrong = [...chosen].filter((id) => !expected.has(id)).length
      const exact = hits === expected.size && wrong === 0

      // BR-047: all-or-nothing unless the quiz says otherwise.
      if (!question.partialCredit) {
        return { awarded: exact ? question.marks : 0, correct: exact }
      }

      const ratio = Math.max(0, (hits - wrong) / expected.size)
      return {
        awarded: Math.round(question.marks * ratio * 100) / 100,
        correct: exact,
      }
    }

    case 'fill_blank': {
      if (answer?.kind !== 'text') return { awarded: 0, correct: false }
      const given = normalise(answer.value, question.caseSensitive)
      const correct = question.acceptedAnswers.some(
        (accepted) => normalise(accepted, question.caseSensitive) === given,
      )
      return { awarded: correct ? question.marks : 0, correct }
    }

    case 'matching': {
      if (answer?.kind !== 'matching') return { awarded: 0, correct: false }
      const hits = question.pairs.filter(
        (pair) => normalise(answer.pairs[pair.id] ?? '') === normalise(pair.right),
      ).length
      const exact = hits === question.pairs.length
      // Matching is marked proportionally: each pair is worth its share.
      const awarded = Math.round((question.marks * hits * 100) / question.pairs.length) / 100
      return { awarded, correct: exact }
    }

    default:
      return { awarded: 0, correct: null }
  }
}

export function describeAnswer(question: Question, answer: AnswerValue | undefined): string {
  if (!isAnswered(answer)) return 'Not answered'

  switch (question.type) {
    case 'multiple_choice': {
      if (answer?.kind !== 'option') return '—'
      return question.options.find((option) => option.id === answer.optionId)?.text ?? '—'
    }
    case 'multiple_select': {
      if (answer?.kind !== 'options') return '—'
      return question.options
        .filter((option) => answer.optionIds.includes(option.id))
        .map((option) => option.text)
        .join(', ')
    }
    case 'true_false':
      return answer?.kind === 'boolean' ? (answer.value ? 'True' : 'False') : '—'
    case 'fill_blank':
    case 'short_answer':
    case 'code':
      return answer?.kind === 'text' ? answer.value : '—'
    case 'matching':
      if (answer?.kind !== 'matching') return '—'
      return question.pairs
        .map((pair) => `${pair.left} → ${answer.pairs[pair.id] ?? '—'}`)
        .join('; ')
    default:
      return '—'
  }
}

export function describeCorrectAnswer(question: Question): string {
  switch (question.type) {
    case 'multiple_choice':
      return question.options.find((option) => option.id === question.correctOptionId)?.text ?? '—'
    case 'multiple_select':
      return question.options
        .filter((option) => question.correctOptionIds.includes(option.id))
        .map((option) => option.text)
        .join(', ')
    case 'true_false':
      return question.correctAnswer ? 'True' : 'False'
    case 'fill_blank':
      return question.acceptedAnswers.join(' or ')
    case 'short_answer':
    case 'code':
      return question.modelAnswer
    case 'matching':
      return question.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('; ')
    default:
      return '—'
  }
}

export interface AttemptGrade {
  results: QuestionResult[]
  provisionalScore: number
  totalMarks: number
  percentage: number
  pendingReviewCount: number
  passed: boolean
}

export function gradeAttempt(
  quiz: Quiz,
  answers: Record<string, AnswerValue>,
  status: AttemptStatus = 'submitted',
): AttemptGrade {
  const results: QuestionResult[] = quiz.questions.map((question) => {
    const answer = answers[question.id]
    const grade = gradeAnswer(question, answer)

    return {
      questionId: question.id,
      prompt: question.prompt,
      type: question.type,
      marks: question.marks,
      awarded: grade.awarded,
      correct: grade.correct,
      answered: isAnswered(answer),
      yourAnswer: describeAnswer(question, answer),
      correctAnswer: describeCorrectAnswer(question),
      explanation: question.explanation,
      revisionItemIds: question.revisionItemIds ?? [],
    }
  })

  const totalMarks = quiz.questions.reduce((sum, question) => sum + question.marks, 0)
  const provisionalScore = results.reduce((sum, result) => sum + result.awarded, 0)
  const pendingReviewCount = results.filter((result) => result.correct === null).length

  // The provisional score excludes questions awaiting review, and is labelled as such
  // wherever it is shown (BR-044).
  const markedTotal = quiz.questions
    .filter((question) => isObjective(question))
    .reduce((sum, question) => sum + question.marks, 0)

  const percentage =
    markedTotal === 0 ? 0 : Math.round((provisionalScore / markedTotal) * 1000) / 10

  return {
    results,
    provisionalScore: Math.round(provisionalScore * 100) / 100,
    totalMarks,
    percentage,
    pendingReviewCount,
    // An expired attempt is graded on what was recorded, not failed outright (BR-042).
    passed: percentage >= quiz.passingScore && status !== 'in_progress',
  }
}

/** Strips the answer key before a question is sent to the browser (BR-046). */
export function deliverQuestion(question: Question): DeliveredQuestion {
  switch (question.type) {
    case 'multiple_choice': {
      const { correctOptionId: _c, explanation: _e, ...rest } = question
      return rest
    }
    case 'multiple_select': {
      const { correctOptionIds: _c, explanation: _e, ...rest } = question
      return rest
    }
    case 'true_false': {
      const { correctAnswer: _c, explanation: _e, ...rest } = question
      return rest
    }
    case 'fill_blank': {
      const { acceptedAnswers: _a, explanation: _e, ...rest } = question
      return rest
    }
    case 'short_answer': {
      const { modelAnswer: _m, explanation: _e, ...rest } = question
      return rest
    }
    case 'code': {
      const { modelAnswer: _m, explanation: _e, ...rest } = question
      return rest
    }
    case 'matching': {
      const { pairs, explanation: _e, ...rest } = question
      return {
        ...rest,
        pairs: pairs.map((pair) => ({ id: pair.id, left: pair.left })),
        // Shuffled so the order is not the answer.
        choices: [...pairs.map((pair) => pair.right)].sort((a, b) => a.localeCompare(b)),
      }
    }
    default:
      throw new Error('Unknown question type')
  }
}

/** Milliseconds left on an attempt, floored at zero. */
export function remainingMs(expiresAt: string | null, now: number = Date.now()): number {
  if (!expiresAt) return Number.POSITIVE_INFINITY
  return Math.max(0, new Date(expiresAt).getTime() - now)
}

export function hasExpired(expiresAt: string | null, now: number = Date.now()): boolean {
  if (!expiresAt) return false
  return new Date(expiresAt).getTime() <= now
}

export function formatRemaining(ms: number): string {
  if (!Number.isFinite(ms)) return 'No time limit'
  const total = Math.floor(ms / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
