import { useEffect } from 'react'

/**
 * Warns before the tab is closed or reloaded with unsaved work (FR-1016).
 *
 * The browser owns this dialog and its wording; a page cannot choose either. In-app
 * navigation is guarded separately, by the editors themselves, because `useBlocker` needs a
 * data router and this application composes its routes with `<Routes>` (B-512).
 */
export function useUnsavedChanges(dirty: boolean): void {
  useEffect(() => {
    if (!dirty) return

    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      // Required by older browsers; modern ones show their own wording.
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
}
