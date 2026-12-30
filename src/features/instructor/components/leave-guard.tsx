import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'

/**
 * The way out of an editor, with a confirmation when there is unsaved work (FR-1016).
 *
 * A link would leave silently. This asks first, and says plainly what will be lost, rather
 * than saving quietly on the way out — an edit the author did not ask to keep is worse than
 * one they are told they are discarding.
 */
export function LeaveGuard({ to, label, dirty }: { to: string; label: string; dirty: boolean }) {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)

  return (
    <>
      <button
        type="button"
        className="text-caption text-subtle hover:text-ink inline-flex w-fit cursor-pointer items-center gap-1"
        onClick={() => {
          if (dirty) {
            setAsking(true)
            return
          }
          void navigate(to)
        }}
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        {label}
      </button>

      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent
          title="Leave without saving?"
          description="This editor has changes that have not been saved. Leaving now discards them."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary">Keep editing</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={() => {
                  setAsking(false)
                  void navigate(to)
                }}
              >
                Discard and leave
              </Button>
            </>
          }
        />
      </Dialog>
    </>
  )
}
