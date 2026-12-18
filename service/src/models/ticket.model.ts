import type { Ticket } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

type NewTicket = Pick<Ticket, 'title' | 'description' | 'priority' | 'assigneeId'>
type TicketChanges = Partial<Pick<Ticket, 'title' | 'description' | 'status' | 'priority' | 'assigneeId'>>

export const findAllTickets = () => readDb().tickets

export const findTicket = (id: number) => readDb().tickets.find((t) => t.id === id)

export function createTicket(data: NewTicket): Ticket {
  const db = readDb()
  const now = new Date().toISOString()
  const ticket: Ticket = { id: nextId(db.tickets), ...data, status: 'New', createdAt: now, updatedAt: now }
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
  db.comments = db.comments.filter((c) => c.ticketId !== id)
  if (index === -1) return false
  db.tickets.splice(index, 1)
  writeDb(db)
  return true
}
