import { Link, useFetcher } from 'react-router'
import type { User } from '../../users/types'
import type { clientAction } from '../pages/board'
import { STATUSES, type Ticket } from '../types'
import { formatLocalDate } from '../../../shared/date'

const PRIORITY_STYLES = {
  Low: 'bg-gray-200 text-gray-700',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-red-100 text-red-800'
}

export function TicketCard({ ticket, users }: { ticket: Ticket; users: User[] }) {
  const fetcher = useFetcher<typeof clientAction>()
  const assignee = users.find((u) => u.id === ticket.assigneeId)

  function changeStatus(status: string) {
    fetcher.submit({ intent: 'status', id: ticket.id, status }, { method: 'post' })
  }

  function remove() {
    if (!window.confirm(`Hapus tiket "${ticket.title}"?`)) return
    fetcher.submit({ intent: 'delete', id: ticket.id }, { method: 'post' })
  }

  return (
    <article className='mb-2 rounded-md border border-gray-200 bg-white p-2.5'>
      <Link to={`/tickets/${ticket.id}`}>{ticket.title}</Link>
      <p className='meta'>
        <span className={`mr-1.5 inline-block rounded px-1.5 ${PRIORITY_STYLES[ticket.priority]}`}>{ticket.priority}</span>
        {assignee?.name ?? 'Belum ada assignee'}
      </p>
      //yg dirubah
      <p className='meta'>Dibuat {formatLocalDate(ticket.createdAt)}</p>
      <div className='flex justify-between gap-2'>
        <select aria-label={`Status ${ticket.title}`} value={ticket.status} onChange={(e) => changeStatus(e.target.value)}>
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <button type='button' className='btn-danger' onClick={remove}>
          Hapus
        </button>
      </div>
      {fetcher.data?.error && <p role='alert'>{fetcher.data.error}</p>}
    </article>
  )
}
