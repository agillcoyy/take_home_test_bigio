import type { User } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

export const findAllUsers = () => readDb().users.map(({ passwordHash: _, ...u }) => u)
export const userExists = (id: number) => readDb().users.some((u) => u.id === id)
export const findUserByEmail = (email: string) => readDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase())

export function createUser(data: Pick<User, 'name' | 'email' | 'passwordHash'>): User {
    const db = readDb()
    const user: User = { id: nextId(db.users), ...data }
    db.users.push(user)
    writeDb(db)
    return user
}