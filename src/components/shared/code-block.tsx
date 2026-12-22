import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'

/**
 * Code sample with a copy action. The sample is plain text — the platform never executes
 * submitted or displayed code (BR-063).
 */
export function CodeBlock({
  code,
  language,
  caption,
}: {
  code: string
  language: string
  caption?: string
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable: the user can still select the text manually.
    }
  }

  return (
    <figure className="border-line m-0 flex flex-col overflow-hidden rounded-md border">
      <div className="border-line bg-sunken flex items-center justify-between gap-2 border-b px-3 py-1.5">
        <span className="text-caption text-subtle font-mono">{language}</span>
        <Button variant="ghost" size="icon-sm" onClick={copy} aria-label="Copy code to clipboard">
          {copied ? (
            <Check className="text-success" aria-hidden="true" />
          ) : (
            <Copy aria-hidden="true" />
          )}
        </Button>
      </div>
      <pre className="bg-surface text-small overflow-x-auto p-4 leading-6">
        <code>{code}</code>
      </pre>
      {caption ? (
        <figcaption className="border-line bg-sunken text-caption text-subtle border-t px-3 py-1.5">
          {caption}
        </figcaption>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Code copied to clipboard' : ''}
      </span>
    </figure>
  )
}
