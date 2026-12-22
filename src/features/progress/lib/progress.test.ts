import { describe, expect, it } from 'vitest'

import {
  computeCourseProgress,
  computeCurriculumState,
  defaultWeights,
  flattenItems,
  nextItemOf,
  normaliseWeights,
} from './progress'
import type { CourseModule } from '@/types/catalogue'
import type { ItemCompletion } from '@/types/learning'

function module_(
  id: string,
  position: number,
  items: Array<[string, CourseModule['items'][number]['type'], boolean?]>,
): CourseModule {
  return {
    id,
    title: `Module ${position}`,
    summary: '',
    position,
    items: items.map(([itemId, type, mandatory = true]) => ({
      id: itemId,
      title: itemId,
      type,
      minutes: 10,
      mandatory,
    })),
  }
}

function completion(itemId: string, extra: Partial<ItemCompletion> = {}): ItemCompletion {
  return {
    id: `c-${itemId}`,
    userId: 'u1',
    courseSlug: 'course',
    itemId,
    type: 'lesson',
    completedAt: '2026-12-01T10:00:00+03:00',
    ...extra,
  }
}

describe('weight normalisation (BR-032)', () => {
  it('leaves a full set of components at their configured weights', () => {
    const result = normaliseWeights(
      ['lessons', 'quizzes', 'labs', 'assignments', 'project'],
      defaultWeights,
    )
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100)
    expect(result.lessons).toBeCloseTo(20)
  })

  it('redistributes the weight of absent components so the total stays 100', () => {
    const result = normaliseWeights(['lessons', 'quizzes'], defaultWeights)

    expect(result.lessons).toBeCloseTo(50)
    expect(result.quizzes).toBeCloseTo(50)
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100)
  })

  it('honours a course-specific weighting (BR-033)', () => {
    const result = normaliseWeights(['lessons', 'assignments'], {
      ...defaultWeights,
      lessons: 30,
      assignments: 70,
    })

    expect(result.lessons).toBeCloseTo(30)
    expect(result.assignments).toBeCloseTo(70)
  })
})

describe('course progress (BR-030, BR-031)', () => {
  const modules: CourseModule[] = [
    module_('m1', 1, [
      ['l1', 'lesson'],
      ['l2', 'lesson'],
      ['q1', 'quiz'],
    ]),
    module_('m2', 2, [
      ['l3', 'lesson'],
      ['lab1', 'lab'],
      ['a1', 'assignment'],
    ]),
  ]

  it('reports nothing done for a fresh enrolment', () => {
    const progress = computeCourseProgress('course', { modules, completions: [] })

    expect(progress.overall).toBe(0)
    expect(progress.itemsCompleted).toBe(0)
    expect(progress.itemsTotal).toBe(6)
    expect(progress.complete).toBe(false)
  })

  it('weights components rather than counting items', () => {
    // All three lessons done, nothing else: lessons are one of four components present,
    // so 25% of the course, fully complete.
    const progress = computeCourseProgress('course', {
      modules,
      completions: [completion('l1'), completion('l2'), completion('l3')],
    })

    expect(progress.overall).toBeCloseTo(25, 1)
    expect(progress.components.find((c) => c.component === 'lessons')?.percent).toBe(100)
    expect(progress.components.find((c) => c.component === 'quizzes')?.percent).toBe(0)
  })

  it('reaches 100 and reports complete when every item is done (BR-037)', () => {
    const progress = computeCourseProgress('course', {
      modules,
      completions: [
        completion('l1'),
        completion('l2'),
        completion('l3'),
        completion('q1', { type: 'quiz', passed: true, score: 80 }),
        completion('lab1', { type: 'lab' }),
        completion('a1', { type: 'assignment', passed: true, score: 72 }),
      ],
    })

    expect(progress.overall).toBe(100)
    expect(progress.complete).toBe(true)
    expect(progress.mandatoryOutstanding).toEqual([])
  })

  // BR-035: a failed attempt is recorded but contributes nothing.
  it('does not count a failed quiz attempt', () => {
    const progress = computeCourseProgress('course', {
      modules,
      completions: [completion('q1', { type: 'quiz', passed: false, score: 40 })],
    })

    expect(progress.overall).toBe(0)
    expect(progress.components.find((c) => c.component === 'quizzes')?.completed).toBe(0)
    expect(progress.mandatoryOutstanding).toContain('q1')
  })

  it('includes the final project as a component when the course has one', () => {
    const withProject = computeCourseProgress('course', {
      modules,
      completions: [],
      hasFinalProject: true,
    })

    expect(withProject.itemsTotal).toBe(7)
    expect(withProject.components.map((c) => c.component)).toContain('project')
    expect(withProject.mandatoryOutstanding).toContain('Final project')
  })

  it('renormalises when a course has no quizzes at all (BR-032, E-11)', () => {
    const lessonsOnly: CourseModule[] = [
      module_('m1', 1, [
        ['l1', 'lesson'],
        ['l2', 'lesson'],
      ]),
    ]

    const progress = computeCourseProgress('course', {
      modules: lessonsOnly,
      completions: [completion('l1')],
    })

    // Lessons are the only component, so they carry the whole 100.
    expect(progress.components).toHaveLength(1)
    expect(progress.components[0]?.weight).toBe(100)
    expect(progress.overall).toBe(50)
  })

  it('counts an optional item towards progress but not towards completion', () => {
    const withOptional: CourseModule[] = [
      module_('m1', 1, [
        ['l1', 'lesson'],
        ['l2', 'lesson', false],
      ]),
    ]

    const progress = computeCourseProgress('course', {
      modules: withOptional,
      completions: [completion('l1')],
    })

    expect(progress.overall).toBe(50)
    expect(progress.mandatoryOutstanding).toEqual([])
    expect(progress.complete).toBe(true)
  })

  it('handles a course with no items without dividing by zero', () => {
    const progress = computeCourseProgress('course', { modules: [], completions: [] })

    expect(progress.overall).toBe(0)
    expect(progress.complete).toBe(false)
  })
})

