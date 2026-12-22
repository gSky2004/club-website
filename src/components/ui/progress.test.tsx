import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Progress } from './progress'

describe('Progress', () => {
  it('reports its value to assistive technology', () => {
    render(<Progress value={42} label="Course progress" />)

    const bar = screen.getByRole('progressbar', { name: 'Course progress' })
    expect(bar).toHaveAttribute('aria-valuenow', '42')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
  })

  // FR-901 / docs/design-system.md §5: progress always carries a countable detail,
  // never a bare percentage.
  it('shows the countable detail alongside the percentage', () => {
    render(<Progress value={58.3} label="Course progress" detail="7 of 12 lessons" />)

    expect(screen.getByText('7 of 12 lessons')).toBeInTheDocument()
    expect(screen.getByText('58%')).toBeInTheDocument()
  })

  it('clamps values outside the valid range', () => {
    const { rerender } = render(<Progress value={-20} label="Progress" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')

    rerender(<Progress value={240} label="Progress" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })
})
