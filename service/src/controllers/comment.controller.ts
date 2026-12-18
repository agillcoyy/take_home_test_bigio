import type { Request, Response } from 'express'
import { createComment, findComments } from '../models/comment.model.ts'
import { findTicket } from '../models/ticket.model.ts'
import { isText, parseId } from '../validation.ts'
import { badRequest, created, notFound, ok } from '../views/response.ts'

type Params = { id: string }

export function listComments(req: Request<Params>, res: Response) {
  const ticketId = parseId(req.params.id)
  if (!ticketId) return badRequest(res, 'ID tiket tidak valid')

  if (!findTicket(ticketId)) return notFound(res)
  ok(res, findComments(ticketId))
}

export function storeComment(req: Request<Params>, res: Response) {
  const ticketId = parseId(req.params.id)
  if (!ticketId) return badRequest(res, 'ID tiket tidak valid')

  const { body } = req.body ?? {}
  if (!isText(body)) return badRequest(res, 'Komentar wajib diisi')
  if (!findTicket(ticketId)) return notFound(res)

  created(res, createComment({ ticketId, authorId: req.user!.id, body }))
}