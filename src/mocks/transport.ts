/**
 * Routes a request to a mock handler, matching on method and path exactly as the future
 * Express API will (ADR-009). Swapping to the real backend changes configuration, not
 * calling code: see src/services/api/client.ts.
 */

import * as auth from '@/mocks/handlers/auth'
import * as catalogue from '@/mocks/handlers/catalogue'
import * as assessment from '@/mocks/handlers/assessment'
import * as learning from '@/mocks/handlers/learning'
import { simulateLatency, shouldFail } from '@/mocks/latency'
import { ApiError } from '@/services/api/error'
import type { HttpMethod, RequestOptions } from '@/services/api/types'

type Handler = (context: {
  params: Record<string, string>
  query: Record<string, string>
  body: unknown
}) => unknown

interface Route {
  method: HttpMethod
  pattern: RegExp
  keys: string[]
  handler: Handler
}

function route(method: HttpMethod, path: string, handler: Handler): Route {
  const keys: string[] = []
  const pattern = new RegExp(
    `^${path.replace(/:([A-Za-z]+)/g, (_match, key: string) => {
      keys.push(key)
      return '([^/]+)'
    })}$`,
  )
  return { method, pattern, keys, handler }
}

const routes: Route[] = [
  // Authentication and membership
  route('GET', '/auth/session', () => auth.getSession()),
  route('POST', '/auth/login', ({ body }) =>
    auth.login(body as { email: string; password: string }),
  ),
  route('POST', '/auth/logout', () => {
    auth.logout()
    return null
  }),
  route('POST', '/auth/register', ({ body }) => auth.register(body as auth.RegistrationPayload)),
  route('POST', '/auth/verify-email', ({ body }) =>
    auth.verifyEmail((body as { token: string }).token),
  ),
  route('POST', '/auth/forgot-password', () => auth.requestPasswordReset()),
  route('POST', '/auth/reset-password', ({ body }) =>
    auth.resetPassword(body as { password: string }),
  ),
  route('POST', '/me/onboarding', ({ body }) =>
    auth.saveOnboardingStep(body as auth.OnboardingPayload),
  ),

  // Development-only account switch (FR-108)
  route('POST', '/dev/session', ({ body }) =>
    auth.switchDemoUser((body as { userId: string }).userId),
  ),

  // Learning (Phase 3)
  route('GET', '/me/dashboard', () => learning.dashboard()),
  route('GET', '/me/courses', () => learning.myCourses()),
  route('POST', '/courses/:slug/enrolments', ({ params }) => learning.enrol(params['slug'] ?? '')),
  route('GET', '/me/courses/:slug', ({ params }) => learning.learnerCourse(params['slug'] ?? '')),
  route('GET', '/me/courses/:slug/items/:itemId', ({ params }) =>
    learning.lessonView(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('PUT', '/me/courses/:slug/items/:itemId/completion', ({ params, body }) =>
    learning.setCompletion(
      params['slug'] ?? '',
      params['itemId'] ?? '',
      (body as { complete: boolean }).complete,
    ),
  ),
  route('PUT', '/me/courses/:slug/items/:itemId/bookmark', ({ params }) =>
    learning.toggleBookmark(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('PUT', '/me/items/:itemId/note', ({ params, body }) =>
    learning.saveNote(params['itemId'] ?? '', (body as { body: string }).body),
  ),
  route('PUT', '/me/courses/:slug/resume', ({ params, body }) => {
    const payload = body as { itemId: string; scrollRatio?: number }
    return learning.saveResumePoint(params['slug'] ?? '', payload.itemId, payload.scrollRatio)
  }),
  route('POST', '/me/courses/:slug/items/:itemId/issues', ({ params, body }) =>
    learning.reportContentIssue(
      params['slug'] ?? '',
      params['itemId'] ?? '',
      (body as { description: string }).description,
    ),
  ),
  route('GET', '/me/progress', () => learning.progressAnalytics()),
  route('GET', '/me/paths/:slug', ({ params }) => learning.pathProgress(params['slug'] ?? '')),

  // Assessment (Phase 4)
  route('GET', '/me/courses/:slug/quizzes/:itemId', ({ params }) =>
    assessment.quizMeta(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('POST', '/me/courses/:slug/quizzes/:itemId/attempts', ({ params }) =>
    assessment.startAttempt(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('GET', '/me/attempts/:attemptId', ({ params }) =>
    assessment.activeAttempt(params['attemptId'] ?? ''),
  ),
  route('PATCH', '/me/attempts/:attemptId/answers', ({ params, body }) =>
    assessment.saveAnswer(
      params['attemptId'] ?? '',
      body as { questionId: string; value?: never; flagged?: boolean },
    ),
  ),
  route('POST', '/me/attempts/:attemptId/submit', ({ params }) =>
    assessment.submitAttempt(params['attemptId'] ?? ''),
  ),
  route('GET', '/me/attempts/:attemptId/result', ({ params }) =>
    assessment.attemptResult(params['attemptId'] ?? ''),
  ),

  route('GET', '/me/assignments', () => assessment.myAssignments()),
  route('GET', '/me/courses/:slug/assignments/:itemId', ({ params }) =>
    assessment.assignmentView(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('POST', '/me/assignments/:assignmentId/submissions', ({ params, body }) =>
    assessment.submitAssignment(params['assignmentId'] ?? '', body as never),
  ),

  route('GET', '/me/courses/:slug/labs/:itemId', ({ params }) =>
    assessment.labView(params['slug'] ?? '', params['itemId'] ?? ''),
  ),
  route('PUT', '/me/labs/:labId/checklist', ({ params, body }) => {
    const payload = body as { checklistItemId: string; checked: boolean }
    return assessment.setLabChecklistItem(
      params['labId'] ?? '',
      payload.checklistItemId,
      payload.checked,
    )
  }),
  route('POST', '/me/labs/:labId/hints', ({ params, body }) =>
    assessment.revealLabHint(params['labId'] ?? '', (body as { stepId: string }).stepId),
  ),
  route('POST', '/me/labs/:labId/submissions', ({ params, body }) =>
    assessment.submitLab(params['labId'] ?? '', body as never),
  ),

  route('GET', '/challenges', ({ query }) =>
    assessment.listChallenges({
      ...(query['q'] ? { q: query['q'] } : {}),
      ...(query['technology'] ? { technology: query['technology'] } : {}),
      ...(query['difficulty'] ? { difficulty: query['difficulty'] as never } : {}),
      ...(query['completion'] ? { completion: query['completion'] as never } : {}),
    }),
  ),
  route('GET', '/challenges/technologies', () => assessment.challengeTechnologies()),
  route('GET', '/challenges/featured', () => assessment.featuredChallenges()),
  route('GET', '/challenges/:slug', ({ params }) => assessment.getChallenge(params['slug'] ?? '')),
  route('POST', '/challenges/:challengeId/submissions', ({ params, body }) =>
    assessment.submitChallenge(params['challengeId'] ?? '', body as never),
  ),

  route('GET', '/me/notifications', () => assessment.listNotifications()),
  route('PATCH', '/me/notifications/:id', ({ params, body }) =>
    assessment.markNotificationRead(params['id'] ?? '', (body as { read: boolean }).read),
  ),
  route('POST', '/me/notifications/read-all', () => assessment.markAllNotificationsRead()),

  // Catalogue
  route('GET', '/courses', ({ query }) =>
    catalogue.listCourses({
      ...(query['q'] ? { q: query['q'] } : {}),
      ...(query['category'] ? { category: query['category'] } : {}),
      ...(query['difficulty']
        ? { difficulty: query['difficulty'] as 'beginner' | 'intermediate' | 'advanced' }
        : {}),
      ...(query['pathSlug'] ? { pathSlug: query['pathSlug'] } : {}),
      ...(query['sort']
        ? { sort: query['sort'] as 'title' | 'newest' | 'shortest' | 'popular' }
        : {}),
      ...(query['page'] ? { page: Number(query['page']) } : {}),
      ...(query['pageSize'] ? { pageSize: Number(query['pageSize']) } : {}),
    }),
  ),
  route('GET', '/courses/categories', () => catalogue.courseCategories()),
  route('GET', '/courses/:slug', ({ params }) => catalogue.getCourse(params['slug'] ?? '')),

  route('GET', '/paths', () => catalogue.listPaths()),
  route('GET', '/paths/:slug', ({ params }) => catalogue.getPath(params['slug'] ?? '')),

  route('GET', '/events', () => catalogue.listEvents()),
  route('GET', '/events/:slug', ({ params }) => catalogue.getEvent(params['slug'] ?? '')),
  route('POST', '/events/:id/registrations', ({ params }) =>
    catalogue.registerForEvent(params['id'] ?? ''),
  ),

  route('GET', '/projects', () => catalogue.listProjects()),
  route('GET', '/projects/:slug', ({ params }) => catalogue.getProject(params['slug'] ?? '')),

  route('GET', '/certificates/verify', ({ query }) =>
    catalogue.verifyCertificate(query['code'] ?? ''),
  ),
  route('POST', '/contact', ({ body }) =>
    catalogue.submitContactMessage(
      body as { name: string; email: string; subject: string; message: string },
    ),
  ),
]

export async function mockTransport<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  await simulateLatency()

  // Deliberate failures, so loading, error and retry states can be reviewed (J10).
  if (shouldFail()) {
    throw new ApiError({
      status: 503,
      code: 'NETWORK',
      message: 'We could not reach the server. Check your connection and try again.',
    })
  }

  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== '') query[key] = String(value)
  }

  for (const candidate of routes) {
    if (candidate.method !== method) continue
    const match = candidate.pattern.exec(path)
    if (!match) continue

    const params: Record<string, string> = {}
    candidate.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match[index + 1] ?? '')
    })

    return candidate.handler({ params, query, body: options.body }) as T
  }

  throw new ApiError({
    status: 404,
    code: 'NOT_FOUND',
    message: `No mock handler for ${method} ${path}.`,
  })
}
