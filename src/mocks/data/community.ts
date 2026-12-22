/** Events, showcase projects and demonstration certificates (constraint C-3, C-7). */

import type { CertificateRecord, ClubEvent, ShowcaseProject } from '@/types/catalogue'

export const seedEvents: ClubEvent[] = [
  {
    id: 'e-1',
    slug: 'git-in-anger',
    title: 'Git in anger: resolving real merge conflicts',
    kind: 'Workshop',
    summary:
      'Bring a laptop. We break a repository on purpose and fix it together, so the first time you see a conflict is not during an assessment.',
    startsAt: '2027-01-10T10:00:00+03:00',
    endsAt: '2027-01-10T13:00:00+03:00',
    location: 'Block C Lab 2',
    online: false,
    capacity: 40,
    registered: 27,
  },
  {
    id: 'e-2',
    slug: 'campus-problems-hackathon',
    title: 'Weekend hackathon: campus problems',
    kind: 'Hackathon',
    summary:
      'Two days, teams of four, one problem from the club problem bank. Mentors are on hand throughout and every team presents on Sunday evening.',
    startsAt: '2027-01-17T09:00:00+03:00',
    endsAt: '2027-01-18T18:00:00+03:00',
    location: 'Main Hall',
    online: false,
    capacity: 60,
    registered: 48,
  },
  {
    id: 'e-3',
    slug: 'code-review-clinic',
    title: 'Code review clinic',
    kind: 'Clinic',
    summary:
      'Bring a pull request. An instructor reviews it with you, live, and explains what they are looking for and why.',
    startsAt: '2027-01-21T17:00:00+03:00',
    endsAt: '2027-01-21T18:30:00+03:00',
    location: 'Online',
    online: true,
    capacity: 100,
    registered: 31,
  },
  {
    id: 'e-4',
    slug: 'intro-to-ml-talk',
    title: 'What machine learning cannot do',
    kind: 'Talk',
    summary:
      'An honest look at the limits of these systems, and how to tell a real application from a demonstration that will not survive contact with real data.',
    startsAt: '2027-02-04T16:00:00+03:00',
    endsAt: '2027-02-04T17:30:00+03:00',
    location: 'Lecture Theatre 1',
    online: false,
    capacity: 120,
    registered: 64,
  },
]

export const seedProjects: ShowcaseProject[] = [
  {
    id: 'pr-1',
    slug: 'smart-parking-system',
    title: 'Smart Parking System',
    summary: 'Sensor-driven bay availability with a live map of free spaces on campus.',
    problem:
      'Drivers circle the campus car park looking for a space, which wastes time and causes congestion at the gate during morning lectures.',
    stack: ['Python', 'Raspberry Pi', 'PostgreSQL', 'React'],
    team: ['Neema Kileo', 'Juma Rashid', 'Grace Mollel'],
    mentor: 'Baraka Mushi',
    completedAt: '2026-11-30T00:00:00+03:00',
  },
  {
    id: 'pr-2',
    slug: 'student-marketplace',
    title: 'Student Marketplace',
    summary: 'Buy-and-sell board for students, with listings, search and seller ratings.',
    problem:
      'Students trade textbooks and electronics through scattered WhatsApp groups where listings are lost and there is no way to judge a seller.',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL'],
    team: ['Emanuel Chuwa', 'Scholastica Mapunda'],
    mentor: 'Hawa Ndossi',
    completedAt: '2026-10-15T00:00:00+03:00',
  },
  {
    id: 'pr-3',
    slug: 'dit-lost-and-found',
    title: 'DIT Lost and Found',
    summary: 'Report and claim lost items with photo matching and campus pickup points.',
    problem:
      'Lost property is handed in at several offices with no shared record, so items sit unclaimed while their owners look elsewhere.',
    stack: ['React', 'Express', 'PostgreSQL'],
    team: ['Said Mbwana', 'Rehema Shija', 'Ibrahim Nyoni'],
    mentor: 'Baraka Mushi',
    completedAt: '2026-09-02T00:00:00+03:00',
  },
  {
    id: 'pr-4',
    slug: 'library-management-system',
    title: 'Library Management System',
    summary: 'Catalogue, borrowing and overdue tracking for the departmental library.',
    problem:
      'The departmental library tracks borrowing in a paper ledger, so nobody can tell which titles are out or overdue without reading every page.',
    stack: ['Python', 'Django', 'PostgreSQL'],
    team: ['Frank Lyimo', 'Hamisi Mtui'],
    mentor: 'Hawa Ndossi',
    completedAt: '2026-07-20T00:00:00+03:00',
  },
]

/**
 * Demonstration certificates. Verification against these records proves nothing about a
 * real qualification — the interface says so plainly (C-7, BR-093).
 */
export const seedCertificates: CertificateRecord[] = [
  {
    code: 'DSC-2026-HTML-0042',
    holderName: 'Neema Kileo',
    courseTitle: 'HTML and CSS Fundamentals',
    issuedAt: '2026-10-28T00:00:00+03:00',
    sample: true,
  },
  {
    code: 'DSC-2026-GIT-0117',
    holderName: 'Neema Kileo',
    courseTitle: 'Git and GitHub',
    issuedAt: '2026-11-19T00:00:00+03:00',
    sample: true,
  },
  {
    code: 'DSC-2026-PY-0088',
    holderName: 'Emanuel Chuwa',
    courseTitle: 'Python Programming',
    issuedAt: '2026-09-14T00:00:00+03:00',
    sample: true,
  },
]
