import type { User } from '../modules/users/types'

const TOKEN_KEY = 'tiket_token'
const USER_KEY = 'tiket_user'

export function getToken(): string | null {
  return typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(USER_KEY)
  return raw ? (JSON.parse(raw) as User) : null
}

export function setAuth(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// Semua akses data ke service lewat fungsi ini.
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  })

  if (response.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('Silakan login terlebih dahulu')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message ?? 'Tidak dapat menghubungi service')
  }

  return response.status === 204 ? (undefined as T) : response.json()
}