/**
 * Hooks for the instructor workspace.
 *
 * Authoring mutations return the whole view they changed, so the cache is set from the
 * response rather than refetched — a builder that flickers after every keystroke is not a
 * builder anyone will use. Anything a student can see is invalidated as well, because
 * publishing and grading change their pages too (journey J7).
 */

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { instructorService } from '@/services/instructor.service'
import { queryKeys } from '@/services/query-keys'
import type { Assignment, Challenge, Lab, Question } from '@/types/assessment'
import type { ContentBlock, Resource } from '@/types/learning'
import type {
  AttemptMarkPayload,
  CourseBuilderView,
  CourseMetaPayload,
  GradePayload,
  ItemPayload,
  QuestionBankQuery,
  QuizEditorView,
  QuizSettingsPayload,
  ReviewQueueQuery,
} from '@/types/instructor'

/** Everything a student could be looking at that an instructor action changes. */
function invalidateLearnerFacing(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
}

function invalidateWorkspace(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
}

// --- Overview ---------------------------------------------------------------

export function useInstructorDashboard() {
  return useQuery({
    queryKey: queryKeys.instructor.dashboard,
    queryFn: () => instructorService.dashboard(),
  })
}

export function useInstructorCourses() {
  return useQuery({
    queryKey: queryKeys.instructor.courses,
    queryFn: () => instructorService.courses(),
  })
}

export function useCreateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { title: string; category: string }) =>
      instructorService.createCourse(payload),
    onSuccess: () => {
      invalidateWorkspace(queryClient)
      invalidateLearnerFacing(queryClient)
    },
  })
}

// --- Course builder ----------------------------------------------------------

export function useCourseBuilder(slug: string) {
  return useQuery({
    queryKey: queryKeys.instructor.builder(slug),
    queryFn: () => instructorService.builder(slug),
    enabled: Boolean(slug),
  })
}

/** Every builder mutation writes the returned view straight into the cache. */
function useBuilderMutation<TArgs>(
  slug: string,
  mutationFn: (args: TArgs) => Promise<CourseBuilderView>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.builder(slug), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.courses })
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.dashboard })
    },
  })
}

export function useUpdateCourseMeta(slug: string) {
  return useBuilderMutation(slug, (payload: CourseMetaPayload) =>
    instructorService.updateMeta(slug, payload),
  )
}

export function useSetPublication(slug: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (published: boolean) => instructorService.setPublication(slug, published),
    onSuccess: () => {
      invalidateWorkspace(queryClient)
      // Publishing puts the course in the student catalogue (journey J6).
      invalidateLearnerFacing(queryClient)
    },
  })
}

export function useCreateModule(slug: string) {
  return useBuilderMutation(slug, (payload: { title: string; summary: string }) =>
    instructorService.createModule(slug, payload),
  )
}

export function useUpdateModule(slug: string) {
  return useBuilderMutation(slug, (args: { moduleId: string; title: string; summary: string }) =>
    instructorService.updateModule(slug, args.moduleId, {
      title: args.title,
      summary: args.summary,
    }),
  )
}

export function useDeleteModule(slug: string) {
  return useBuilderMutation(slug, (moduleId: string) =>
    instructorService.deleteModule(slug, moduleId),
  )
}

export function useMoveModule(slug: string) {
  return useBuilderMutation(slug, (args: { moduleId: string; direction: 'up' | 'down' }) =>
    instructorService.moveModule(slug, args.moduleId, args.direction),
  )
}

export function useCreateItem(slug: string) {
  return useBuilderMutation(slug, (args: { moduleId: string } & ItemPayload) =>
    instructorService.createItem(slug, args.moduleId, {
      title: args.title,
      type: args.type,
      minutes: args.minutes,
      mandatory: args.mandatory,
    }),
  )
}

export function useUpdateItem(slug: string) {
  return useBuilderMutation(slug, (args: { itemId: string } & Partial<ItemPayload>) => {
    const { itemId, ...payload } = args
    return instructorService.updateItem(slug, itemId, payload)
  })
}

export function useDeleteItem(slug: string) {
  return useBuilderMutation(slug, (itemId: string) => instructorService.deleteItem(slug, itemId))
}

export function useMoveItem(slug: string) {
  return useBuilderMutation(slug, (args: { itemId: string; direction: 'up' | 'down' }) =>
    instructorService.moveItem(slug, args.itemId, args.direction),
  )
}

// --- Content editors ------------------------------------------------------------

export function useLessonEditor(slug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.lesson(slug, itemId),
    queryFn: () => instructorService.lesson(slug, itemId),
    enabled: Boolean(slug && itemId),
  })
}

export function useSaveLesson(slug: string, itemId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { summary: string; blocks: ContentBlock[]; resources: Resource[] }) =>
      instructorService.saveLesson(slug, itemId, payload),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.lesson(slug, itemId), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.builder(slug) })
      invalidateLearnerFacing(queryClient)
    },
  })
}

export function useQuizEditor(slug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.quiz(slug, itemId),
    queryFn: () => instructorService.quiz(slug, itemId),
    enabled: Boolean(slug && itemId),
  })
}

