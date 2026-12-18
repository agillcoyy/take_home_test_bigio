import { isRouteErrorResponse, Link, Links, Meta, Outlet, Scripts, ScrollRestoration, useNavigate } from 'react-router'
import type { Route } from './+types/root'
import './app.css'
import { getCurrentUser, clearAuth } from './shared/api'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='id'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <title>Ticket Board</title>
        <link rel='icon' href='data:,' />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  const user = getCurrentUser()
  const navigate = useNavigate()

  function logout() {
    clearAuth()
    navigate('/login')
  }

  return (
    <>
      <header className='bg-gray-800 px-5 py-3'>
        <Link to='/' className='font-semibold text-white no-underline'>
          Ticket Board
        </Link>
      </header>
      <main className='p-5'>
        {user && (
          <div className='mb-4 flex items-center justify-between border-b border-gray-200 pb-2 text-sm'>
            <span>Login sebagai <strong>{user.name}</strong></span>
            <button type='button' className='btn-secondary' onClick={logout}>Logout</button>
          </div>
        )}
        <Outlet />
      </main>
    </>
  )
}

