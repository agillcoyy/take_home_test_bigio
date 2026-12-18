import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, setAuth } from '../../../shared/api'
import type { User } from '../../users/types'

export default function Register() {
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function submit(e: FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            const res = await api<{ token: string; user: User }>('/auth/register', 'POST', { name, email, password })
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
            <h1 className='mb-4 text-xl font-bold'>Daftar Akun Support</h1>
            <form className='grid gap-3' onSubmit={submit}>
                <label>
                    Nama
                    <input required value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                    Email
                    <input type='email' required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                    Password (min. 6 karakter)
                    <input type='password' minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                {error && <p role='alert'>{error}</p>}
                <button disabled={loading}>{loading ? 'Memproses...' : 'Daftar'}</button>
            </form>
            <p className='mt-3 text-sm text-gray-600'>
                Sudah punya akun? <Link to='/login'>Login di sini</Link>
            </p>
        </div>
    )
}