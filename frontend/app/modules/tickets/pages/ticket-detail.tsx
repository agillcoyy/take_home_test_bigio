import { Link } from 'react-router'
import { api } from '../../../shared/api'
import { CommentSection } from '../../comments/components/comment-section'
import type { Comment } from '../../comments/types'
import type { User } from '../../users/types'
import { EditTicketForm } from '../components/edit-ticket-form'
import type { Ticket } from '../types'
import type { Route } from './+types/ticket-detail'
import { formatLocalDate } from '../../../shared/date'

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [ticket, comments, users] = await Promise.all([api<Ticket>(`/tickets/${params.id}`), api<Comment[]>(`/tickets/${params.id}/comments`), api<User[]>('/users')])
  return { ticket, comments, users }
}

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { intent, ...data } = await request.json()

  try {
    if (intent === 'update') {
      const ticket = await api<Ticket>(`/tickets/${params.id}`, 'PUT', data.ticket)
      return { ticket, error: null }
    }
    await api(`/tickets/${params.id}/comments`, 'POST', data)
    return { ticket: null, error: null }
  } catch (error) {
    return { ticket: null, error: (error as Error).message }
  }
}

export default function TicketDetail({ loaderData }: Route.ComponentProps) {
  const { ticket, comments, users } = loaderData

  return (
    <div className='mx-auto max-w-2xl'>
      <Link to='/'>← Kembali ke papan</Link>
      <p className='meta'>
        Tiket #{ticket.id} · Dibuat {formatLocalDate(ticket.createdAt)} · Diperbarui {formatLocalDate(ticket.updatedAt)}
      </p>

      <EditTicketForm key={ticket.id} initialTicket={ticket} users={users} />

      <CommentSection ticketId={ticket.id} comments={comments} users={users} />
    </div>
  )
}
