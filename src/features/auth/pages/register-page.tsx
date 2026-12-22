import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { CheckCircle2, ShieldCheck } from 'lucide-react'

import { AuthLayout } from '@/app/layouts/auth-layout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox, CheckboxChip } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioCard } from '@/components/ui/radio-card'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/features/auth/auth-context'
import { platform } from '@/config/platform'
import { interestOptions, registrationSchema, type RegistrationInput } from '@/schemas/auth.schema'
import { ApiError, messageFor } from '@/services/api/error'
import { authService } from '@/services/auth.service'

const levels = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'New to programming, or have written a little and want to start properly.',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'Comfortable with the basics and have built something on your own.',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Confident in at least one language and want depth, not introductions.',
  },
] as const

export function RegisterPage() {
  const { setSession } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    mode: 'onBlur',
    defaultValues: {
      institution: platform.institution,
      interests: [],
      skillLevel: 'beginner',
      githubUsername: '',
    },
  })

  async function onSubmit(values: RegistrationInput) {
    setFormError(null)
    try {
      const session = await authService.register({
        fullName: values.fullName,
        email: values.email,
        registrationNumber: values.registrationNumber,
        phone: values.phone,
        institution: values.institution,
        programme: values.programme,
        yearOfStudy: Number(values.yearOfStudy),
        interests: values.interests,
        skillLevel: values.skillLevel,
        password: values.password,
        ...(values.githubUsername ? { githubUsername: values.githubUsername } : {}),
      })
      setSession(session)
      // BR-001: a new account is pending, so it goes to the status page, not the dashboard.
      navigate('/membership/pending', { replace: true })
    } catch (error) {
      if (ApiError.is(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          setError(field as keyof RegistrationInput, { message })
        }
      }
      setFormError(messageFor(error))
    }
  }

  return (
    <AuthLayout
      title="Apply for membership"
      description="Tell us who you are and what you want to learn. An administrator reviews every application."
      footer={
        <>
          Already a member?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
      aside={
        <Card>
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-card text-ink flex items-center gap-2">
              <ShieldCheck className="text-accent size-4" aria-hidden="true" />
              What happens next
            </h2>
            <ol className="text-small text-muted flex flex-col gap-3">
              {[
                'You submit this form and your account is created as pending.',
                'A club administrator checks your registration number against the student record.',
                'You are notified of the decision, usually within two working days.',
                'Once approved, you choose a learning path and start the first course.',
              ].map((step, index) => (
                <li key={step} className="flex gap-2.5">
                  <span className="bg-sunken text-subtle mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[0.6875rem]">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="border-line text-caption text-subtle flex items-start gap-2 border-t pt-3">
              <CheckCircle2 className="text-success mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Membership is free for registered students of the institute.
            </p>
          </CardContent>
        </Card>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
        {formError ? (
          <Alert tone="danger" live title="We could not complete your application">
            {formError}
          </Alert>
        ) : null}

        <fieldset className="flex flex-col gap-4">
          <legend className="text-section text-ink mb-2">About you</legend>

          <Input
            label="Full name"
            autoComplete="name"
            placeholder="As it appears on your student ID"
            required
            {...register('fullName')}
            {...(errors.fullName?.message ? { error: errors.fullName.message } : {})}
          />

          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@student.dit.ac.tz"
            hint="Use your institutional address if you have one — it speeds up approval."
            required
            {...register('email')}
            {...(errors.email?.message ? { error: errors.email.message } : {})}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Registration number"
              inputMode="numeric"
              placeholder="220213452891"
              required
              {...register('registrationNumber')}
              {...(errors.registrationNumber?.message
                ? { error: errors.registrationNumber.message }
                : {})}
            />
            <Input
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="0712 345 678"
              required
              {...register('phone')}
              {...(errors.phone?.message ? { error: errors.phone.message } : {})}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="text-section text-ink mb-2">Your studies</legend>

          <Input
            label="Institution"
            required
            {...register('institution')}
            {...(errors.institution?.message ? { error: errors.institution.message } : {})}
          />

          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <Input
              label="Programme"
              placeholder="Computer Engineering"
              required
              {...register('programme')}
              {...(errors.programme?.message ? { error: errors.programme.message } : {})}
            />

            <Field
              label="Year of study"
              required
              {...(errors.yearOfStudy?.message ? { error: errors.yearOfStudy.message } : {})}
            >
              {(props) => (
                <Select {...props} {...register('yearOfStudy')} defaultValue="">
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                </Select>
              )}
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="text-section text-ink mb-2">What you want to learn</legend>

          <Controller
            control={control}
            name="interests"
            render={({ field }) => (
              <fieldset>
                <legend className="text-small text-ink mb-2 font-medium">
                  Learning interests
                  <span className="text-danger" aria-hidden="true">
                    {' '}
                    *
                  </span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map((interest) => (
                    <CheckboxChip
                      key={interest}
                      label={interest}
                      value={interest}
                      checked={field.value.includes(interest)}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...field.value, interest]
                          : field.value.filter((item) => item !== interest)
                        field.onChange(next)
                      }}
                    />
                  ))}
                </div>
                {errors.interests?.message ? (
                  <p className="text-small text-danger mt-2">{errors.interests.message}</p>
                ) : (
                  <p className="text-small text-muted mt-2">
                    Choose as many as apply. This shapes what we recommend first.
                  </p>
                )}
              </fieldset>
            )}
          />

          <fieldset>
            <legend className="text-small text-ink mb-2 font-medium">
              Your current level
              <span className="text-danger" aria-hidden="true">
                {' '}
                *
              </span>
            </legend>
            <div className="grid gap-2">
              {levels.map((level) => (
                <RadioCard
                  key={level.value}
                  value={level.value}
                  label={level.label}
                  description={level.description}
                  {...register('skillLevel')}
                />
              ))}
            </div>
            {errors.skillLevel?.message ? (
              <p className="text-small text-danger mt-2">{errors.skillLevel.message}</p>
            ) : null}
          </fieldset>

          <Input
            label="GitHub username"
            placeholder="your-username"
            hint="Optional now. You will need it before submitting a coding challenge."
            {...register('githubUsername')}
            {...(errors.githubUsername?.message ? { error: errors.githubUsername.message } : {})}
          />
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="text-section text-ink mb-2">Security</legend>

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters, including a letter and a number."
            required
            {...register('password')}
            {...(errors.password?.message ? { error: errors.password.message } : {})}
          />

          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            required
            {...register('confirmPassword')}
            {...(errors.confirmPassword?.message ? { error: errors.confirmPassword.message } : {})}
          />

          <div>
            <Checkbox
              label="I agree to the club code of conduct"
              description="Be decent to other members, and submit only your own work."
              {...register('acceptTerms')}
            />
            {errors.acceptTerms?.message ? (
              <p className="text-small text-danger mt-1 px-2">{errors.acceptTerms.message}</p>
            ) : null}
          </div>
        </fieldset>

        <div className="border-line flex flex-col gap-3 border-t pt-6">
          <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Submitting">
            Submit application
          </Button>
          <p className="text-caption text-subtle">
            Your details are used to confirm you are a student and to run the club. They are not
            shared outside it.
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}
