/**
 * Phase 0 placeholder.
 *
 * The application shell, routing and feature UI are implemented from Phase 1 onward,
 * after the visual direction is approved. This page exists only so the toolchain has a
 * verifiable entry point; it is replaced in Phase 1.
 */
export default function App() {
  return (
    <main className="mx-auto max-w-[45rem] px-6 py-16">
      <p className="font-mono text-sm tracking-wide text-[var(--color-accent)]">Phase 0</p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight">
        DIT Software Club Learning Platform
      </h1>
      <p className="mt-4 text-[var(--color-text-muted)]">
        Discovery and requirements are complete. The toolchain is configured and verified; no
        product interface has been built yet.
      </p>
      <p className="mt-4 text-[var(--color-text-muted)]">
        Requirements, user stories, journeys, business rules, information architecture, frontend
        architecture, API contracts and the design direction are in the{' '}
        <code className="rounded-[var(--radius-sm)] bg-[var(--color-surface-sunken)] px-1.5 py-0.5 text-sm">
          docs/
        </code>{' '}
        directory.
      </p>
    </main>
  )
}
