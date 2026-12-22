import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { CheckCircle2, MailCheck } from 'lucide-react'

import { AuthLayout } from '@/app/layouts/auth-layout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/auth-context'
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from '@/schemas/auth.schema'
import { messageFor } from '@/services/api/error'
import { authService } from '@/services/auth.service'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
  })

  async function onSubmit(values: ForgotPasswordInput) {
    setFormError(null)
    try {
      await authService.requestPasswordReset(values.email)
      setSent(true)
    } catch (error) {
      setFormError(messageFor(error))
    }
  }

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        description="If an account exists for that address, a reset link is on its way."
      >
        <Alert tone="success" title="Reset link sent">
          <p>
            We sent a link to <span className="text-ink font-medium">{getValues('email')}</span>. It
            expires in one hour. If nothing arrives, check your spam folder, then try again.
          </p>
        </Alert>
        <p className="text-small text-muted mt-4">
          We do not confirm whether an address is registered — that would let anyone test email
          addresses against our member list.
        </p>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/login">Back to sign in</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email address on your account and we will send you a link."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {formError ? (
          <Alert tone="danger" live title="We could not send the link">
            {formError}
          </Alert>
        ) : null}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          required
          {...register('email')}
          {...(errors.email?.message ? { error: errors.email.message } : {})}
        />

        <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Sending">
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const token = searchParams.get('token')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onBlur',
  })

  async function onSubmit(values: ResetPasswordInput) {
    setFormError(null)
    try {
      await authService.resetPassword(token ?? '', values.password)
      navigate('/login', { replace: true })
    } catch (error) {
      setFormError(messageFor(error))
    }
  }

  if (!token) {
    return (
      <AuthLayout title="That link is not valid">
        <Alert tone="warning" title="Missing or expired link">
          <p>
            Reset links expire after an hour and can be used once. Request a new one and use the
            most recent email.
          </p>
        </Alert>
        <Button asChild className="mt-6">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Choose a new password"
      description="Pick something you have not used here before."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {formError ? (
          <Alert tone="danger" live title="We could not reset your password">
            {formError}
          </Alert>
        ) : null}

        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, including a letter and a number."
          required
          {...register('password')}
          {...(errors.password?.message ? { error: errors.password.message } : {})}
        />

        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          {...register('confirmPassword')}
          {...(errors.confirmPassword?.message ? { error: errors.confirmPassword.message } : {})}
        />

        <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Saving">
          Save new password
        </Button>
      </form>
    </AuthLayout>
  )
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const { refresh, user } = useAuth()
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'failed'>('idle')
  const token = searchParams.get('token')

  async function verify() {
    setState('working')
    try {
      await authService.verifyEmail(token ?? 'demo-token')
      await refresh()
      setState('done')
    } catch {
      setState('failed')
    }
  }

  if (state === 'done' || user?.emailVerified) {
    return (
      <AuthLayout
        title="Email confirmed"
        description="Thank you — that is one less thing to chase."
      >
        <Alert tone="success" title="Your email address is verified">
          <p>You will now receive deadline reminders and notifications about your submissions.</p>
        </Alert>
        <Button asChild className="mt-6">
          <Link to="/app">Go to my dashboard</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Confirm your email address"
      description="We need to know we can reach you about deadlines and feedback."
    >
      <div className="flex flex-col gap-4">
        {state === 'failed' ? (
          <Alert tone="danger" live title="That link did not work">
            <p>It may have expired. Request a new one and use the most recent email.</p>
          </Alert>
        ) : (
          <Alert tone="info" title="Check your inbox">
            <p className="flex items-start gap-2">
              <MailCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              We sent a confirmation link to{' '}
              <span className="text-ink font-medium">{user?.email ?? 'your email address'}</span>.
            </p>
          </Alert>
        )}

        <div className="flex flex-wrap gap-3">
          <Button onClick={verify} loading={state === 'working'} loadingLabel="Confirming">
            <CheckCircle2 aria-hidden="true" />
            {token ? 'Confirm my email' : 'Simulate confirmation'}
          </Button>
          <Button variant="secondary">Resend the email</Button>
        </div>

        {!token ? (
          <p className="text-caption text-subtle">
            There is no mail service in this build, so confirmation is simulated. Sending the email
            is a backend obligation (docs/api-contracts.md §2).
          </p>
        ) : null}
      </div>
    </AuthLayout>
  )
}
