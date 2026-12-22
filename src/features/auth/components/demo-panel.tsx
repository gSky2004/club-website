import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { FlaskConical, RotateCcw, Users, Wifi, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast-context'
import { useAuth } from '@/features/auth/auth-context'
import { demoAccounts } from '@/mocks/data/users'
import { resetDatabase } from '@/mocks/db'
import { getNetworkSettings, setNetworkSettings } from '@/mocks/latency'
import { authService } from '@/services/auth.service'
import { platform } from '@/config/platform'
import { cn } from '@/lib/cn'

/**
 * Development-only panel (FR-108, §11 of the brief).
 *
 * Switches between demonstration accounts, simulates slow or failing requests so loading,
 * error and retry states can be reviewed deliberately, and resets the demo data.
 * It renders only when VITE_ENABLE_DEMO_SESSION is on, and never in a production build.
 */
export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const [network, setNetwork] = useState(getNetworkSettings)
  const { user, setSession, signOut } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()

  if (!platform.enableDemoSession) return null

  async function switchTo(userId: string) {
    if (!userId) {
      await signOut()
      navigate('/')
      return
    }
    const session = await authService.switchDemoUser(userId)
    setSession(session)
    queryClient.clear()

    if (session.user.membershipStatus !== 'active') {
      navigate(`/membership/${session.user.membershipStatus}`)
    } else if (session.user.onboarding.nextStep) {
      navigate(`/onboarding/${session.user.onboarding.nextStep}`)
    } else if (session.user.roles.includes('admin') || session.user.roles.includes('superadmin')) {
      navigate('/admin')
    } else if (session.user.roles.includes('instructor')) {
      navigate('/teach')
    } else {
      navigate('/app')
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 print:hidden">
      {open ? (
        <div className="border-line bg-raised w-[min(20rem,calc(100vw-2rem))] rounded-lg border shadow-[var(--shadow-3)]">
          <div className="border-line flex items-center justify-between gap-2 border-b px-3 py-2">
            <p className="text-small text-ink flex items-center gap-2 font-medium">
              <FlaskConical className="text-accent size-4" aria-hidden="true" />
              Demo controls
            </p>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(false)}
              aria-label="Close demo controls"
            >
              <X aria-hidden="true" />
            </Button>
          </div>

          <div className="flex flex-col gap-4 p-3">
            <Field label="Signed in as" hint="Switching does not verify any credential.">
              {(props) => (
                <Select
                  {...props}
                  value={user?.id ?? ''}
                  onChange={(event) => void switchTo(event.target.value)}
                >
                  <option value="">Signed out</option>
                  {demoAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.label} — {account.description}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <Field
              label="Simulated network"
              hint="Forces loading, error and retry states on demand."
            >
              {(props) => (
                <Select
                  {...props}
                  value={
                    network.failureRate > 0
                      ? 'failing'
                      : network.maxDelayMs > 1200
                        ? 'slow'
                        : 'normal'
                  }
                  onChange={(event) => {
                    const preset =
                      event.target.value === 'failing'
                        ? { minDelayMs: 200, maxDelayMs: 600, failureRate: 1 }
                        : event.target.value === 'slow'
                          ? { minDelayMs: 1200, maxDelayMs: 2600, failureRate: 0 }
                          : { minDelayMs: 120, maxDelayMs: 420, failureRate: 0 }
                    setNetwork(setNetworkSettings(preset))
                  }}
                >
                  <option value="normal">Normal</option>
                  <option value="slow">Slow connection</option>
                  <option value="failing">Every request fails</option>
                </Select>
              )}
            </Field>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                resetDatabase()
                queryClient.clear()
                setSession(null)
                toast.success(
                  'Demo data reset',
                  'Every account and course is back to its seed state.',
                )
                navigate('/')
              }}
            >
              <RotateCcw aria-hidden="true" />
              Reset demo data
            </Button>

            <p className="text-caption text-subtle">
              Development only. This panel is absent from a production build.
            </p>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setOpen(true)}
          className={cn('shadow-[var(--shadow-2)]')}
        >
          <Users aria-hidden="true" />
          {user ? user.fullName.split(' ')[0] : 'Signed out'}
          {network.failureRate > 0 ? (
            <Badge tone="danger" icon={<Wifi aria-hidden="true" />}>
              Failing
            </Badge>
          ) : null}
        </Button>
      )}
    </div>
  )
}
