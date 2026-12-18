import { useState } from 'react'
import type { User } from '../../users/types'
import { NewTicketForm } from '../components/new-ticket-form'
import { TicketCard } from '../components/ticket-card'
import { STATUSES, type Ticket } from '../types'
import type { Route } from './+types/board'
import { api, getCurrentUser } from '../../../shared/api'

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
  const [searchQuery, setSearchQuery] = useState('')
  const currentUser = getCurrentUser()

  const query = searchQuery.trim().toLowerCase()
  const visibleTickets = tickets.filter((t) => {
    const matchAssignee = assigneeFilter === null || t.assigneeId === assigneeFilter
    const matchSearch =
      !query ||
      t.title.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query) ||
      `#${t.id}`.includes(query)
    return matchAssignee && matchSearch
  })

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

      <div className='mb-4 flex flex-wrap gap-3'>
        <label className='max-w-72 flex-1'>
          Cari tiket
          <input
            type='search'
            placeholder='Cari judul, deskripsi, atau #id...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>

        {currentUser && (
          <button
            type='button'
            className='btn-secondary self-end'
            onClick={() => setAssigneeFilter(assigneeFilter === currentUser.id ? null : currentUser.id)}
          >
            {assigneeFilter === currentUser.id ? 'Tampilkan Semua' : 'Tiket Saya'}
          </button>
        )}
      </div>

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
