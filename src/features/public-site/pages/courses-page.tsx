import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, BookOpen, Clock, Search, SlidersHorizontal, User, X } from 'lucide-react'

import { ErrorState, EmptyState } from '@/components/feedback/states'
import { Pagination } from '@/components/shared/pagination'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { CourseCard } from '@/features/catalogue/components/course-card'
import {
  useCourse,
  useCourseCategories,
  useCourses,
} from '@/features/catalogue/hooks/use-catalogue'
import { PublicPage } from '@/features/public-site/components/page-shell'
import { useAuth } from '@/features/auth/auth-context'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel, type Difficulty } from '@/types/common'

const PAGE_SIZE = 9

export function CourseCataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Filters live in the URL so a filtered view can be shared and survives a refresh.
  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? 'all'
  const difficulty = (searchParams.get('difficulty') ?? '') as Difficulty | ''
  const sort = (searchParams.get('sort') ?? 'title') as 'title' | 'newest' | 'shortest' | 'popular'
  const page = Number(searchParams.get('page') ?? '1')

  const [searchDraft, setSearchDraft] = useState(q)

  const query = {
    ...(q ? { q } : {}),
    ...(category !== 'all' ? { category } : {}),
    ...(difficulty ? { difficulty } : {}),
    sort,
    page,
    pageSize: PAGE_SIZE,
  }

  const courses = useCourses(query)
  const categories = useCourseCategories()

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    // Any filter change returns to the first page, or the result set makes no sense.
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next, { replace: true })
  }

  const hasFilters = Boolean(q || (category && category !== 'all') || difficulty)

  return (
    <PublicPage
      title="Course catalogue"
      lead="Every published course. Members enrol from here; everyone else can read what a course covers before applying."
    >
      <div className="flex flex-col gap-6">
        <form
          role="search"
          className="border-line bg-surface flex flex-col gap-3 rounded-lg border p-4 lg:flex-row lg:items-end"
          onSubmit={(event) => {
            event.preventDefault()
            update({ q: searchDraft })
          }}
        >
          <div className="flex-1">
            <Input
              label="Search courses"
              type="search"
              placeholder="Try JavaScript, databases, or an instructor's name"
              leadingIcon={<Search />}
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:w-auto lg:grid-cols-3">
            <Field label="Category">
              {(props) => (
                <Select
                  {...props}
                  value={category}
                  onChange={(event) => update({ category: event.target.value })}
                >
                  <option value="all">All categories</option>
                  {(categories.data ?? []).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <Field label="Difficulty">
              {(props) => (
                <Select
                  {...props}
                  value={difficulty}
                  onChange={(event) => update({ difficulty: event.target.value })}
                >
                  <option value="">Any level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              )}
            </Field>

            <Field label="Sort by">
              {(props) => (
                <Select
                  {...props}
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value })}
                >
                  <option value="title">Title (A–Z)</option>
                  <option value="newest">Recently updated</option>
                  <option value="shortest">Shortest first</option>
                  <option value="popular">Most enrolled</option>
                </Select>
              )}
            </Field>
          </div>

          <Button type="submit" className="lg:mb-0">
            <SlidersHorizontal aria-hidden="true" />
            Apply
          </Button>
        </form>

        {hasFilters ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-small text-muted">Filtered by:</span>
            {q ? <Badge tone="primary">Search: {q}</Badge> : null}
            {category !== 'all' ? <Badge tone="primary">{category}</Badge> : null}
            {difficulty ? <Badge tone="primary">{difficultyLabel[difficulty]}</Badge> : null}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchDraft('')
                setSearchParams(new URLSearchParams(), { replace: true })
              }}
            >
              <X aria-hidden="true" />
              Clear all
            </Button>
          </div>
        ) : null}

        {courses.isPending ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <Skeleton className="h-60" />
              </li>
            ))}
          </ul>
        ) : courses.isError ? (
          <ErrorState
            title="We could not load the catalogue"
            description={messageFor(courses.error)}
            onRetry={() => {
              void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
            }}
          />
        ) : courses.data.data.length === 0 ? (
          <EmptyState
            icon={<BookOpen aria-hidden="true" />}
            title="No courses match those filters"
            description="Try a broader search, or clear the filters to see everything in the catalogue."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchDraft('')
                  setSearchParams(new URLSearchParams(), { replace: true })
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.data.data.map((course) => (
                <li key={course.id} className="flex">
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>

            <Pagination
              page={courses.data.meta.page}
              totalPages={courses.data.meta.totalPages}
              total={courses.data.meta.total}
              pageSize={courses.data.meta.pageSize}
              onPageChange={(next) => update({ page: String(next) })}
              label="courses"
            />
          </>
        )}
      </div>
    </PublicPage>
  )
}

