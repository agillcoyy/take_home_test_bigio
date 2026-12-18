import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

const SECRET = process.env.AUTH_SECRET ?? 'rahasia-tiket-board-2026'

export type AuthUser = { id: number; name: string; email: string }

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser
        }
    }
}

export function hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex')
    const hash = scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
    const [salt, hash] = stored.split(':')
    if (!salt || !hash) return false
    const derived = scryptSync(password, salt, 64)
    return timingSafeEqual(Buffer.from(hash, 'hex'), derived)
}

export function signToken(user: AuthUser): string {
    const payload = Buffer.from(JSON.stringify(user)).toString('base64url')
    const sig = createHmac('sha256', SECRET).update(payload).digest('base64url')
    return `${payload}.${sig}`
}

export function verifyToken(token: string): AuthUser | null {
    const [payload, sig] = token.split('.')
    if (!payload || !sig) return null
    const expected = createHmac('sha256', SECRET).update(payload).digest('base64url')
    if (sig !== expected) return null
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AuthUser
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization
    const token = header?.startsWith('Bearer ') ? header.slice(7) : null
    const user = token ? verifyToken(token) : null
    if (!user) return res.status(401).json({ message: 'Silakan login terlebih dahulu' })
    req.user = user
    next()
}