import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import SpecPage from './SpecPage'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/specifications/:id" element={<SpecPage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('SpecPage', () => {
  it('renders the overview markdown from docs/, not a copy in the component', () => {
    renderAt('/specifications/openquest')
    expect(screen.getByRole('heading', { level: 1, name: 'OpenQuestSpec' })).toBeInTheDocument()
    // Text that exists only in docs/openquest/README.md.
    expect(screen.getByText(/independently of any engine/i)).toBeInTheDocument()
  })

  it('links a published specification to its repository', () => {
    renderAt('/specifications/openquest')
    expect(screen.getByRole('link', { name: 'View the repository' })).toHaveAttribute(
      'href',
      'https://github.com/msmith-game-dev/OpenQuestSpec',
    )
  })

  it('stamps a draft specification with its version once it leaves scaffolding', () => {
    // OpenDialogSpec was the scaffolded fixture until its 0.1-draft (2026-12-03). The registry now
    // has no scaffolded entry, so the scaffolded label is covered by StatusStamp.test.tsx alone.
    renderAt('/specifications/opendialog')
    expect(screen.getByRole('link', { name: 'View the repository' })).toHaveAttribute(
      'href',
      'https://github.com/msmith-game-dev/OpenDialogSpec',
    )
    expect(screen.getByTestId('status-stamp')).toHaveTextContent('Draft')
    expect(screen.getByTestId('status-stamp').textContent).not.toMatch(/No schema yet/i)
  })

  it('falls back to 404 for an unknown specification', () => {
    renderAt('/specifications/openspaceship')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
