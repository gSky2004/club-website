/**
 * Validation for authentication and onboarding.
 *
 * Each schema is the single source of truth for its form and for the API payload it maps
 * to in docs/api-contracts.md §2, so the types are inferred rather than written twice.
 * The backend must re-validate everything here (NFR-011).
 */

import { z } from 'zod'

/** DIT registration numbers are twelve digits. */
const registrationNumber = z
  .string()
  .trim()
  .regex(/^\d{12}$/, { error: 'Enter your 12-digit registration number.' })

/** Accepts +255712345678, 255712345678 or 0712345678. */
const phone = z
  .string()
  .trim()
  .regex(/^(\+?255|0)[67]\d{8}$/, {
    error: 'Enter a Tanzanian phone number, for example 0712 345 678.',
  })

const password = z
  .string()
  .min(8, { error: 'Use at least 8 characters.' })
  .regex(/[A-Za-z]/, { error: 'Include at least one letter.' })
  .regex(/\d/, { error: 'Include at least one number.' })

export const skillLevels = ['beginner', 'intermediate', 'advanced'] as const

export const yearsOfStudy = ['1', '2', '3', '4'] as const

export const interestOptions = [
  'Web development',
  'Mobile development',
  'Backend and APIs',
  'Databases',
  'Artificial intelligence',
  'Machine learning',
  'Cybersecurity',
  'Cloud and DevOps',
  'UI and UX design',
  'Embedded systems',
] as const

export const loginSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
  password: z.string().min(1, { error: 'Enter your password.' }),
  remember: z.boolean().optional(),
})

export const registrationSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, { error: 'Enter your full name.' })
      .max(80, { error: 'That name is too long.' }),
    email: z.email({ error: 'Enter a valid email address.' }),
    registrationNumber,
    phone,
    institution: z.string().trim().min(2, { error: 'Enter your institution.' }),
    programme: z.string().trim().min(2, { error: 'Enter your programme.' }),
    // Kept as the string the select yields, so the form input and output types match.
    yearOfStudy: z.enum(yearsOfStudy, { error: 'Select your year of study.' }),
    interests: z.array(z.string()).min(1, { error: 'Choose at least one interest.' }),
    skillLevel: z.enum(skillLevels, { error: 'Select your current level.' }),
    githubUsername: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9-]{1,39}$/, { error: 'That is not a valid GitHub username.' })
      .optional()
      .or(z.literal('')),
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      error: 'You must accept the club code of conduct.',
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: 'The passwords do not match.',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
})

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: 'The passwords do not match.',
    path: ['confirmPassword'],
  })

export const profileStepSchema = z.object({
  phone,
  programme: z.string().trim().min(2, { error: 'Enter your programme.' }),
  yearOfStudy: z.enum(yearsOfStudy, { error: 'Select your year of study.' }),
  githubUsername: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{1,39}$/, { error: 'That is not a valid GitHub username.' })
    .optional()
    .or(z.literal('')),
  bio: z.string().trim().max(280, { error: 'Keep this under 280 characters.' }).optional(),
})

export const interestsStepSchema = z.object({
  interests: z.array(z.string()).min(1, { error: 'Choose at least one interest.' }),
})

export const levelStepSchema = z.object({
  skillLevel: z.enum(skillLevels, { error: 'Select your current level.' }),
})

export const pathStepSchema = z.object({
  pathSlug: z.string().min(1, { error: 'Choose a learning path to start with.' }),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter your name.' }),
  email: z.email({ error: 'Enter a valid email address.' }),
  subject: z.string().trim().min(3, { error: 'Enter a subject.' }),
  message: z
    .string()
    .trim()
    .min(20, { error: 'Tell us a little more — at least 20 characters.' })
    .max(2000, { error: 'Keep this under 2000 characters.' }),
})

export const certificateCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, { error: 'Enter the certificate code.' })
    .max(32, { error: 'That code is too long.' }),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegistrationInput = z.infer<typeof registrationSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type ProfileStepInput = z.infer<typeof profileStepSchema>
export type InterestsStepInput = z.infer<typeof interestsStepSchema>
export type LevelStepInput = z.infer<typeof levelStepSchema>
export type PathStepInput = z.infer<typeof pathStepSchema>
export type ContactInput = z.infer<typeof contactSchema>
export type CertificateCodeInput = z.infer<typeof certificateCodeSchema>
