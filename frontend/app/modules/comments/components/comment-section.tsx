import type { User } from '../../users/types'
import type { Comment } from '../types'
import { CommentForm } from './comment-form'
import { formatLocalDate } from '../../../shared/date'

export function CommentSection({ ticketId, comments, users }: { ticketId: number; comments: Comment[]; users: User[] }) {
  return (
    <section className='panel'>
      <h2>Komentar</h2>
      {comments.length === 0 && <p className='meta'>Belum ada komentar.</p>}
      {comments.map((comment) => (
        <article key={comment.id} className='border-t border-gray-200 py-2'>
          <p className='meta'>
            <strong>{users.find((u) => u.id === comment.authorId)?.name}</strong> · {formatLocalDate(comment.createdAt)}
          </p>
          <p>{comment.body}</p>
        </article>
      ))}
      <CommentForm key={ticketId} users={users} />
    </section>
  )
}
