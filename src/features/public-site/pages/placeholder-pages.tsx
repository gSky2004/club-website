import { Link } from 'react-router'
import { Compass, Construction } from 'lucide-react'

import { EmptyState } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'

/**
 * Honest placeholder for a route the information architecture defines but the current
 * phase has not built. Shown instead of a dead link or a button that does nothing.
 */
export function NotBuiltYetPage({
  title,
  phase,
  backTo,
  backLabel,
}: {
  title: string
  phase: string
  backTo: string
  backLabel: string
}) {
  return (
    <div className="py-10">
      <EmptyState
        icon={<Construction aria-hidden="true" />}
        title={title}
        description={`This screen is specified in the information architecture and is built in ${phase}. The route exists so navigation can be reviewed now.`}
        action={
          <Button asChild variant="secondary">
            <Link to={backTo}>{backLabel}</Link>
          </Button>
        }
      />
    </div>
  )
}

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-[var(--width-form)] flex-col items-center gap-6 px-4 py-24 text-center">
      <p className="text-small text-subtle font-mono">404</p>
      <h1 className="text-title text-ink">We cannot find that page</h1>
      <p className="text-muted">
        The link may be out of date, or the page may have moved. The course catalogue is a good
        place to pick up from.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/">
            <Compass aria-hidden="true" />
            Back to home
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/courses">Browse courses</Link>
        </Button>
      </div>
    </div>
  )
}