function useQuizMutation<TArgs>(
  slug: string,
  itemId: string,
  mutationFn: (args: TArgs) => Promise<QuizEditorView>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.quiz(slug, itemId), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.builder(slug) })
      invalidateLearnerFacing(queryClient)
    },
  })
}

export function useSaveQuizSettings(slug: string, itemId: string) {
  return useQuizMutation(slug, itemId, (payload: QuizSettingsPayload) =>
    instructorService.saveQuizSettings(slug, itemId, payload),
  )
}

export function useSaveQuestion(slug: string, itemId: string) {
  return useQuizMutation(slug, itemId, (question: Question) =>
    instructorService.saveQuestion(slug, itemId, question),
  )
}

export function useDeleteQuestion(slug: string, itemId: string) {
  return useQuizMutation(slug, itemId, (questionId: string) =>
    instructorService.deleteQuestion(slug, itemId, questionId),
  )
}

export function useMoveQuestion(slug: string, itemId: string) {
  return useQuizMutation(slug, itemId, (args: { questionId: string; direction: 'up' | 'down' }) =>
    instructorService.moveQuestion(slug, itemId, args.questionId, args.direction),
  )
}

export function useImportQuestion(slug: string, itemId: string) {
  return useQuizMutation(slug, itemId, (entryId: string) =>
    instructorService.importQuestion(slug, itemId, entryId),
  )
}

export function useAssignmentEditor(slug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.assignment(slug, itemId),
    queryFn: () => instructorService.assignment(slug, itemId),
    enabled: Boolean(slug && itemId),
  })
}

export function useSaveAssignment(slug: string, itemId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Omit<Assignment, 'id' | 'courseSlug' | 'itemId'>) =>
      instructorService.saveAssignment(slug, itemId, payload),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.assignment(slug, itemId), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.builder(slug) })
      invalidateLearnerFacing(queryClient)
    },
  })
}

export function useLabEditor(slug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.lab(slug, itemId),
    queryFn: () => instructorService.lab(slug, itemId),
    enabled: Boolean(slug && itemId),
  })
}

export function useSaveLab(slug: string, itemId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Omit<Lab, 'id' | 'courseSlug' | 'itemId'>) =>
      instructorService.saveLab(slug, itemId, payload),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.lab(slug, itemId), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.builder(slug) })
      invalidateLearnerFacing(queryClient)
    },
  })
}

// --- Question bank ---------------------------------------------------------------

export function useQuestionBank(query: QuestionBankQuery) {
  return useQuery({
    queryKey: queryKeys.instructor.questionBank(query),
    queryFn: () => instructorService.questionBank(query),
  })
}

export function useAddToBank() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { courseSlug: string; question: Question; tags: string[] }) =>
      instructorService.addToBank(payload),
    onSuccess: () => invalidateWorkspace(queryClient),
  })
}

export function useDeleteBankEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (entryId: string) => instructorService.deleteBankEntry(entryId),
    onSuccess: () => invalidateWorkspace(queryClient),
  })
}

// --- Challenges ---------------------------------------------------------------

export function useAuthoredChallenges() {
  return useQuery({
    queryKey: queryKeys.instructor.challenges,
    queryFn: () => instructorService.challenges(),
  })
}

export function useSaveChallenge() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Challenge) => instructorService.saveChallenge(payload),
    onSuccess: () => {
      invalidateWorkspace(queryClient)
      invalidateLearnerFacing(queryClient)
    },
  })
}

// --- Review and grading ----------------------------------------------------------

export function useReviewQueue(query: ReviewQueueQuery) {
  return useQuery({
    queryKey: queryKeys.instructor.review(query),
    queryFn: () => instructorService.review(query),
  })
}

export function useSubmissionReview(submissionId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.submission(submissionId),
    queryFn: () => instructorService.submission(submissionId),
    enabled: Boolean(submissionId),
  })
}

export function useGradeSubmission(submissionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: GradePayload) => instructorService.grade(submissionId, payload),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.submission(submissionId), view)
      invalidateWorkspace(queryClient)
      // The student's dashboard, course page and analytics all move on a mark.
      invalidateLearnerFacing(queryClient)
    },
  })
}

export function useAttemptReview(attemptId: string) {
  return useQuery({
    queryKey: queryKeys.instructor.attempt(attemptId),
    queryFn: () => instructorService.attempt(attemptId),
    enabled: Boolean(attemptId),
  })
}

export function useMarkAttempt(attemptId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AttemptMarkPayload) => instructorService.markAttempt(attemptId, payload),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.instructor.attempt(attemptId), view)
      invalidateWorkspace(queryClient)
      invalidateLearnerFacing(queryClient)
    },
  })
}

// --- Students and announcements ----------------------------------------------------

export function useMonitoredStudents(courseSlug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.instructor.students(courseSlug),
    queryFn: () => instructorService.students(courseSlug),
  })
}

export function useCourseAnnouncements() {
  return useQuery({
    queryKey: queryKeys.instructor.announcements,
    queryFn: () => instructorService.announcements(),
  })
}

export function usePublishAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { slug: string; title: string; body: string }) =>
      instructorService.publishAnnouncement(args.slug, { title: args.title, body: args.body }),
    onSuccess: () => {
      invalidateWorkspace(queryClient)
      invalidateLearnerFacing(queryClient)
    },
  })
}
