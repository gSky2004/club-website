/**
 * The progress engine.
 *
 * Everything here is pure: given a curriculum and a set of completion records it returns
 * the same answer every time. Progress is computed on read and never stored (ADR-010,
 * BR-030), which is what keeps the dashboard, the course page and the analytics agreeing
 * with each other (journey J7).
 */

import type { CourseModule, CurriculumItemType } from '@/types/catalogue'
import type {
  ComponentProgress,
  CourseProgress,
  ItemCompletion,
  LearnerCurriculumItem,
  LearnerModule,
  ProgressComponent,
} from '@/types/learning'

/** Default weighting, configurable per course (BR-031, BR-033). */
export const defaultWeights: Record<ProgressComponent, number> = {
  lessons: 20,
  quizzes: 20,
  labs: 20,
  assignments: 20,
  project: 20,
}

const componentByType: Record<CurriculumItemType, ProgressComponent> = {
  lesson: 'lessons',
  quiz: 'quizzes',
  lab: 'labs',
  assignment: 'assignments',
}

const componentOrder: ProgressComponent[] = ['lessons', 'quizzes', 'labs', 'assignments', 'project']

export interface ProgressInput {
  modules: CourseModule[]
  completions: ItemCompletion[]
  /** Courses without a final project redistribute its weight (BR-032). */
  hasFinalProject?: boolean
  finalProjectComplete?: boolean
  weights?: Partial<Record<ProgressComponent, number>>
}

/** A completion counts only when the item was actually passed, where that applies. */
export function isCounted(completion: ItemCompletion): boolean {
  // BR-035, BR-036: an attempt that did not reach the pass mark is recorded but does not
  // contribute to progress.
  if (completion.passed === false) return false
  return true
}

/**
 * Redistributes the weight of absent components across the ones the course has, so the
 * total is always 100 (BR-032).
 */
export function normaliseWeights(
  present: ProgressComponent[],
  weights: Record<ProgressComponent, number>,
): Record<ProgressComponent, number> {
  const total = present.reduce((sum, component) => sum + weights[component], 0)
  if (total === 0) return {} as Record<ProgressComponent, number>

  const normalised = {} as Record<ProgressComponent, number>
  for (const component of present) {
    normalised[component] = (weights[component] / total) * 100
  }
  return normalised
}

export function computeCourseProgress(courseSlug: string, input: ProgressInput): CourseProgress {
  const weights = { ...defaultWeights, ...input.weights }
  const completedIds = new Set(
    input.completions.filter(isCounted).map((completion) => completion.itemId),
  )
  const totals = new Map<ProgressComponent, { completed: number; total: number }>()
  const mandatoryOutstanding: string[] = []
  let itemsCompleted = 0
  let itemsTotal = 0

  for (const module of input.modules) {
    for (const item of module.items) {
      const component = componentByType[item.type]
      const bucket = totals.get(component) ?? { completed: 0, total: 0 }
      bucket.total += 1
      itemsTotal += 1

      if (completedIds.has(item.id)) {
        bucket.completed += 1
        itemsCompleted += 1
      } else if (item.mandatory) {
        mandatoryOutstanding.push(item.title)
      }

      totals.set(component, bucket)
    }
  }

  if (input.hasFinalProject) {
    totals.set('project', {
      completed: input.finalProjectComplete ? 1 : 0,
      total: 1,
    })
    itemsTotal += 1
    if (input.finalProjectComplete) itemsCompleted += 1
    else mandatoryOutstanding.push('Final project')
  }

  const present = componentOrder.filter((component) => (totals.get(component)?.total ?? 0) > 0)
  const normalised = normaliseWeights(present, weights)

  const components: ComponentProgress[] = present.map((component) => {
    const bucket = totals.get(component) ?? { completed: 0, total: 0 }
    const percent = bucket.total === 0 ? 0 : (bucket.completed / bucket.total) * 100
    return {
      component,
      weight: round(normalised[component] ?? 0),
      completed: bucket.completed,
      total: bucket.total,
      percent: round(percent),
    }
  })

  const overall = components.reduce(
    (sum, component) => sum + (component.percent * (normalised[component.component] ?? 0)) / 100,
    0,
  )

  return {
    courseSlug,
    components,
    overall: round(overall),
    itemsCompleted,
    itemsTotal,
    mandatoryOutstanding,
    // BR-037: complete when every mandatory item is done, not merely when the bar is full.
    complete: itemsTotal > 0 && mandatoryOutstanding.length === 0,
  }
}

