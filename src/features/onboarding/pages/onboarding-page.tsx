import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ArrowRight, Boxes, Check, Code2 } from 'lucide-react'

import { AuthLayout } from '@/app/layouts/auth-layout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckboxChip } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioCard } from '@/components/ui/radio-card'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/auth-context'
import { cn } from '@/lib/cn'
import {
  interestOptions,
  interestsStepSchema,
  levelStepSchema,
  pathStepSchema,
  profileStepSchema,
  yearsOfStudy,
  type InterestsStepInput,
  type LevelStepInput,
  type PathStepInput,
  type ProfileStepInput,
} from '@/schemas/auth.schema'
import { catalogueService } from '@/services/catalogue.service'
import { messageFor } from '@/services/api/error'
import { authService } from '@/services/auth.service'
import { queryKeys } from '@/services/query-keys'
import { onboardingSteps, type OnboardingStep } from '@/types/user'

const stepTitles: Record<OnboardingStep, { title: string; description: string }> = {
  profile: {
    title: 'Complete your profile',
    description: 'A few details so instructors know who they are reviewing work for.',
  },
  interests: {
    title: 'What do you want to learn?',
    description: 'This shapes what we recommend first. You can change it later.',
  },
  level: {
    title: 'Where are you starting from?',
    description: 'Be honest — this decides whether you can skip the introductory material.',
  },
  path: {
    title: 'Choose your learning path',
    description: 'Pick the one you want to start with. You can take the other afterwards.',
  },
}

