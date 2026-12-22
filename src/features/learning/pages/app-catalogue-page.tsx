import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  Search,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { Pagination } from '@/components/shared/pagination'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast-context'
import { useCourseCategories, useCourses } from '@/features/catalogue/hooks/use-catalogue'
import { useEnrol, useMyCourses } from '@/features/learning/hooks/use-learning'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel, type Difficulty } from '@/types/common'
import type { Course } from '@/types/catalogue'
import type { EnrolledCourse } from '@/types/learning'

const PAGE_SIZE = 9

function CatalogueCard({
  course,
  enrolment,
  onEnrol,
  enrolling,
}: {
  course: Course
  enrolment: EnrolledCourse | undefined
  onEnrol: (slug: string) => void
  enrolling: boolean
}) {
  const complete = enrolment?.progress.complete ?? false

  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="primary">{course.category}</Badge>
          <Badge>{difficultyLabel[course.difficulty]}</Badge>
        </div>

        <h3 className="text-card text-ink">
          <Link to={`/app/catalogue/${course.slug}`} className="hover:underline">
            {course.title}
          </Link>
        </h3>

        <p className="text-small text-muted flex-1">{course.summary}</p>

        <dl className="text-subtle text-caption flex flex-wrap gap-x-4 gap-y-1">
          <div className="flex items-center gap-1.5">
            <User className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Instructor</dt>
            <dd>{course.instructorName}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Duration</dt>
            <dd>{course.hours} hours</dd>
          </div>
        </dl>

        {enrolment ? (
          <Progress
            value={enrolment.progress.overall}
            label={`${course.title} progress`}
            detail={`${enrolment.progress.itemsCompleted} of ${enrolment.progress.itemsTotal} items`}
            size="sm"
            tone={complete ? 'success' : 'primary'}
          />
        ) : course.prerequisiteSlugs.length > 0 ? (
          <p className="text-subtle text-caption flex items-start gap-1.5">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Requires {course.prerequisiteSlugs.join(', ').replace(/-/g, ' ')}
          </p>
        ) : null}
      </CardContent>

      <div className="border-line border-t px-5 py-3">
        {/* One primary action per card, and it says what will happen (FR-402). */}
        {complete ? (
          <Button asChild variant="secondary" size="sm" className="w-full">
            <Link to={`/app/courses/${course.slug}`}>
              <CheckCircle2 aria-hidden="true" />
              Review course
            </Link>
          </Button>
        ) : enrolment ? (
          <Button asChild size="sm" className="w-full">
            <Link
              to={
                enrolment.nextItem
                  ? `/learn/${course.slug}/${enrolment.nextItem.type}/${enrolment.nextItem.id}`
                  : `/app/courses/${course.slug}`
              }
            >
              <Play aria-hidden="true" />
              Continue
            </Link>
          </Button>
        ) : (
          <Button
            size="sm"
            className="w-full"
            loading={enrolling}
            loadingLabel="Enrolling"
            onClick={() => onEnrol(course.slug)}
          >
            Enrol
            <span className="sr-only"> in {course.title}</span>
          </Button>
        )}
      </div>
    </Card>
  )
}

export function AppCataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const toast = useToast()

  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? 'all'
  const difficulty = (searchParams.get('difficulty') ?? '') as Difficulty | ''
  const sort = (searchParams.get('sort') ?? 'title') as 'title' | 'newest' | 'shortest' | 'popular'
  const page = Number(searchParams.get('page') ?? '1')

  const [searchDraft, setSearchDraft] = useState(q)

  const courses = useCourses({
    ...(q ? { q } : {}),
    ...(category !== 'all' ? { category } : {}),
    ...(difficulty ? { difficulty } : {}),
    sort,
    page,
    pageSize: PAGE_SIZE,
  })
  const categories = useCourseCategories()
  const myCourses = useMyCourses()
  const enrol = useEnrol()

  const enrolmentBySlug = new Map(
    (myCourses.data ?? []).map((course) => [course.slug, course] as const),
  )

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next, { replace: true })
  }

  function handleEnrol(slug: string) {
    enrol.mutate(slug, {
      onSuccess: (result) => {
        const course = courses.data?.data.find((item) => item.slug === slug)
        toast.toast({
          title: `Enrolled in ${course?.title ?? 'the course'}`,
          description: result.firstItemId
            ? 'The first item is ready when you are.'
            : 'The instructor is still adding content.',
          tone: 'success',
          ...(result.firstItemId
            ? {
                action: {
                  label: 'Start now',
                  onClick: () => {
                    window.location.href = `/learn/${slug}/lesson/${result.firstItemId}`
                  },
                },
              }
            : {}),
        })
      },
      onError: (error) => {
        // BR-022: a blocked enrolment names the course that would unlock it.
        const detail =
          ApiError.is(error) && error.code === 'PREREQUISITE_NOT_MET'
            ? 'Finish the prerequisite course first.'
            : undefined
        toast.error(messageFor(error), detail)
      },
    })
  }

  const hasFilters = Boolean(q || (category && category !== 'all') || difficulty)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Course catalogue"
        description="Every published course. Enrolling adds it to My Courses and opens the first item."
      />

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
            placeholder="Try JavaScript, databases, or an instructor"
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

        <Button type="submit">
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
              <Skeleton className="h-64" />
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
                <CatalogueCard
                  course={course}
                  enrolment={enrolmentBySlug.get(course.slug)}
                  onEnrol={handleEnrol}
                  enrolling={enrol.isPending && enrol.variables === course.slug}
                />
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
  )
}
