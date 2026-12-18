import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

const dir = mkdtempSync(join(tmpdir(), 'tiket-'))
process.env.DB_FILE = join(dir, 'db.json')

let baseUrl: string
let token: string
let close: () => void

const post = (path: string, body: object, authToken?: string) =>
  fetch(baseUrl + path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(authToken ? { authorization: `Bearer ${authToken}` } : {})
    },
    body: JSON.stringify(body)
  })

before(async () => {
  // Diimpor setelah DB_FILE diatur supaya tes tidak mengubah data lokal.
  const { app } = await import('../src/app.ts')
  const server = app.listen(0)
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`
  close = () => server.close()

  const loginRes = await post('/auth/login', { email: 'andi@contoh.test', password: 'password123' })
  const data = (await loginRes.json()) as { token: string }
  token = data.token
})

after(() => {
  close()
  rmSync(dir, { recursive: true, force: true })
})

test('GET /tickets tanpa login ditolak 401', async () => {
  const res = await fetch(`${baseUrl}/tickets`)
  assert.equal(res.status, 401)
})

test('GET /tickets mengembalikan data seed', async () => {
  const res = await fetch(`${baseUrl}/tickets`, { headers: { authorization: `Bearer ${token}` } })
  assert.equal(res.status, 200)
  assert.equal(((await res.json()) as unknown[]).length, 15)
})

test('POST /tickets membuat tiket berstatus New', async () => {
  const res = await post('/tickets', { title: 'Keyboard rusak', description: '', priority: 'Medium' }, token)
  assert.equal(res.status, 201)
  const ticket = (await res.json()) as { status: string; title: string }
  assert.equal(ticket.status, 'New')
  assert.equal(ticket.title, 'Keyboard rusak')
})

test('POST /tickets/:id/comments menolak komentar kosong', async () => {
  const res = await post('/tickets/1/comments', { body: '   ' }, token)
  assert.equal(res.status, 400)
})