const itemTypeLabel = {
  lesson: 'Lesson',
  quiz: 'Quiz',
  lab: 'Practical lab',
  assignment: 'Assignment',
} as const

export function CourseDetailPage() {
  const { slug = '' } = useParams()
  const course = useCourse(slug)
  const { isAuthenticated, isActiveMember } = useAuth()
  const queryClient = useQueryClient()

  if (course.isPending) {
    return (
      <PublicPage title="Loading course">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-24" />
          <Skeleton className="h-64" />
        </div>
      </PublicPage>
    )
  }

  if (course.isError) {
    return (
      <PublicPage title="Course">
        <ErrorState
          title="We could not load that course"
          description={messageFor(course.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.courses.detail(slug) })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/courses">
            <ArrowLeft aria-hidden="true" />
            Back to the catalogue
          </Link>
        </Button>
      </PublicPage>
    )
  }

  const data = course.data
  const totalMinutes = data.modules.reduce(
    (sum, module) => sum + module.items.reduce((inner, item) => inner + item.minutes, 0),
    0,
  )

  return (
    <PublicPage
      title={data.title}
      lead={data.summary}
      actions={
        <Button asChild>
          <Link
            to={
              isActiveMember
                ? '/app/catalogue'
                : isAuthenticated
                  ? '/membership/pending'
                  : '/register'
            }
          >
            {isActiveMember ? 'Enrol from my catalogue' : 'Join to enrol'}
          </Link>
        </Button>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="objectives-heading">
            <h2 id="objectives-heading" className="text-section text-ink mb-3">
              What you will be able to do
            </h2>
            <ul className="flex flex-col gap-2">
              {data.objectives.map((objective) => (
                <li key={objective} className="text-muted flex gap-2.5">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                    aria-hidden="true"
                  />
                  {objective}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="curriculum-heading">
            <h2 id="curriculum-heading" className="text-section text-ink mb-3">
              Curriculum
            </h2>

            {data.modules.length === 0 ? (
              <EmptyState
                icon={<BookOpen aria-hidden="true" />}
                title="The outline is still being written"
                description="The instructor is building this course. The modules appear here once it is published in full."
              />
            ) : (
              <ol className="flex flex-col gap-4">
                {data.modules.map((module) => (
                  <li key={module.id}>
                    <Card>
                      <CardContent className="flex flex-col gap-3">
                        <div>
                          <h3 className="text-card text-ink">
                            {module.position}. {module.title}
                          </h3>
                          <p className="text-small text-muted mt-0.5">{module.summary}</p>
                        </div>
                        <ul className="border-line flex flex-col divide-y divide-[var(--color-line)] border-t">
                          {module.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-3 py-2"
                            >
                              <span className="text-small text-muted min-w-0 flex-1 truncate">
                                {item.title}
                              </span>
                              <span className="flex shrink-0 items-center gap-2">
                                <Badge>{itemTypeLabel[item.type]}</Badge>
                                <span className="text-caption text-subtle w-14 text-right tabular-nums">
                                  {item.minutes} min
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <h2 className="text-card text-ink">At a glance</h2>
              <dl className="text-small flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle flex items-center gap-1.5">
                    <User className="size-3.5" aria-hidden="true" />
                    Instructor
                  </dt>
                  <dd className="text-ink text-right">{data.instructorName}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle flex items-center gap-1.5">
                    <Clock className="size-3.5" aria-hidden="true" />
                    Estimated time
                  </dt>
                  <dd className="text-ink text-right">{data.hours} hours</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle">Difficulty</dt>
                  <dd className="text-ink text-right">{difficultyLabel[data.difficulty]}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle">Items</dt>
                  <dd className="text-ink text-right">
                    {data.itemCount > 0
                      ? `${data.itemCount} across ${data.modules.length} modules`
                      : 'Being prepared'}
                  </dd>
                </div>
                {totalMinutes > 0 ? (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-subtle">Content time</dt>
                    <dd className="text-ink text-right">
                      {Math.round(totalMinutes / 60)} hours of material
                    </dd>
                  </div>
                ) : null}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Before you start</h2>
              {data.prerequisiteSlugs.length === 0 ? (
                <p className="text-small text-muted">
                  No prerequisites. This course is a starting point.
                </p>
              ) : (
                <>
                  <p className="text-small text-muted">
                    You must complete these first — enrolment is blocked until you do (BR-021).
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {data.prerequisiteSlugs.map((prerequisite) => (
                      <li key={prerequisite}>
                        <Link
                          to={`/courses/${prerequisite}`}
                          className="text-small text-primary hover:underline"
                        >
                          {prerequisite.replace(/-/g, ' ')}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>

          <Button asChild variant="secondary">
            <Link to="/courses">
              <ArrowLeft aria-hidden="true" />
              Back to the catalogue
            </Link>
          </Button>
        </aside>
      </div>
    </PublicPage>
  )
}
