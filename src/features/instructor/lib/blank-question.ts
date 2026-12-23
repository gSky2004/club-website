import type { Question, QuestionType } from '@/types/assessment'

/** A blank question of the given type, with enough shape to be editable straight away. */
export function blankQuestion(type: QuestionType, id: string): Question {
  const base = { id, prompt: '', marks: 2, explanation: '' }

  switch (type) {
    case 'multiple_choice':
      return {
        ...base,
        type,
        options: [
          { id: 'a', text: '' },
          { id: 'b', text: '' },
        ],
        correctOptionId: 'a',
      }
    case 'multiple_select':
      return {
        ...base,
        type,
        options: [
          { id: 'a', text: '' },
          { id: 'b', text: '' },
          { id: 'c', text: '' },
        ],
        correctOptionIds: [],
        partialCredit: false,
      }
    case 'true_false':
      return { ...base, type, correctAnswer: true }
    case 'fill_blank':
      return { ...base, type, template: 'Use ___ to do the thing.', acceptedAnswers: [''] }
    case 'short_answer':
      return { ...base, type, marks: 4, guidance: '', modelAnswer: '' }
    case 'code':
      return { ...base, type, marks: 5, language: 'javascript', modelAnswer: '' }
    case 'matching':
      return {
        ...base,
        type,
        marks: 4,
        pairs: [
          { id: 'p1', left: '', right: '' },
          { id: 'p2', left: '', right: '' },
        ],
      }
  }
}
