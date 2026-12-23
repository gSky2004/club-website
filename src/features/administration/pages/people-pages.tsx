import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Pagination } from '@/components/shared/pagination'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/components/ui/toast-context'
import {
  useApproveBulk,
  useApproveMembership,
  useMember,
  useMembers,
  useMembershipRequests,
  useReactivateMember,
  useRejectMembership,
  useSetRoles,
  useSuspendMember,
} from '@/features/administration/hooks/use-administration'
import { formatDate, formatDateTime, formatRelative } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { roleLabel, type MembershipStatus, type Role } from '@/types/user'

const statusTone: Record<
  MembershipStatus,
  'neutral' | 'primary' | 'success' | 'warning' | 'danger'
> = {
  pending: 'warning',
  active: 'success',
  rejected: 'danger',
  suspended: 'danger',
}

const statusLabel: Record<MembershipStatus, string> = {
  pending: 'Pending',
  active: 'Active',
  rejected: 'Rejected',
  suspended: 'Suspended',
}

// --- Membership queue -----------------------------------------------------------

export function MembershipQueuePage() {
  const requests = useMembershipRequests()
  const approve = useApproveMembership()
  const reject = useRejectMembership()
  const bulk = useApproveBulk()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [selected, setSelected] = useState<string[]>([])
  const [rejecting, setRejecting] = useState<{ userId: string; fullName: string } | null>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string>()

  if (requests.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (requests.isError) {
    return (
      <ErrorState
        title="We could not load the membership queue"
        description={messageFor(requests.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.requests })
        }}
      />
    )
  }

  const rows = requests.data
  const allSelected = rows.length > 0 && selected.length === rows.length

  if (rows.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Membership requests" />
        <EmptyState
          icon={<ShieldCheck aria-hidden="true" />}
          title="Nobody is waiting"
          description="New registrations arrive here. Approving one opens the learning content immediately."
          action={
            <Button asChild variant="secondary">
              <Link to="/admin/members">See all members</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Membership requests"
        description={`${rows.length} waiting · longest ${rows[0]?.waitingDays ?? 0} days`}
      />

      <Card className="overflow-hidden">
        {selected.length > 0 ? (
          <div
            role="region"
            aria-label="Bulk actions"
            className="border-line bg-primary-subtle flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
          >
            <p className="text-small text-primary font-medium">{selected.length} selected</p>
            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <UserCheck aria-hidden="true" />
                    Approve selected
                  </Button>
                </DialogTrigger>
                <DialogContent
                  title={`Approve ${selected.length} membership requests?`}
                  description="Each applicant gains access to learning content immediately and is notified. It can be reversed by suspending the account."
                  footer={
                    <>
                      <DialogClose asChild>
                        <Button variant="secondary">Cancel</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button
                          loading={bulk.isPending}
                          onClick={() =>
                            bulk.mutate(selected, {
                              onSuccess: (result) => {
                                setSelected([])
                                toast.success(
                                  `${result.approved.length} approved`,
                                  result.failed.length > 0
                                    ? `${result.failed.length} could not be approved.`
                                    : 'Everyone selected has been notified.',
                                )
                              },
                              onError: (error) =>
                                toast.error('That did not work', messageFor(error)),
                            })
                          }
                        >
                          <Check aria-hidden="true" />
                          Approve {selected.length}
                        </Button>
                      </DialogClose>
                    </>
                  }
                />
              </Dialog>
              <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
                <X aria-hidden="true" />
                Clear
              </Button>
            </div>
          </div>
        ) : null}

        <div className="hidden md:block">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader className="w-10">
                  <label className="flex items-center justify-center">
                    <span className="sr-only">Select all requests</span>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() => setSelected(allSelected ? [] : rows.map((row) => row.userId))}
                      className="border-control size-4 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                    />
                  </label>
                </TableHeader>
                <TableHeader>Applicant</TableHeader>
                <TableHeader>Registration no.</TableHeader>
                <TableHeader>Programme</TableHeader>
                <TableHeader>Interests</TableHeader>
                <TableHeader>Waiting</TableHeader>
                <TableHeader>
                  <span className="sr-only">Decision</span>
                </TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((request) => (
                <TableRow key={request.userId}>
                  <TableCell>
                    <label className="flex items-center justify-center">
                      <span className="sr-only">Select {request.fullName}</span>
                      <input
                        type="checkbox"
                        checked={selected.includes(request.userId)}
                        onChange={() =>
                          setSelected((current) =>
                            current.includes(request.userId)
                              ? current.filter((id) => id !== request.userId)
                              : [...current, request.userId],
                          )
                        }
                        className="border-control size-4 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                      />
                    </label>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <Avatar name={request.fullName} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{request.fullName}</span>
                        <span className="text-caption text-subtle block truncate">
                          {request.email}
                        </span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="text-caption text-muted font-mono">
                    {request.registrationNumber}
                  </TableCell>
                  <TableCell className="text-muted">
                    {request.programme}
                    <span className="text-caption text-subtle block">
                      Year {request.yearOfStudy}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted">{request.interests.join(', ')}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge tone={request.waitingDays >= 7 ? 'danger' : 'neutral'}>
                      {request.waitingDays === 0 ? 'Today' : `${request.waitingDays} days`}
                    </Badge>
                    {request.previouslyRejected ? (
                      <Badge tone="warning" className="ml-1">
                        Reapplying
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <span className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={approve.isPending}
                        onClick={() =>
                          approve.mutate(request.userId, {
                            onSuccess: () =>
                              toast.success(
                                'Membership approved',
                                `${request.fullName} has been notified.`,
                              ),
                            onError: (error) => toast.error('That did not work', messageFor(error)),
                          })
                        }
                      >
                        <UserCheck aria-hidden="true" />
                        Approve
                        <span className="sr-only"> {request.fullName}</span>
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Reject ${request.fullName}`}
                        onClick={() => {
                          setRejecting({ userId: request.userId, fullName: request.fullName })
                          setReason('')
                          setReasonError(undefined)
                        }}
                      >
                        <UserX aria-hidden="true" />
                      </Button>
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ul className="divide-y divide-[var(--color-line)] md:hidden">
          {rows.map((request) => (
            <li key={request.userId} className="flex flex-col gap-2 p-4">
              <div className="flex items-start gap-2.5">
                <Avatar name={request.fullName} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-small text-ink truncate font-medium">{request.fullName}</p>
                  <p className="text-caption text-subtle font-mono">{request.registrationNumber}</p>
                </div>
                <Badge tone={request.waitingDays >= 7 ? 'danger' : 'neutral'}>
                  {request.waitingDays === 0 ? 'Today' : `${request.waitingDays}d`}
                </Badge>
              </div>
              <p className="text-caption text-muted">
                {request.programme}, year {request.yearOfStudy} · {request.interests.join(', ')}
              </p>
              <div className="mt-1 flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    approve.mutate(request.userId, {
                      onSuccess: () => toast.success('Membership approved'),
                      onError: (error) => toast.error('That did not work', messageFor(error)),
                    })
                  }
                >
                  <UserCheck aria-hidden="true" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setRejecting({ userId: request.userId, fullName: request.fullName })
                    setReason('')
                  }}
                >
                  <UserX aria-hidden="true" />
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Dialog
        open={rejecting !== null}
        onOpenChange={(open) => {
          if (!open) setRejecting(null)
        }}
      >
        <DialogContent
          title={rejecting ? `Reject ${rejecting.fullName}?` : 'Reject application'}
          description="The reason is shown to the applicant, so write it for them to read."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
              <Button
                variant="danger"
                loading={reject.isPending}
                onClick={() => {
                  if (!rejecting) return
                  setReasonError(undefined)
                  reject.mutate(
                    { userId: rejecting.userId, reason },
                    {
                      onSuccess: () => {
                        setRejecting(null)
                        toast.success('Application rejected', 'The applicant has been told why.')
                      },
                      onError: (error) => {
                        setReasonError(
                          ApiError.is(error)
                            ? (error.fieldErrors?.['reason'] ?? error.message)
                            : messageFor(error),
                        )
                      },
                    },
                  )
                }}
              >
                Reject application
              </Button>
            </>
          }
        >
          <Field
            label="Reason"
            required
            {...(reasonError ? { error: reasonError } : {})}
            hint="For example: the registration number does not match any current student."
          >
            {(props) => (
              <Textarea
                {...props}
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            )}
          </Field>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// --- Members ----------------------------------------------------------------------

export function MembersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<MembershipStatus | ''>('')
  const [role, setRole] = useState<Role | ''>('')
  const [programme, setProgramme] = useState('')
  const [page, setPage] = useState(1)

  const query = {
    ...(search ? { q: search } : {}),
    ...(status ? { status } : {}),
    ...(role ? { role } : {}),
    ...(programme ? { programme } : {}),
    page,
  }
  const members = useMembers(query)
  const queryClient = useQueryClient()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Members" description="Everyone with an account, whatever their state." />

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search name, email or registration number"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
          <Field label="Status">
            {(props) => (
              <Select
                {...props}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as MembershipStatus | '')
                  setPage(1)
                }}
              >
                <option value="">Any status</option>
                {(Object.keys(statusLabel) as MembershipStatus[]).map((value) => (
                  <option key={value} value={value}>
                    {statusLabel[value]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Role">
            {(props) => (
              <Select
                {...props}
                value={role}
                onChange={(event) => {
                  setRole(event.target.value as Role | '')
                  setPage(1)
                }}
              >
                <option value="">Any role</option>
                {(['student', 'instructor', 'admin', 'superadmin'] as Role[]).map((value) => (
                  <option key={value} value={value}>
                    {roleLabel[value]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Programme">
            {(props) => (
              <Select
                {...props}
                value={programme}
                onChange={(event) => {
                  setProgramme(event.target.value)
                  setPage(1)
                }}
              >
                <option value="">Any programme</option>
                {(members.data?.programmes ?? []).map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {members.isPending ? (
        <Skeleton className="h-64" />
      ) : members.isError ? (
        <ErrorState
          title="We could not load the member list"
          description={messageFor(members.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.administration.all })
          }}
        />
      ) : members.data.rows.length === 0 ? (
        <EmptyState
          icon={<Users aria-hidden="true" />}
          title="No members match"
          description="Clear the filters to see everyone."
        />
      ) : (
        <>
          <p className="text-small text-muted">
            {members.data.total} {members.data.total === 1 ? 'member' : 'members'}
          </p>

          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Member</TableHeader>
                  <TableHeader>Programme</TableHeader>
                  <TableHeader>Roles</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Courses</TableHeader>
                  <TableHeader>Last active</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.data.rows.map((row) => (
                  <TableRow key={row.userId}>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <Avatar name={row.fullName} size="sm" />
                        <span className="min-w-0">
                          <Link
                            to={`/admin/members/${row.userId}`}
                            className="hover:text-primary block truncate font-medium"
                          >
                            {row.fullName}
                          </Link>
                          <span className="text-caption text-subtle block truncate">
                            {row.email}
                          </span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="text-muted">
                      {row.programme}
                      <span className="text-caption text-subtle block">Year {row.yearOfStudy}</span>
                    </TableCell>
                    <TableCell className="text-muted">
                      {row.roles.map((value) => roleLabel[value]).join(', ')}
                    </TableCell>
                    <TableCell>
                      <Badge tone={statusTone[row.membershipStatus]}>
                        {statusLabel[row.membershipStatus]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted tabular-nums">{row.enrolments}</TableCell>
                    <TableCell className="text-muted whitespace-nowrap">
                      {row.lastActiveAt ? formatRelative(row.lastActiveAt) : 'Never'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <ul className="flex flex-col gap-3 md:hidden">
            {members.data.rows.map((row) => (
              <li key={row.userId}>
                <Card>
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex items-start gap-2.5">
                      <Avatar name={row.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/admin/members/${row.userId}`}
                          className="text-small text-ink block truncate font-medium"
                        >
                          {row.fullName}
                        </Link>
                        <p className="text-caption text-subtle truncate">{row.email}</p>
                      </div>
                      <Badge tone={statusTone[row.membershipStatus]}>
                        {statusLabel[row.membershipStatus]}
                      </Badge>
                    </div>
                    <p className="text-caption text-muted">
                      {row.programme}, year {row.yearOfStudy} ·{' '}
                      {row.roles.map((value) => roleLabel[value]).join(', ')}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>

          <Pagination
            page={members.data.page}
            pageSize={members.data.pageSize}
            total={members.data.total}
            totalPages={Math.max(1, Math.ceil(members.data.total / members.data.pageSize))}
            onPageChange={setPage}
            label="members"
          />
        </>
      )}
    </div>
  )
}

