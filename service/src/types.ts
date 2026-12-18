export const STATUSES = ['New', 'In Progress', 'Waiting for User', 'Done'] as const
export const PRIORITIES = ['Low', 'Medium', 'High'] as const

export type Status = (typeof STATUSES)[number]
export type Priority = (typeof PRIORITIES)[number]

export type User = {
  id: number
  name: string
  email: string
  passwordHash?: string
}

export type Ticket = {
  id: number
  title: string
  description: string
  status: Status
  priority: Priority
  assigneeId: number | null
  createdAt: string
  updatedAt: string
}

export type Comment = {
  id: number
  ticketId: number
  authorId: number
  body: string
  createdAt: string
}

export type Database = {
  users: User[]
  tickets: Ticket[]
  comments: Comment[]
  lastTicketId?: number
}
