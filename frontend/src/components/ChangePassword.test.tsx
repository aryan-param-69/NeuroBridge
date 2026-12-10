import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ChangePassword from './ChangePassword'

window.matchMedia ??= ((q: string) => ({
  matches: false, media: q, addEventListener() {}, removeEventListener() {},
  addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

function show() {
  return render(
    <MantineProvider><QueryClientProvider client={new QueryClient()}>
      <ChangePassword opened onClose={() => {}} />
    </QueryClientProvider></MantineProvider>)
}

afterEach(() => vi.restoreAllMocks())

describe('ChangePassword', () => {
  it('keeps the button disabled until the two new passwords match', () => {
    show()
    fireEvent.change(screen.getByLabelText(/Current password/), { target: { value: 'old-Password-1' } })
    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: 'New-Password-123' } })
    fireEvent.change(screen.getByLabelText(/Repeat new password/), { target: { value: 'different' } })
    expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled()
    expect(screen.getByText('The two passwords differ')).toBeInTheDocument()
  })

  it('posts the change and confirms it', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    show()
    fireEvent.change(screen.getByLabelText(/Current password/), { target: { value: 'old-Password-1' } })
    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: 'New-Password-123' } })
    fireEvent.change(screen.getByLabelText(/Repeat new password/), { target: { value: 'New-Password-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
    await waitFor(() => expect(screen.getByText(/Your password was changed/)).toBeInTheDocument())
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/password')
    vi.unstubAllGlobals()
  })
})
