import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CodeBlock } from './code-block'

describe('CodeBlock', () => {
  it('shows the code and its language', () => {
    render(<CodeBlock code="const x = 1" language="javascript" />)

    expect(screen.getByText('const x = 1')).toBeInTheDocument()
    expect(screen.getByText('javascript')).toBeInTheDocument()
  })

  // FR-407: copying a snippet must confirm that it worked.
  it('copies to the clipboard and confirms', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)

    render(<CodeBlock code="npm install" language="bash" />)
    await user.click(screen.getByRole('button', { name: 'Copy code to clipboard' }))

    expect(writeText).toHaveBeenCalledWith('npm install')
    expect(await screen.findByText('Code copied to clipboard')).toBeInTheDocument()

    writeText.mockRestore()
  })

  it('stays usable when the clipboard is refused', async () => {
    const user = userEvent.setup()
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockRejectedValue(new Error('denied'))

    render(<CodeBlock code="npm install" language="bash" />)
    await user.click(screen.getByRole('button', { name: 'Copy code to clipboard' }))

    // The code is still selectable and no confirmation is claimed.
    expect(screen.getByText('npm install')).toBeInTheDocument()
    expect(screen.queryByText('Code copied to clipboard')).not.toBeInTheDocument()

    writeText.mockRestore()
  })
})
