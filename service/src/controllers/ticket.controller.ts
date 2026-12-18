import type { Request, Response } from 'express'
import { createTicket, deleteTicket, findAllTickets, findTicket, pickLeastLoadedAssignee, updateTicket } from '../models/ticket.model.ts'
import { userExists } from '../models/user.model.ts'
import { isPriority, isStatus, isText, parseId } from '../validation.ts'
import { badRequest, created, noContent, notFound, ok } from '../views/response.ts'

type Params = { id: string }

export function listTickets(_req: Request, res: Response) {
  ok(res, findAllTickets())
}

export function showTicket(req: Request<Params>, res: Response) {
  const id = parseId(req.params.id)
  if (!id) return badRequest(res, 'ID tiket tidak valid')

  const ticket = findTicket(id)
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function storeTicket(req: Request, res: Response) {
  const { title, description = '', priority, assigneeId = null } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')
  if (assigneeId !== null && (typeof assigneeId !== 'number' || !userExists(assigneeId)))
    return badRequest(res, 'Assignee tidak valid')

  const finalAssigneeId = assigneeId ?? pickLeastLoadedAssignee()
  created(res, createTicket({ title, description, priority, assigneeId: finalAssigneeId }))
}

export function replaceTicket(req: Request<Params>, res: Response) {
  const id = parseId(req.params.id)
  if (!id) return badRequest(res, 'ID tiket tidak valid')

  const { title, description, status, priority, assigneeId = null } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (status !== undefined && !isStatus(status)) return badRequest(res, 'Status tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')
  if (assigneeId !== null && (typeof assigneeId !== 'number' || !userExists(assigneeId)))
    return badRequest(res, 'Assignee tidak valid')

  const changes = { title, description, priority, assigneeId, ...(status !== undefined ? { status } : {}) }
  const ticket = updateTicket(id, changes)
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function moveTicket(req: Request<Params>, res: Response) {
  const id = parseId(req.params.id)
  if (!id) return badRequest(res, 'ID tiket tidak valid')

  const { status } = req.body ?? {}
  if (!isStatus(status)) return badRequest(res, 'Status tidak valid')

  const ticket = updateTicket(id, { status })
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function destroyTicket(req: Request<Params>, res: Response) {
  const id = parseId(req.params.id)
  if (!id) return badRequest(res, 'ID tiket tidak valid')

  if (!deleteTicket(id)) return notFound(res)
  noContent(res)
}