function StepIndicator({ current }: { current: OnboardingStep }) {
  const currentIndex = onboardingSteps.indexOf(current)

  return (
    <nav aria-label="Setup progress" className="mb-8">
      <ol className="flex items-center gap-2">
        {onboardingSteps.map((step, index) => {
          const done = index < currentIndex
          const active = index === currentIndex

          return (
            <li key={step} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'text-caption flex size-7 shrink-0 items-center justify-center rounded-full font-semibold',
                  done && 'bg-success text-white',
                  active && 'bg-primary text-on-primary',
                  !done && !active && 'bg-sunken text-subtle',
                )}
                aria-hidden="true"
              >
                {done ? <Check className="size-4" /> : index + 1}
              </span>
              <span className="sr-only">
                Step {index + 1} of {onboardingSteps.length}
                {active ? ', current step' : done ? ', complete' : ''}
              </span>
              {index < onboardingSteps.length - 1 ? (
                <span
                  className={cn('h-px flex-1', done ? 'bg-success' : 'bg-line')}
                  aria-hidden="true"
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function OnboardingPage() {
  const { step } = useParams<{ step: string }>()
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const currentStep = onboardingSteps.includes(step as OnboardingStep)
    ? (step as OnboardingStep)
    : null

  if (!currentStep) return <Navigate to="/onboarding/profile" replace />
  if (user && !user.onboarding.nextStep) return <Navigate to="/app" replace />

  async function save(values: Record<string, unknown>) {
    setFormError(null)
    try {
      const session = await authService.saveOnboardingStep(currentStep!, values)
      setSession(session)
      const next = session.user.onboarding.nextStep
      navigate(next ? `/onboarding/${next}` : '/app', { replace: true })
    } catch (error) {
      setFormError(messageFor(error))
    }
  }

  const { title, description } = stepTitles[currentStep]

  return (
    <AuthLayout title={title} description={description}>
      <StepIndicator current={currentStep} />

      {formError ? (
        <Alert tone="danger" live title="We could not save that" className="mb-4">
          {formError}
        </Alert>
      ) : null}

      {currentStep === 'profile' ? <ProfileStep onSave={save} /> : null}
      {currentStep === 'interests' ? <InterestsStep onSave={save} /> : null}
      {currentStep === 'level' ? <LevelStep onSave={save} /> : null}
      {currentStep === 'path' ? <PathStep onSave={save} /> : null}
    </AuthLayout>
  )
}

type SaveHandler = (values: Record<string, unknown>) => Promise<void>

function ProfileStep({ onSave }: { onSave: SaveHandler }) {
  const { user } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileStepInput>({
    resolver: zodResolver(profileStepSchema),
    mode: 'onBlur',
    defaultValues: {
      phone: user?.phone ?? '',
      programme: user?.programme ?? '',
      yearOfStudy: String(user?.yearOfStudy ?? '1') as ProfileStepInput['yearOfStudy'],
      githubUsername: user?.githubUsername ?? '',
      bio: user?.bio ?? '',
    },
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        onSave({ ...values, yearOfStudy: Number(values.yearOfStudy) }),
      )}
      className="flex flex-col gap-4"
    >
      <Input
        label="Phone number"
        type="tel"
        required
        {...register('phone')}
        {...(errors.phone?.message ? { error: errors.phone.message } : {})}
      />

      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <Input
          label="Programme"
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
            <Select {...props} {...register('yearOfStudy')}>
              {yearsOfStudy.map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Input
        label="GitHub username"
        hint="Optional, but you will need it before submitting a coding challenge."
        {...register('githubUsername')}
        {...(errors.githubUsername?.message ? { error: errors.githubUsername.message } : {})}
      />

      <Field
        label="Short bio"
        hint="One or two lines. This appears on your member profile."
        {...(errors.bio?.message ? { error: errors.bio.message } : {})}
      >
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            placeholder="Second-year computer engineering student, interested in web development."
            {...register('bio')}
          />
        )}
      </Field>

      <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Saving">
        Continue
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  )
}

function InterestsStep({ onSave }: { onSave: SaveHandler }) {
  const { user } = useAuth()
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InterestsStepInput>({
    resolver: zodResolver(interestsStepSchema),
    defaultValues: { interests: user?.interests ?? [] },
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => onSave({ ...values }))}
      className="flex flex-col gap-4"
    >
      <Controller
        control={control}
        name="interests"
        render={({ field }) => (
          <div className="flex flex-wrap gap-2">
            {interestOptions.map((interest) => (
              <CheckboxChip
                key={interest}
                label={interest}
                checked={field.value.includes(interest)}
                onChange={(event) => {
                  field.onChange(
                    event.target.checked
                      ? [...field.value, interest]
                      : field.value.filter((item) => item !== interest),
                  )
                }}
              />
            ))}
          </div>
        )}
      />

      {errors.interests?.message ? (
        <p className="text-small text-danger">{errors.interests.message}</p>
      ) : null}

      <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Saving">
        Continue
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  )
}

function LevelStep({ onSave }: { onSave: SaveHandler }) {
  const { user } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LevelStepInput>({
    resolver: zodResolver(levelStepSchema),
    defaultValues: { skillLevel: user?.skillLevel ?? 'beginner' },
  })

  const levels = [
    {
      value: 'beginner',
      label: 'Beginner',
      description: 'You have written little or no code. Start from the first lesson.',
    },
    {
      value: 'intermediate',
      label: 'Intermediate',
      description:
        'You have built something on your own. You may skip ahead once you pass the prerequisite assessments.',
    },
    {
      value: 'advanced',
      label: 'Advanced',
      description:
        'You are confident in at least one language and want the harder material and project work.',
    },
  ] as const

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => onSave({ ...values }))}
      className="flex flex-col gap-4"
    >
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
        <p className="text-small text-danger">{errors.skillLevel.message}</p>
      ) : null}

      <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Saving">
        Continue
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  )
}

function PathStep({ onSave }: { onSave: SaveHandler }) {
  const { user } = useAuth()
  const { data: paths, isPending } = useQuery({
    queryKey: queryKeys.paths.list,
    queryFn: () => catalogueService.listPaths(),
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PathStepInput>({
    resolver: zodResolver(pathStepSchema),
    defaultValues: { pathSlug: user?.selectedPathSlug ?? '' },
  })

  if (isPending) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => onSave({ ...values }))}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-2">
        {(paths ?? []).map((path) => (
          <RadioCard
            key={path.slug}
            value={path.slug}
            label={`${path.title} · ${path.hours} hours`}
            description={path.summary}
            icon={path.slug === 'artificial-intelligence' ? <Boxes /> : <Code2 />}
            {...register('pathSlug')}
          />
        ))}
      </div>

      {errors.pathSlug?.message ? (
        <p className="text-small text-danger">{errors.pathSlug.message}</p>
      ) : null}

      <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Finishing">
        Finish setup
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  )
}
