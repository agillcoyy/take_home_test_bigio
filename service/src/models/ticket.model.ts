import type { Ticket } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

type NewTicket = Pick<Ticket, 'title' | 'description' | 'priority' | 'assigneeId'>
type TicketChanges = Partial<Pick<Ticket, 'title' | 'description' | 'status' | 'priority' | 'assigneeId'>>

export const findAllTickets = () => readDb().tickets

export const findTicket = (id: number) => readDb().tickets.find((t) => t.id === id)

export function createTicket(data: NewTicket): Ticket {
  const db = readDb()
  const now = new Date().toISOString()
  const id = Math.max(db.lastTicketId ?? 0, ...db.tickets.map((t) => t.id)) + 1
  db.lastTicketId = id
  const ticket: Ticket = { id, ...data, status: 'New', createdAt: now, updatedAt: now }
  db.tickets.push(ticket)
  writeDb(db)
  return ticket
}

export function updateTicket(id: number, changes: TicketChanges): Ticket | undefined {
  const db = readDb()
  const ticket = db.tickets.find((t) => t.id === id)
  if (!ticket) return undefined
  Object.assign(ticket, changes, { updatedAt: new Date().toISOString() })
  writeDb(db)
  return ticket
}

//letak kesalahan
export function deleteTicket(id: number): boolean {
  const db = readDb()
  const index = db.tickets.findIndex((t) => t.id === id)
  if (index === -1) return false
  db.lastTicketId = Math.max(db.lastTicketId ?? 0, id)
  db.tickets.splice(index, 1)
  db.comments = db.comments.filter((c) => c.ticketId !== id)
  writeDb(db)
  return true
}

export function pickLeastLoadedAssignee(): number | null {
  const db = readDb()
  if (db.users.length === 0) return null

  const activeCounts = new Map<number, number>(db.users.map((u) => [u.id, 0]))
  for (const ticket of db.tickets) {
    if (ticket.status !== 'Done' && ticket.assigneeId !== null) {
      activeCounts.set(ticket.assigneeId, (activeCounts.get(ticket.assigneeId) ?? 0) + 1)
    }
  }

  let bestUserId = db.users[0].id
  let minCount = activeCounts.get(bestUserId) ?? 0
  for (const user of db.users) {
    const count = activeCounts.get(user.id) ?? 0
    if (count < minCount) {
      minCount = count
      bestUserId = user.id
    }
  }
  return bestUserId
}
