import { useState } from 'react'
import { Flag } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import { useReportContentIssue } from '@/features/learning/hooks/use-learning'
import { ApiError, messageFor } from '@/services/api/error'

/**
 * Reports a problem with a lesson to its instructor (FR-414). The report is recorded, not
 * merely acknowledged — a button that only shows a message is a button that does nothing.
 */
export function ReportIssueDialog({ courseSlug, itemId }: { courseSlug: string; itemId: string }) {
  const [open, setOpen] = useState(false)
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | undefined>(undefined)
  const report = useReportContentIssue(courseSlug)
  const toast = useToast()

  function submit() {
    setError(undefined)
    report.mutate(
      { itemId, description },
      {
        onSuccess: () => {
          setOpen(false)
          setDescription('')
          toast.success('Reported', 'The instructor can see what you flagged and will correct it.')
        },
        onError: (mutationError) => {
          setError(
            ApiError.is(mutationError) && mutationError.fieldErrors?.['description']
              ? mutationError.fieldErrors['description']
              : messageFor(mutationError),
          )
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="justify-start">
          <Flag aria-hidden="true" />
          Report a problem
        </Button>
      </DialogTrigger>

      <DialogContent
        title="Report a problem with this page"
        description="Typos, code that does not run, a broken link, anything that looks wrong."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button onClick={submit} loading={report.isPending} loadingLabel="Sending">
              Send report
            </Button>
          </>
        }
      >
        <Field label="What is wrong?" required {...(error ? { error } : {})}>
          {(props) => (
            <Textarea
              {...props}
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="The second code sample is missing a closing bracket."
            />
          )}
        </Field>
      </DialogContent>
    </Dialog>
  )
}
