import { Link } from 'react-router'
import { Clock, User } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { difficultyLabel } from '@/types/common'
import type { Course } from '@/types/catalogue'

/**
 * A course card communicates title, category, instructor, difficulty, duration and one
 * clear action (FR-402, §8.5 of the brief).
 */
export function CourseCard({ course, to }: { course: Course; to?: string }) {
  const href = to ?? `/courses/${course.slug}`

  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="primary">{course.category}</Badge>
          <Badge>{difficultyLabel[course.difficulty]}</Badge>
        </div>

        <h3 className="text-card text-ink">
          <Link to={href} className="hover:underline">
            {course.title}
          </Link>
        </h3>

        <p className="text-small text-muted flex-1">{course.summary}</p>

        <dl className="text-caption text-subtle flex flex-wrap gap-x-4 gap-y-1">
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
      </CardContent>

      <div className="border-line border-t px-5 py-3">
        <Button asChild variant="secondary" size="sm" className="w-full">
          <Link to={href}>
            View course
            <span className="sr-only">: {course.title}</span>
          </Link>
        </Button>
      </div>
    </Card>
  )
}
