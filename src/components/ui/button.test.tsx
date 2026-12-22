import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'

describe('Button', () => {
  it('exposes its label as an accessible name', () => {
    render(<Button>Enrol now</Button>)
    expect(screen.getByRole('button', { name: 'Enrol now' })).toBeInTheDocument()
  })

  it('calls its handler when activated by keyboard', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<Button onClick={onClick}>Submit</Button>)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Submit' })).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not fire while disabled', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(
      <Button disabled onClick={onClick}>
        Submit
      </Button>,
    )

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  // FR 8.6: a loading control must be announced and must not accept a second activation.
  it('announces the loading state and blocks further activation', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(
      <Button loading loadingLabel="Enrolling" onClick={onClick}>
        Enrol
      </Button>,
    )

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
    expect(screen.getByText('Enrolling')).toBeInTheDocument()

    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders as its child element when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/courses">Browse courses</a>
      </Button>,
    )
    expect(screen.getByRole('link', { name: 'Browse courses' })).toHaveAttribute('href', '/courses')
  })
})
