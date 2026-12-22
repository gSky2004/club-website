/** Learning paths, courses and their contents (docs/information-architecture.md §5). */

import type { Difficulty } from '@/types/common'

export type PublicationStatus = 'draft' | 'published'

export type CurriculumItemType = 'lesson' | 'quiz' | 'lab' | 'assignment'

export interface CurriculumItem {
  id: string
  title: string
  type: CurriculumItemType
  minutes: number
  /** Mandatory items gate module unlocking and certification (BR-026, FR-909). */
  mandatory: boolean
}

export interface CourseModule {
  id: string
  title: string
  summary: string
  position: number
  items: CurriculumItem[]
}

export interface Course {
  id: string
  slug: string
  title: string
  summary: string
  category: string
  difficulty: Difficulty
  hours: number
  instructorId: string
  instructorName: string
  status: PublicationStatus
  /** Slugs of courses that must be complete before enrolment (BR-021). */
  prerequisiteSlugs: string[]
  objectives: string[]
  enrolledCount: number
  updatedAt: string
}

export interface CourseDetail extends Course {
  modules: CourseModule[]
  itemCount: number
}

export interface LearningPath {
  id: string
  slug: string
  title: string
  summary: string
  description: string
  difficulty: Difficulty
  hours: number
  objectives: string[]
  prerequisites: string[]
  courseSlugs: string[]
  finalProject: string
}

export interface LearningPathDetail extends LearningPath {
  courses: Course[]
}

export interface ClubEvent {
  id: string
  slug: string
  title: string
  kind: 'Workshop' | 'Hackathon' | 'Clinic' | 'Competition' | 'Talk'
  summary: string
  startsAt: string
  endsAt: string
  location: string
  online: boolean
  capacity: number
  registered: number
}

export interface ShowcaseProject {
  id: string
  slug: string
  title: string
  summary: string
  problem: string
  stack: string[]
  team: string[]
  mentor: string
  repositoryUrl?: string
  completedAt: string
}

export interface CertificateRecord {
  code: string
  holderName: string
  courseTitle: string
  issuedAt: string
  /** Every demonstration certificate is labelled a sample (BR-093, C-7). */
  sample: true
}
