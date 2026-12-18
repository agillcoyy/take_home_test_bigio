import express, { type NextFunction, type Request, type Response } from 'express'
import { ticketsRouter } from './routes/tickets.ts'
import { usersRouter } from './routes/users.ts'
import { failure } from './views/response.ts'
import { authRouter } from './routes/auth.ts'
import { requireAuth } from './auth.ts'

export const app = express()

app.use(express.json())
app.use('/auth', authRouter)
app.use('/users', requireAuth, usersRouter)
app.use('/tickets', requireAuth, ticketsRouter)

app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = error.status ?? 500
  if (status === 500) console.error(error)
  failure(res, status, status === 500 ? 'Terjadi kesalahan pada server' : error.message)
})
