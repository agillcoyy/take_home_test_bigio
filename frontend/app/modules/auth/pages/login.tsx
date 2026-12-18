import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, setAuth } from '../../../shared/api'
import type { User } from '../../users/types'

export default function Login() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function submit(e: FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            const res = await api<{ token: string; user: User }>('/auth/login', 'POST', { email, password })
            setAuth(res.token, res.user)
            navigate('/')
        } catch (err) {
            setError((err as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='mx-auto mt-10 max-w-sm rounded-lg border border-gray-200 bg-white p-6'>
            <h1 className='mb-4 text-xl font-bold'>Login Ticket Board</h1>
            <form className='grid gap-3' onSubmit={submit}>
                <label>
                    Email
                    <input type='email' required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                    Password
                    <input type='password' required value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                {error && <p role='alert'>{error}</p>}
                <button disabled={loading}>{loading ? 'Memproses...' : 'Login'}</button>
            </form>
            <p className='mt-3 text-sm text-gray-600'>
                Belum punya akun? <Link to='/register'>Daftar di sini</Link>
            </p>
        </div>
    )
}