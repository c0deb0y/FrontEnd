import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStudent } from '../src/api/students.ts'

const student = {
  firstName: 'Alex',
  lastName: 'Student',
  department: 'Computer Science',
  dateOfBirth: null,
}

test('posts all fields as JSON and preserves the selected local calendar date', async (t) => {
  const originalTimezone = process.env.TZ
  process.env.TZ = 'Europe/Athens'
  t.after(() => {
    if (originalTimezone === undefined) delete process.env.TZ
    else process.env.TZ = originalTimezone
  })
  let request
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    request = { url, options }
    return new Response(null, { status: 201 })
  })

  await createStudent({ ...student, dateOfBirth: new Date(2000, 0, 2) })

  assert.equal(request.url, 'http://localhost:3000/api/v1/students')
  assert.equal(request.options.method, 'POST')
  assert.equal(request.options.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(request.options.body), { ...student, dateOfBirth: '2000-01-02' })
})

test('sends an unselected date as null', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(JSON.parse(options.body).dateOfBirth, null)
    return new Response(null, { status: 204 })
  })
  await createStudent(student)
})

for (const status of [200, 201, 204, 299]) {
  test(`accepts HTTP ${status} without requiring a response body`, async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response(null, { status }))
    await assert.doesNotReject(createStudent(student))
  })
}

for (const status of [300, 400, 422, 500]) {
  test(`reports HTTP ${status} as a failure`, async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response(null, { status }))
    await assert.rejects(createStudent(student), new RegExp(`HTTP ${status}`))
  })
}

test('propagates connection errors for the failure toast', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Failed to fetch')
  })
  await assert.rejects(createStudent(student), /Failed to fetch/)
})
