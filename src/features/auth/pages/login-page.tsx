import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'

import { AuthLayout } from '@/app/layouts/auth-layout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/auth-context'
import { loginSchema, type LoginInput } from '@/schemas/auth.schema'
import { ApiError, messageFor } from '@/services/api/error'
import { authService } from '@/services/auth.service'

export function LoginPage() {
  const { setSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  // Where the guard sent them from, so they land back where they meant to go (FR-111).
  const from = (location.state as { from?: string } | null)?.from

  async function onSubmit(values: LoginInput) {
    setFormError(null)
    try {
      const session = await authService.login({ email: values.email, password: values.password })
      setSession(session)

      if (session.user.membershipStatus !== 'active') {
        navigate(`/membership/${session.user.membershipStatus}`, { replace: true })
        return
      }
      if (session.user.onboarding.nextStep) {
        navigate(`/onboarding/${session.user.onboarding.nextStep}`, { replace: true })
        return
      }
      navigate(from ?? '/app', { replace: true })
    } catch (error) {
      if (ApiError.is(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          setError(field as keyof LoginInput, { message })
        }
      }
      setFormError(messageFor(error))
    }
  }

  return (
    <AuthLayout
      title="Sign in"
      description="Welcome back. Pick up where you left off."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="text-primary font-medium hover:underline">
            Apply for membership
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {formError ? (
          <Alert tone="danger" live title="We could not sign you in">
            {formError}
          </Alert>
        ) : null}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@student.dit.ac.tz"
          required
          {...register('email')}
          {...(errors.email?.message ? { error: errors.email.message } : {})}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            {...register('password')}
            {...(errors.password?.message ? { error: errors.password.message } : {})}
          />
          <Link to="/forgot-password" className="text-small text-primary self-end hover:underline">
            Forgot your password?
          </Link>
        </div>

        <Checkbox label="Keep me signed in on this device" {...register('remember')} />

        <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Signing in">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}
