import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from './badge'

describe('Badge', () => {
  // NFR-002: status is never conveyed by colour alone, so the label must be real text.
  it('renders its status as text, not only as colour', () => {
    render(<Badge tone="danger">Overdue</Badge>)
    expect(screen.getByText('Overdue')).toBeInTheDocument()
  })

  it('hides a decorative icon from assistive technology', () => {
    render(
      <Badge tone="success" icon={<svg data-testid="icon" aria-hidden="true" />}>
        Passed
      </Badge>,
    )

    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Passed')).toBeInTheDocument()
  })
})