function round(value: number): number {
  return Math.round(value * 10) / 10
}

export interface CurriculumStateInput {
  modules: CourseModule[]
  completions: ItemCompletion[]
  bookmarkedItemIds?: string[]
  dueDates?: Record<string, string>
  /** The item the learner last opened, used to mark the current position. */
  currentItemId?: string
}

/**
 * Applies the unlock rules to a curriculum (BR-026): a module opens once every mandatory
 * item in the module before it is complete. Each locked item explains itself.
 */
export function computeCurriculumState(input: CurriculumStateInput): LearnerModule[] {
  const completedIds = new Set(
    input.completions.filter(isCounted).map((completion) => completion.itemId),
  )
  const scoreById = new Map(
    input.completions.map((completion) => [completion.itemId, completion.score]),
  )
  const bookmarked = new Set(input.bookmarkedItemIds ?? [])

  const ordered = [...input.modules].sort((a, b) => a.position - b.position)
  const result: LearnerModule[] = []

  let previousBlocking: { title: string; outstanding: number } | null = null
  let currentAssigned = false

  for (const module of ordered) {
    const locked = previousBlocking !== null && previousBlocking.outstanding > 0
    const lockedReason = locked
      ? `Finish ${previousBlocking?.outstanding} remaining item${
          previousBlocking?.outstanding === 1 ? '' : 's'
        } in "${previousBlocking?.title}" to unlock this module.`
      : undefined

    const items: LearnerCurriculumItem[] = module.items.map((item) => {
      const complete = completedIds.has(item.id)
      let state: LearnerCurriculumItem['state'] = complete
        ? 'complete'
        : locked
          ? 'locked'
          : 'available'

      if (!locked && !complete && !currentAssigned) {
        state = input.currentItemId && input.currentItemId !== item.id ? 'available' : 'current'
        if (state === 'current') currentAssigned = true
      }

      if (input.currentItemId === item.id && !complete && !locked) {
        state = 'current'
        currentAssigned = true
      }

      const score = scoreById.get(item.id)
      const dueAt = input.dueDates?.[item.id]

      return {
        id: item.id,
        title: item.title,
        type: item.type,
        minutes: item.minutes,
        mandatory: item.mandatory,
        state,
        bookmarked: bookmarked.has(item.id),
        ...(lockedReason && state === 'locked' ? { lockedReason } : {}),
        ...(dueAt ? { dueAt } : {}),
        ...(score === undefined ? {} : { score }),
      }
    })

    const outstandingMandatory = module.items.filter(
      (item) => item.mandatory && !completedIds.has(item.id),
    ).length

    result.push({
      id: module.id,
      title: module.title,
      summary: module.summary,
      position: module.position,
      items,
      state: locked ? 'locked' : outstandingMandatory === 0 ? 'complete' : 'current',
      ...(lockedReason ? { lockedReason } : {}),
    })

    previousBlocking = { title: module.title, outstanding: outstandingMandatory }
  }

  return result
}

/** The next thing to do: the first item that is current, else the first available one. */
export function nextItemOf(modules: LearnerModule[]): LearnerCurriculumItem | undefined {
  for (const module of modules) {
    const current = module.items.find((item) => item.state === 'current')
    if (current) return current
  }
  for (const module of modules) {
    const available = module.items.find((item) => item.state === 'available')
    if (available) return available
  }
  return undefined
}

/** Flattens the curriculum into reading order, for previous and next navigation. */
export function flattenItems(modules: LearnerModule[]): LearnerCurriculumItem[] {
  return modules.flatMap((module) => module.items)
}
