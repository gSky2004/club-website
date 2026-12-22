import { describe, expect, it } from 'vitest'

import { loginSchema, registrationSchema } from './auth.schema'

const validRegistration = {
  fullName: 'Neema Kileo',
  email: 'neema.kileo@example.ac.tz',
  registrationNumber: '220213452891',
  phone: '0712345678',
  institution: 'Dar es Salaam Institute of Technology',
  programme: 'Computer Engineering',
  yearOfStudy: '2' as const,
  interests: ['Web development'],
  skillLevel: 'beginner' as const,
  githubUsername: 'neemak',
  password: 'learnjs2026',
  confirmPassword: 'learnjs2026',
  acceptTerms: true as const,
}

describe('registrationSchema (FR-101, FR-102)', () => {
  it('accepts a complete, valid registration', () => {
    expect(registrationSchema.safeParse(validRegistration).success).toBe(true)
  })

  it('rejects a registration number that is not 12 digits', () => {
    const result = registrationSchema.safeParse({
      ...validRegistration,
      registrationNumber: '2202134',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toContain('12-digit')
  })

  it.each([
    ['0712345678', true],
    ['+255712345678', true],
    ['255762345678', true],
    ['0812345678', false],
    ['12345', false],
  ])('validates the phone number %s as %s', (value, expected) => {
    const result = registrationSchema.safeParse({ ...validRegistration, phone: value })
    expect(result.success).toBe(expected)
  })

  it.each([
    ['short1', false],
    ['allletters', false],
    ['12345678', false],
    ['learnjs2026', true],
  ])('validates the password %s as %s', (value, expected) => {
    const result = registrationSchema.safeParse({
      ...validRegistration,
      password: value,
      confirmPassword: value,
    })
    expect(result.success).toBe(expected)
  })

  it('reports mismatched passwords against the confirmation field', () => {
    const result = registrationSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'something else',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword'])
  })

  it('requires at least one learning interest', () => {
    const result = registrationSchema.safeParse({ ...validRegistration, interests: [] })
    expect(result.success).toBe(false)
  })

  it('requires the code of conduct to be accepted', () => {
    const result = registrationSchema.safeParse({ ...validRegistration, acceptTerms: false })
    expect(result.success).toBe(false)
  })

  it('treats the GitHub username as optional', () => {
    const result = registrationSchema.safeParse({ ...validRegistration, githubUsername: '' })
    expect(result.success).toBe(true)
  })
})

describe('loginSchema (FR-103)', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({ email: 'a@b.ac.tz', password: 'x' }).success).toBe(true)
  })

  it('rejects a malformed email', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false)
  })

  it('requires a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.ac.tz', password: '' }).success).toBe(false)
  })
})
