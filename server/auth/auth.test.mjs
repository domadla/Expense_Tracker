import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import express from 'express'
import { createAuthApi } from './router.ts'

async function listen(app, t) {
  const server = app.listen(0, '127.0.0.1')
  t.after(() => new Promise(resolve => server.close(resolve)))
  await once(server, 'listening')
  return 'http://127.0.0.1:' + server.address().port
}

test('signup and login through the HTTP API', async t => {
  const upstream = express()
  upstream.use(express.json())
  const calls = []
  upstream.use((request, _response, next) => {
    calls.push({ path: request.originalUrl, email: request.body.email, key: request.get('apikey') })
    next()
  })
  upstream.post('/auth/v1/signup', (request, response) => response.json({ id: 'new-user', email: request.body.email }))
  upstream.post('/auth/v1/token', (request, response) => {
    if (request.body.password !== 'test password') {
      return response.status(400).json({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
    }
    response.json({
      user: { id: 'test-user', email: request.body.email }, expires_in: 3600,
      access_token: 'test-access', refresh_token: 'test-refresh', token_type: 'bearer',
    })
  })
  const authUrl = await listen(upstream, t)
  const url = await listen(createAuthApi({ VITE_SUPABASE_URL: authUrl, VITE_SUPABASE_PUBLISHABLE_KEY: 'test-key' }), t)
  const email = '  Test@Example.com  '
  function post(action, password) {
    return fetch(url + '/api/auth/' + action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
    })
  }

  const weak = await post('signup', 'short')
  assert.equal(weak.status, 400)
  assert.equal(calls.length, 0)

  const signup = await post('signup', 'test password')
  assert.deepEqual(await signup.json(), { state: 'confirm-email' })
  assert.deepEqual(calls[0], { path: '/auth/v1/signup', email: 'test@example.com', key: 'test-key' })

  const denied = await post('login', 'wrong')
  assert.equal(denied.status, 401)
  assert.deepEqual(await denied.json(), { error: 'Email or password is incorrect.' })

  const login = await post('login', 'test password')
  assert.equal(login.status, 200)
  assert.equal(login.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await login.json(), { state: 'signed-in', session: { access_token: 'test-access', refresh_token: 'test-refresh' } })
  assert.equal(calls.at(-1).path, '/auth/v1/token?grant_type=password')
})
