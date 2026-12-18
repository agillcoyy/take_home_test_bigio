import type { Request, Response } from 'express'
import { hashPassword, signToken, verifyPassword } from '../auth.ts'
import { createUser, findUserByEmail } from '../models/user.model.ts'
import { isText } from '../validation.ts'
import { badRequest, created, ok } from '../views/response.ts'

export function register(req: Request, res: Response) {
    const { name, email, password } = req.body ?? {}
    if (!isText(name)) return badRequest(res, 'Nama wajib diisi')
    if (!isText(email) || !email.includes('@')) return badRequest(res, 'Email tidak valid')
    if (typeof password !== 'string' || password.length < 6) return badRequest(res, 'Password minimal 6 karakter')
    if (findUserByEmail(email)) return badRequest(res, 'Email sudah terdaftar')

    const user = createUser({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash: hashPassword(password) })
    const authUser = { id: user.id, name: user.name, email: user.email }
    created(res, { user: authUser, token: signToken(authUser) })
}

export function login(req: Request, res: Response) {
    const { email, password } = req.body ?? {}
    if (!isText(email) || typeof password !== 'string') return badRequest(res, 'Email dan password wajib diisi')

    const user = findUserByEmail(email)
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ message: 'Email atau password salah' })
    }

    const authUser = { id: user.id, name: user.name, email: user.email }
    ok(res, { user: authUser, token: signToken(authUser) })
}

export function me(req: Request, res: Response) {
    ok(res, req.user)
}