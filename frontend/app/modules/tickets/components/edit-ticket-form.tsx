import { useEffect, useState, type FormEvent } from 'react'
import { useFetcher } from 'react-router'
import type { User } from '../../users/types'
import type { clientAction } from '../pages/ticket-detail'
import { PRIORITIES, type Priority, type Ticket } from '../types'

export function EditTicketForm({ initialTicket, users }: { initialTicket: Ticket; users: User[] }) {
  const fetcher = useFetcher<typeof clientAction>()
  const [ticket, setTicket] = useState(initialTicket)

  useEffect(() => {
    if (fetcher.data?.ticket) setTicket(fetcher.data.ticket)
  }, [fetcher.data])

  function save(event: FormEvent) {
    event.preventDefault()
    const { title, description, priority, assigneeId } = ticket
    fetcher.submit({ intent: 'update', ticket: { title, description, priority, assigneeId } }, { method: 'post', encType: 'application/json' })
  }

  return (
    <form className='panel grid gap-3' onSubmit={save}>
      <label>
        Judul
        <input value={ticket.title} required pattern='.*\S.*' onChange={(e) => setTicket({ ...ticket, title: e.target.value })} />
      </label>
      <label>
        Deskripsi
        <textarea rows={4} value={ticket.description} onChange={(e) => setTicket({ ...ticket, description: e.target.value })} />
      </label>
      <label>
        Priority
        <select value={ticket.priority} onChange={(e) => setTicket({ ...ticket, priority: e.target.value as Priority })}>
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </label>
      <label>
        Assignee
        <select value={ticket.assigneeId ?? ''} onChange={(e) => setTicket({ ...ticket, assigneeId: e.target.value ? Number(e.target.value) : null })}>
          <option value=''>Belum ditentukan</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>
      <button disabled={fetcher.state !== 'idle'}>Simpan</button>
      {fetcher.state === 'idle' && fetcher.data?.ticket && <p role='status'>Perubahan tersimpan.</p>}
      {fetcher.data?.error && <p role='alert'>{fetcher.data.error}</p>}
    </form>
  )
}
