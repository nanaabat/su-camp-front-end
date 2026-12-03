import { describe, expect, it } from 'vitest'
import { ApiError, createHttpApi } from './http.js'

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' }
  })
}

function install(routes) {
  const calls = []
  const fetchImpl = async (url, options = {}) => {
    const parsed = new URL(url)
    const method = options.method || 'GET'
    calls.push({
      method,
      path: parsed.pathname,
      body: options.body ? JSON.parse(options.body) : null,
      authorization: options.headers?.Authorization || ''
    })
    const route = routes[`${method} ${parsed.pathname}`]
    if (!route) return jsonResponse({ error: 'Not found' }, 404)
    const result = await route({ body: calls.at(-1).body })
    if (result.status === 204) return new Response(null, { status: 204 })
    return jsonResponse(result.data ?? null, result.status || 200)
  }
  return { fetchImpl, calls }
}

describe('camp HTTP client', () => {
  it('creates a house with the gender pair and a bearer token', async () => {
    const { fetchImpl, calls } = install({
      'POST /house': () => ({
        status: 201,
        data: {
          _id: 'h2',
          name: 'Hill Tent',
          gender: ['m', 'male'],
          max_capacity: 3,
          sample: false,
          occupants: []
        }
      })
    })
    const api = createHttpApi({
      baseUrl: 'http://camp.test/',
      fetchImpl,
      getToken: () => 'office-token'
    })
    const created = await api.createHouse({ name: 'Hill Tent', gender: 'm', max_capacity: 3 })
    expect(created.name).toBe('Hill Tent')
    expect(calls[0].authorization).toBe('Bearer office-token')
    expect(calls[0].body).toEqual({
      name: 'Hill Tent',
      gender: ['m', 'male'],
      max_capacity: 3
    })
  })

  it('refuses a house edit when there is no admin token', async () => {
    const api = createHttpApi({
      baseUrl: 'http://camp.test',
      fetchImpl: async () => {
        throw new Error('should not be called')
      },
      getToken: () => ''
    })
    await expect(api.createHouse({ name: 'Hill Tent', gender: 'm', max_capacity: 3 })).rejects.toMatchObject({
      status: 401,
      message: 'Admin token required'
    })
  })

  it('reads the nested house and assignment from signup and stays public', async () => {
    const { fetchImpl, calls } = install({
      'POST /attendees': () => ({
        status: 201,
        data: {
          _id: 'u9',
          name: 'Afia Mensah',
          age: 12,
          gender: 'f',
          education: 'up',
          hobbies: ['choir'],
          sample: false,
          house: {
            _id: 'h1',
            name: 'Baobab Lodge',
            gender: ['f', 'female'],
            max_capacity: 8,
            sample: false
          },
          assignment: { score: 82, age: 0.9, education: 1, hobbies: 0.5 }
        }
      })
    })
    const api = createHttpApi({ baseUrl: 'http://camp.test', fetchImpl, getToken: () => 'not-sent' })
    const result = await api.signup({
      name: 'Afia Mensah',
      age: 12,
      gender: 'f',
      education: 'up',
      hobbies: ['choir']
    })
    expect(result.house.name).toBe('Baobab Lodge')
    expect(result.attendee.assignment.score).toBe(82)
    expect(calls[0].authorization).toBe('')
    expect(calls[0].path).toBe('/attendees')
  })

  it('surfaces a 409 when no bed is free and joins validation details', async () => {
    const full = createHttpApi({
      baseUrl: 'http://camp.test',
      fetchImpl: async () => jsonResponse({ error: 'No house has room for this attendee' }, 409)
    })
    await expect(full.signup({
      name: 'Ama',
      age: 15,
      gender: 'f',
      education: 'shs',
      hobbies: []
    })).rejects.toMatchObject({ status: 409, message: 'No house has room for this attendee' })

    const invalid = createHttpApi({
      baseUrl: 'http://camp.test',
      fetchImpl: async () => jsonResponse({
        error: 'Invalid attendee',
        details: ['age must be an integer from 1 to 120']
      }, 400)
    })
    await expect(invalid.signup({ name: 'Ama', age: 0, gender: 'f', education: 'shs', hobbies: [] }))
      .rejects.toThrow('Invalid attendee: age must be an integer from 1 to 120')
  })

  it('reads the admin login token and rejects a bad password', async () => {
    const { fetchImpl } = install({
      'POST /admin/login': () => ({
        data: {
          token: 'jwt',
          token_type: 'Bearer',
          expires_in: 43200,
          admin: { username: 'admin' }
        }
      })
    })
    const api = createHttpApi({ baseUrl: 'http://camp.test', fetchImpl })
    const session = await api.login('Admin', 'secret')
    expect(session).toMatchObject({ token: 'jwt', tokenType: 'Bearer', expiresIn: 43200, username: 'admin' })

    const denied = createHttpApi({
      baseUrl: 'http://camp.test',
      fetchImpl: async () => jsonResponse({ error: 'Invalid username or password' }, 401)
    })
    await expect(denied.login('admin', 'nope')).rejects.toBeInstanceOf(ApiError)
    await expect(denied.login('admin', 'nope')).rejects.toThrow('Invalid username or password')
  })

  it('patches and deletes a house by id with the bearer token', async () => {
    const { fetchImpl, calls } = install({
      'PATCH /house/h1': () => ({
        data: { _id: 'h1', name: 'Cedar Hall', gender: ['m', 'male'], max_capacity: 12, occupants: [], sample: false }
      }),
      'DELETE /house/h9': () => ({ status: 204 })
    })
    const api = createHttpApi({
      baseUrl: 'http://camp.test',
      fetchImpl,
      getToken: () => 'office-token'
    })
    const updated = await api.updateHouse('h1', { name: 'Cedar Hall', gender: 'm', max_capacity: 12 })
    expect(updated.max_capacity).toBe(12)
    await api.deleteHouse('h9')
    expect(calls.map(call => `${call.method} ${call.path}`)).toEqual([
      'PATCH /house/h1',
      'DELETE /house/h9'
    ])
    expect(calls.every(call => call.authorization === 'Bearer office-token')).toBe(true)
  })
})
