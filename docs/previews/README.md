# Previews

Captured from the production build with Playwright at 1440px (desktop) and 390px (mobile).
Regenerate with:

```bash
npm run build
npx playwright test e2e/previews.spec.ts
```

| Screen               | Desktop                                  | Mobile                                  | Dark                                  |
| -------------------- | ---------------------------------------- | --------------------------------------- | ------------------------------------- |
| Public home page     | `home-desktop-light.png`                 | `home-mobile-light.png`                 | —                                     |
| Student dashboard    | `student-dashboard-desktop-light.png`    | `student-dashboard-mobile-light.png`    | `student-dashboard-desktop-dark.png`  |
| Learning workspace   | `learning-workspace-desktop-light.png`   | `learning-workspace-mobile-light.png`   | `learning-workspace-desktop-dark.png` |
| Instructor dashboard | `instructor-dashboard-desktop-light.png` | `instructor-dashboard-mobile-light.png` | —                                     |
| Admin dashboard      | `admin-dashboard-desktop-light.png`      | `admin-dashboard-mobile-light.png`      | —                                     |

## Phase 2 screens

`npx playwright test e2e/phase2-previews.spec.ts`

| Screen             | Desktop                                | Mobile                                |
| ------------------ | -------------------------------------- | ------------------------------------- |
| Registration       | `register-desktop-light.png`           | `register-mobile-light.png`           |
| Course catalogue   | `course-catalogue-desktop-light.png`   | `course-catalogue-mobile-light.png`   |
| Course detail      | `course-detail-desktop-light.png`      | `course-detail-mobile-light.png`      |
| Learning path      | `learning-path-desktop-light.png`      | `learning-path-mobile-light.png`      |
| Membership pending | `membership-pending-desktop-light.png` | `membership-pending-mobile-light.png` |
| Onboarding         | `onboarding-desktop-light.png`         | `onboarding-mobile-light.png`         |

The floating control at the bottom-left of these captures is the development-only demo
panel. It is absent from a production build.

## Phase 3 screens

`npx playwright test e2e/phase3-previews.spec.ts`

| Screen             | Desktop                                | Mobile                                | Dark                                  |
| ------------------ | -------------------------------------- | ------------------------------------- | ------------------------------------- |
| Student dashboard  | `student-dashboard-desktop-light.png`  | `student-dashboard-mobile-light.png`  | `student-dashboard-desktop-dark.png`  |
| My courses         | `my-courses-desktop-light.png`         | `my-courses-mobile-light.png`         | —                                     |
| Course overview    | `course-overview-desktop-light.png`    | `course-overview-mobile-light.png`    | —                                     |
| Catalogue (member) | `app-catalogue-desktop-light.png`      | `app-catalogue-mobile-light.png`      | —                                     |
| Path roadmap       | `path-roadmap-desktop-light.png`       | `path-roadmap-mobile-light.png`       | —                                     |
| Learning workspace | `learning-workspace-desktop-light.png` | `learning-workspace-mobile-light.png` | `learning-workspace-desktop-dark.png` |

All content shown is fictional demonstration data.
