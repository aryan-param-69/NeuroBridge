import { Button, Modal, PasswordInput } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { post } from '../api/client'

const POLICY = 'At least 12 characters, with an upper-case letter, a lower-case letter and a digit.'

export default function ChangePassword({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const close = () => { setCurrent(''); setNext(''); setAgain(''); setError(null); setDone(false); onClose() }
  const change = useMutation({
    mutationFn: () => post<void>('/auth/password', { current_password: current, new_password: next }),
    onSuccess: () => { setDone(true); setCurrent(''); setNext(''); setAgain(''); setError(null) },
    onError: (e) => setError((e as Error).message),
  })
  const mismatch = again.length > 0 && next !== again

  return (
    <Modal opened={opened} onClose={close} title="Change your password">
      {done ? (
        <>
          <p>Your password was changed. Other devices were signed out.</p>
          <Button onClick={close}>Close</Button>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (!mismatch) change.mutate() }}>
          <PasswordInput label="Current password" value={current} onChange={(e) => setCurrent(e.currentTarget.value)} required autoComplete="current-password" />
          <PasswordInput label="New password" description={POLICY} mt="sm" value={next} onChange={(e) => setNext(e.currentTarget.value)} required autoComplete="new-password" />
          <PasswordInput label="Repeat new password" mt="sm" value={again} onChange={(e) => setAgain(e.currentTarget.value)} required autoComplete="new-password"
            error={mismatch ? 'The two passwords differ' : undefined} />
          {error && <p role="alert" style={{ color: 'var(--danger, #B42318)' }}>{error}</p>}
          <Button type="submit" mt="md" loading={change.isPending} disabled={!current || !next || next !== again}>Change password</Button>
        </form>
      )}
    </Modal>
  )
}