// --- Member detail --------------------------------------------------------------------

export function MemberDetailPage() {
  const { userId = '' } = useParams()
  const detail = useMember(userId)
  const suspend = useSuspendMember()
  const reactivate = useReactivateMember()
  const setRoles = useSetRoles()
  const approve = useApproveMembership()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [reason, setReason] = useState('')
  const [roles, setRolesDraft] = useState<Role[] | null>(null)

  if (detail.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48" />
      </div>
    )
  }

  if (detail.isError) {
    return (
      <ErrorState
        title="We could not open this member"
        description={messageFor(detail.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.member(userId) })
        }}
      />
    )
  }

  const { member, enrolments, submissions, activity, assignableRoles, averageScore } = detail.data
  const current = roles ?? member.roles

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          to="/admin/members"
          className="text-caption text-subtle hover:text-ink inline-flex w-fit items-center gap-1"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Members
        </Link>
        <PageHeader
          title={member.fullName}
          description={`${member.programme}, year ${member.yearOfStudy} · joined ${formatDate(member.joinedAt)}`}
          actions={
            <Badge tone={statusTone[member.membershipStatus]}>
              {statusLabel[member.membershipStatus]}
            </Badge>
          }
        />
      </div>

      {detail.data.statusReason ? (
        <Alert
          tone={member.membershipStatus === 'suspended' ? 'warning' : 'info'}
          title="Recorded reason"
        >
          {detail.data.statusReason}
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="profile-heading">
            <SectionHeader id="profile-heading" title="Account" />
            <Card>
              <CardContent>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Email', member.email],
                    ['Registration number', member.registrationNumber],
                    ['Phone', member.phone],
                    ['Institution', member.institution],
                    ['Skill level', member.skillLevel],
                    ['Interests', member.interests.join(', ') || '—'],
                    ['GitHub', member.githubUsername ? `@${member.githubUsername}` : '—'],
                    ['Average score', averageScore === null ? '—' : `${averageScore}%`],
                  ].map(([term, value]) => (
                    <div key={term}>
                      <dt className="text-caption text-subtle">{term}</dt>
                      <dd className="text-small text-ink break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="enrolments-heading">
            <SectionHeader
              id="enrolments-heading"
              title="Courses"
              description="Progress is computed from their completion records."
            />
            {enrolments.length === 0 ? (
              <EmptyState title="No enrolments" description="This member has not enrolled yet." />
            ) : (
              <Card>
                <ul className="divide-y divide-[var(--color-line)]">
                  {enrolments.map((enrolment) => (
                    <li key={enrolment.courseSlug} className="flex flex-col gap-2 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-small text-ink font-medium">{enrolment.courseTitle}</p>
                        <span className="text-caption text-subtle">
                          enrolled {formatDate(enrolment.enrolledAt)}
                        </span>
                      </div>
                      <Progress
                        value={enrolment.progressPercent}
                        label={`${member.fullName} progress in ${enrolment.courseTitle}`}
                        size="sm"
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>

          <section aria-labelledby="submissions-heading">
            <SectionHeader id="submissions-heading" title="Submissions" />
            {submissions.length === 0 ? (
              <EmptyState title="Nothing submitted" description="No work has been handed in." />
            ) : (
              <Card>
                <ul className="divide-y divide-[var(--color-line)]">
                  {submissions.slice(0, 8).map((submission) => (
                    <li key={submission.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="text-small text-ink block truncate">
                          {submission.title}
                        </span>
                        <span className="text-caption text-subtle block truncate">
                          {submission.courseTitle} · {formatDate(submission.submittedAt)}
                        </span>
                      </span>
                      <Badge>{submission.status.replace(/_/g, ' ')}</Badge>
                      {submission.score !== undefined ? (
                        <span className="text-small text-ink tabular-nums">{submission.score}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="actions-heading">
            <SectionHeader
              id="actions-heading"
              title="Membership"
              description="Every change here is logged and the member is notified."
            />
            <Card>
              <CardContent className="flex flex-col gap-3">
                {member.membershipStatus === 'pending' ? (
                  <Button
                    loading={approve.isPending}
                    onClick={() =>
                      approve.mutate(member.id, {
                        onSuccess: () => toast.success('Membership approved'),
                        onError: (error) => toast.error('That did not work', messageFor(error)),
                      })
                    }
                  >
                    <UserCheck aria-hidden="true" />
                    Approve membership
                  </Button>
                ) : null}

                {member.membershipStatus === 'suspended' ? (
                  <Button
                    loading={reactivate.isPending}
                    onClick={() =>
                      reactivate.mutate(member.id, {
                        onSuccess: () => toast.success('Account reactivated', 'Nothing was lost.'),
                        onError: (error) => toast.error('That did not work', messageFor(error)),
                      })
                    }
                  >
                    <Check aria-hidden="true" />
                    Reactivate account
                  </Button>
                ) : null}

                {member.membershipStatus === 'active' ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary">
                        <UserX aria-hidden="true" />
                        Suspend account
                      </Button>
                    </DialogTrigger>
                    <DialogContent
                      title={`Suspend ${member.fullName}?`}
                      description="Access to learning content stops. Progress, submissions and grades are preserved, and reactivation restores everything."
                      footer={
                        <>
                          <DialogClose asChild>
                            <Button variant="secondary">Cancel</Button>
                          </DialogClose>
                          <Button
                            variant="danger"
                            loading={suspend.isPending}
                            onClick={() =>
                              suspend.mutate(
                                { userId: member.id, reason },
                                {
                                  onSuccess: () => toast.success('Account suspended'),
                                  onError: (error) =>
                                    toast.error('That did not work', messageFor(error)),
                                },
                              )
                            }
                          >
                            Suspend account
                          </Button>
                        </>
                      }
                    >
                      <Field label="Reason" required hint="The member is told what it says.">
                        {(props) => (
                          <Textarea
                            {...props}
                            rows={3}
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                          />
                        )}
                      </Field>
                    </DialogContent>
                  </Dialog>
                ) : null}
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="roles-heading">
            <SectionHeader
              id="roles-heading"
              title="Roles"
              description="A member's permissions are the union of their roles."
            />
            <Card>
              <CardContent className="flex flex-col gap-3">
                {(['student', 'instructor', 'admin', 'superadmin'] as Role[]).map((value) => {
                  const locked = !assignableRoles.includes(value)
                  return (
                    <Checkbox
                      key={value}
                      label={roleLabel[value]}
                      {...(locked
                        ? {
                            description:
                              value === 'superadmin'
                                ? 'Granted outside this screen'
                                : 'Only a super administrator may change this',
                          }
                        : {})}
                      checked={current.includes(value)}
                      disabled={locked}
                      onChange={(event) =>
                        setRolesDraft(
                          event.target.checked
                            ? [...current, value]
                            : current.filter((entry) => entry !== value),
                        )
                      }
                    />
                  )
                })}

                <Button
                  disabled={roles === null}
                  loading={setRoles.isPending}
                  onClick={() =>
                    setRoles.mutate(
                      { userId: member.id, roles: current },
                      {
                        onSuccess: () => {
                          setRolesDraft(null)
                          toast.success('Roles updated', `${member.fullName} has been notified.`)
                        },
                        onError: (error) => toast.error('That did not work', messageFor(error)),
                      },
                    )
                  }
                >
                  Save roles
                </Button>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="member-activity-heading">
            <SectionHeader id="member-activity-heading" title="Activity on this account" />
            {activity.length === 0 ? (
              <EmptyState
                title="Nothing recorded"
                description="Administrative actions on this account will appear here."
              />
            ) : (
              <Card>
                <ul className="divide-y divide-[var(--color-line)]">
                  {activity.map((entry) => (
                    <li key={entry.id} className="flex flex-col gap-0.5 px-4 py-3">
                      <p className="text-small text-muted">{entry.summary}</p>
                      <p className="text-caption text-subtle">{formatDateTime(entry.at)}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>

          {member.membershipStatus === 'rejected' ? (
            <Alert tone="info" title="Reapplication">
              A rejected applicant keeps this account. Approving it here lets them back in without
              registering again.
            </Alert>
          ) : null}

          {member.roles.includes('superadmin') ? (
            <Alert tone="warning" title="Super administrator">
              <span className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                The club must keep at least one active super administrator, so the last one cannot
                be suspended or demoted.
              </span>
            </Alert>
          ) : null}
        </div>
      </div>
    </div>
  )
}
