import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Bell, CheckCheck } from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/features/assessment/hooks/use-assessment'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { notificationIcon } from '@/features/notifications/notification-icons'
import { notificationKindLabel } from '@/types/notification'

export function NotificationsPage() {
  const notifications = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const queryClient = useQueryClient()

  if (notifications.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-56" />
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-20" />
        ))}
      </div>
    )
  }

  if (notifications.isError) {
    return (
      <ErrorState
        title="We could not load your notifications"
        description={messageFor(notifications.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
        }}
      />
    )
  }

  const { notifications: items, unread } = notifications.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Notifications"
        description={unread === 0 ? 'Everything is read.' : `${unread} unread`}
        actions={
          unread > 0 ? (
            <Button
              variant="secondary"
              loading={markAll.isPending}
              loadingLabel="Marking"
              onClick={() => markAll.mutate()}
            >
              <CheckCheck aria-hidden="true" />
              Mark all as read
            </Button>
          ) : undefined
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell aria-hidden="true" />}
          title="Nothing yet"
          description="You will hear from us when work is marked, a deadline approaches, or new material is published in a course you are taking."
        />
      ) : (
        <ul className="border-line bg-surface divide-y divide-[var(--color-line)] overflow-hidden rounded-lg border">
          {items.map((notification) => {
            const Icon = notificationIcon[notification.kind]

            return (
              <li key={notification.id}>
                <div
                  className={cn(
                    'flex items-start gap-3 p-4',
                    !notification.read && 'bg-primary-subtle/40',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-md',
                      notification.read ? 'bg-sunken text-muted' : 'bg-primary-subtle text-primary',
                    )}
                  >
                    <Icon className="size-[1.125rem]" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* BR-081: every notification links to the thing it is about. */}
                      <Link
                        to={notification.link}
                        onClick={() => {
                          if (!notification.read) {
                            markRead.mutate({ id: notification.id, read: true })
                          }
                        }}
                        className="text-small text-ink font-medium hover:underline"
                      >
                        {notification.title}
                      </Link>
                      <Badge>{notificationKindLabel[notification.kind]}</Badge>
                      {!notification.read ? <Badge tone="primary">New</Badge> : null}
                    </div>
                    <p className="text-small text-muted mt-0.5">{notification.body}</p>
                    <p className="text-subtle text-caption mt-1">
                      {formatRelative(notification.createdAt)}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      markRead.mutate({ id: notification.id, read: !notification.read })
                    }
                  >
                    {notification.read ? 'Mark unread' : 'Mark read'}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
