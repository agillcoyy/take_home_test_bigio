import { useState } from 'react'
import { api } from '../../../shared/api'
import type { User } from '../../users/types'
import { NewTicketForm } from '../components/new-ticket-form'
import { TicketCard } from '../components/ticket-card'
import { STATUSES, type Ticket } from '../types'
import type { Route } from './+types/board'

export async function clientLoader() {
  const [tickets, users] = await Promise.all([api<Ticket[]>('/tickets'), api<User[]>('/users')])
  return { tickets, users }
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const { intent, id, ...data } = Object.fromEntries(await request.formData())

  try {
    if (intent === 'create') await api('/tickets', 'POST', { ...data, assigneeId: data.assigneeId ? Number(data.assigneeId) : null })
    if (intent === 'status') await api(`/tickets/${id}/status`, 'PATCH', data)
    if (intent === 'delete') await api(`/tickets/${id}`, 'DELETE')
    return { error: null }
  } catch (error) {
    return { error: (error as Error).message }
  }
}

export default function Board({ loaderData }: Route.ComponentProps) {
  const { tickets, users } = loaderData
  const [assigneeFilter, setAssigneeFilter] = useState<number | null>(null)

  const visibleTickets = assigneeFilter === null ? tickets : tickets.filter((t) => t.assigneeId === assigneeFilter)

  return (
    <>
      <NewTicketForm users={users} />

      <label className='mb-4 max-w-60'>
        Assignee
        <select value={assigneeFilter ?? ''} onChange={(e) => setAssigneeFilter(e.target.value ? Number(e.target.value) : null)}>
          <option value=''>Semua</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>

      <div className='grid grid-cols-[repeat(4,minmax(220px,1fr))] items-start gap-3 overflow-x-auto'>
        {STATUSES.map((status) => {
          const columnTickets = visibleTickets.filter((t) => t.status === status)
          return (
            <section key={status} className='rounded-lg bg-gray-200 p-2.5' aria-label={status}>
              <h2>
                {status} <span className='font-normal text-gray-500'>{columnTickets.length}</span>
              </h2>
              {columnTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} users={users} />
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
