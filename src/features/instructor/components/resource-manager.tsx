import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Resource, ResourceKind } from '@/types/learning'

const kindLabel: Record<ResourceKind, string> = {
  pdf: 'PDF',
  zip: 'Archive',
  doc: 'Word document',
  slides: 'Slides',
  link: 'Link',
  repo: 'Repository',
  image: 'Image',
}

/**
 * Attaches learning resources to a lesson, assignment or lab (FR-1006).
 *
 * Only a label, a kind, a note and a URL: this build stores no files. Uploading one is a
 * backend obligation, so pretending to accept a file here would be a lie on the screen
 * (docs/api-contracts.md §6.13).
 */
export function ResourceManager({
  resources,
  onChange,
}: {
  resources: Resource[]
  onChange: (resources: Resource[]) => void
}) {
  function patch(id: string, changes: Partial<Resource>) {
    onChange(
      resources.map((resource) => (resource.id === id ? { ...resource, ...changes } : resource)),
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {resources.length === 0 ? (
        <p className="text-caption text-subtle">
          No resources attached. Learners see this section only when it has something in it.
        </p>
      ) : null}

      {resources.map((resource, index) => (
        <div key={resource.id} className="border-line flex flex-col gap-3 rounded-md border p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption text-subtle font-semibold tracking-wide uppercase">
              Resource {index + 1}
            </p>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove resource ${index + 1}`}
              onClick={() => onChange(resources.filter((entry) => entry.id !== resource.id))}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
            <Input
              label="Label"
              value={resource.label}
              onChange={(event) => patch(resource.id, { label: event.target.value })}
            />
            <Field label="Kind">
              {(props) => (
                <Select
                  {...props}
                  value={resource.kind}
                  onChange={(event) =>
                    patch(resource.id, { kind: event.target.value as ResourceKind })
                  }
                >
                  {(Object.keys(kindLabel) as ResourceKind[]).map((kind) => (
                    <option key={kind} value={kind}>
                      {kindLabel[kind]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="URL"
              type="url"
              value={resource.url}
              onChange={(event) => patch(resource.id, { url: event.target.value })}
            />
            <Input
              label="Note"
              hint="Size or source, shown beside the label."
              value={resource.meta}
              onChange={(event) => patch(resource.id, { meta: event.target.value })}
            />
          </div>
        </div>
      ))}

      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="w-fit"
        onClick={() =>
          onChange([
            ...resources,
            {
              id: `res-${Date.now().toString(36)}`,
              label: '',
              kind: 'link',
              meta: '',
              url: '',
            },
          ])
        }
      >
        <Plus aria-hidden="true" />
        Add resource
      </Button>
    </div>
  )
}
