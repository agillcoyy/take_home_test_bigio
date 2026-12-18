import { PRIORITIES, STATUSES, type Priority, type Status } from './types.ts'

export const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
export const isStatus = (value: unknown): value is Status => STATUSES.includes(value as Status)
export const isPriority = (value: unknown): value is Priority => PRIORITIES.includes(value as Priority)
export function parseId(raw: string): number | null {
    const id = Number(raw)
    return Number.isInteger(id) && id > 0 ? id : null
}