describe('curriculum unlocking (BR-026, FR-406)', () => {
  const modules: CourseModule[] = [
    module_('m1', 1, [
      ['l1', 'lesson'],
      ['l2', 'lesson'],
    ]),
    module_('m2', 2, [['l3', 'lesson']]),
    module_('m3', 3, [['l4', 'lesson']]),
  ]

  it('locks every module after the first until its predecessor is finished', () => {
    const state = computeCurriculumState({ modules, completions: [] })

    expect(state[0]?.state).toBe('current')
    expect(state[1]?.state).toBe('locked')
    expect(state[2]?.state).toBe('locked')
  })

  it('names what would unlock a locked module (FR-304)', () => {
    const state = computeCurriculumState({ modules, completions: [completion('l1')] })

    expect(state[1]?.lockedReason).toContain('Module 1')
    expect(state[1]?.lockedReason).toContain('1 remaining item')
  })

  it('unlocks the next module once the mandatory items before it are complete', () => {
    const state = computeCurriculumState({
      modules,
      completions: [completion('l1'), completion('l2')],
    })

    expect(state[0]?.state).toBe('complete')
    expect(state[1]?.state).toBe('current')
    expect(state[1]?.items[0]?.state).toBe('current')
    expect(state[2]?.state).toBe('locked')
  })

  it('marks the first unfinished item as current', () => {
    const state = computeCurriculumState({ modules, completions: [completion('l1')] })

    expect(state[0]?.items[0]?.state).toBe('complete')
    expect(state[0]?.items[1]?.state).toBe('current')
  })

  it('marks the item the learner is reading as current, wherever it sits', () => {
    const state = computeCurriculumState({
      modules,
      completions: [completion('l1')],
      currentItemId: 'l2',
    })

    expect(state[0]?.items[1]?.state).toBe('current')
  })

  it('flags bookmarked items', () => {
    const state = computeCurriculumState({
      modules,
      completions: [],
      bookmarkedItemIds: ['l2'],
    })

    expect(state[0]?.items[1]?.bookmarked).toBe(true)
    expect(state[0]?.items[0]?.bookmarked).toBe(false)
  })
})

describe('navigation helpers', () => {
  const modules: CourseModule[] = [
    module_('m1', 1, [
      ['l1', 'lesson'],
      ['l2', 'lesson'],
    ]),
    module_('m2', 2, [['l3', 'lesson']]),
  ]

  it('finds the next thing to do', () => {
    const state = computeCurriculumState({ modules, completions: [completion('l1')] })
    expect(nextItemOf(state)?.id).toBe('l2')
  })

  it('returns nothing to do when the course is finished', () => {
    const state = computeCurriculumState({
      modules,
      completions: [completion('l1'), completion('l2'), completion('l3')],
    })
    expect(nextItemOf(state)).toBeUndefined()
  })

  it('flattens the curriculum into reading order', () => {
    const state = computeCurriculumState({ modules, completions: [] })
    expect(flattenItems(state).map((item) => item.id)).toEqual(['l1', 'l2', 'l3'])
  })
})
