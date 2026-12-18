import { Router } from 'express'
import { requireAuth } from '../auth.ts'
import { login, me, register } from '../controllers/auth.controller.ts'

export const authRouter = Router()

authRouter.post('/register', register)
authRouter.post('/login', login)
authRouter.get('/me', requireAuth, me)