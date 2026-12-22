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

All content shown is fictional demonstration data.
