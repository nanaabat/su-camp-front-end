import { housePayload } from '../lib/format.js'

export class ApiError extends Error {
  constructor(message, { status, code, data } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status ?? 0
    this.code = code || ''
    this.data = data
  }
}

function messageFrom(data, fallback) {
  if (!data) return fallback
  if (typeof data === 'string' && data) return data
  const error = typeof data.error === 'string' ? data.error : ''
  const details = Array.isArray(data.details) ? data.details.filter(item => typeof item === 'string' && item) : []
  if (error && details.length) return `${error}: ${details.join(' ')}`
  if (error) return error
  if (typeof data.message === 'string' && data.message) return data.message
  return fallback
}

function looksLikeAttendee(data) {
  return Boolean(data && typeof data === 'object' && (data._id || data.id) && data.name)
}

export function normalizeAttendee(raw) {
  if (!looksLikeAttendee(raw)) return null
  let house = null
  if (raw.house && typeof raw.house === 'object' && (raw.house._id || raw.house.name)) {
    house = {
      _id: String(raw.house._id || raw.house.id || ''),
      name: raw.house.name || '',
      gender: raw.house.gender || [],
      max_capacity: Number(raw.house.max_capacity) || 0,
      sample: Boolean(raw.house.sample)
    }
  } else if (raw.house) {
    house = { _id: String(raw.house), name: '', gender: [], max_capacity: 0, sample: false }
  }
  const assignment = raw.assignment && raw.assignment.score != null
    ? {
      score: raw.assignment.score,
      age: raw.assignment.age,
      education: raw.assignment.education,
      hobbies: raw.assignment.hobbies
    }
    : null
  return {
    _id: String(raw._id || raw.id || ''),
    name: raw.name || 'Unnamed camper',
    age: Number(raw.age),
    gender: raw.gender,
    education: raw.education || 'none',
    hobbies: Array.isArray(raw.hobbies) ? raw.hobbies.filter(Boolean) : [],
    sample: Boolean(raw.sample),
    house,
    assignment
  }
}

export function normalizeHouse(raw) {
  if (!raw || typeof raw !== 'object' || !raw.name) return null
  const occupants = Array.isArray(raw.occupants)
    ? raw.occupants.map(item => {
      if (!item || typeof item !== 'object' || !item.name) return null
      const person = normalizeAttendee({ ...item, house: null })
      return person ? { ...person, house: null } : null
    }).filter(Boolean)
    : []
  return {
    _id: String(raw._id || raw.id || ''),
    name: raw.name,
    gender: Array.isArray(raw.gender) ? raw.gender : (raw.gender ? [raw.gender] : []),
    max_capacity: Number(raw.max_capacity) || 0,
    sample: Boolean(raw.sample),
    occupants
  }
}

function unwrapHouses(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.houses)) return data.houses
  return []
}

export function createHttpApi({ baseUrl, fetchImpl = fetch, getToken = () => '' } = {}) {
  const root = String(baseUrl || '').replace(/\/+$/, '')

  async function request(method, path, body, { auth = false } = {}) {
    const headers = { Accept: 'application/json' }
    if (auth) {
      const token = getToken()
      if (!token) {
        throw new ApiError('Admin token required', { status: 401 })
      }
      headers.Authorization = `Bearer ${token}`
    }
    const init = { method, headers }
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
    let response
    try {
      response = await fetchImpl(`${root}${path}`, init)
    } catch {
      throw new ApiError(`Could not reach the camp API at ${root}.`)
    }
    const text = await response.text()
    let data = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = { error: text }
      }
    }
    if (!response.ok) {
      throw new ApiError(messageFrom(data, response.statusText || 'Request failed'), {
        status: response.status,
        data
      })
    }
    return data
  }

  return {
    mode: 'http',
    async listHouses() {
      const data = await request('GET', '/houses')
      return unwrapHouses(data).map(normalizeHouse).filter(Boolean)
    },
    async getHouse(id) {
      const data = await request('GET', `/house?house_id=${encodeURIComponent(id)}`)
      return normalizeHouse(data)
    },
    async createHouse(input) {
      const data = await request('POST', '/house', housePayload(input), { auth: true })
      return normalizeHouse(data)
    },
    async updateHouse(id, input) {
      const data = await request('PATCH', `/house/${encodeURIComponent(id)}`, housePayload(input), { auth: true })
      return normalizeHouse(data)
    },
    async deleteHouse(id) {
      await request('DELETE', `/house/${encodeURIComponent(id)}`, undefined, { auth: true })
      return { ok: true }
    },
    async signup(input) {
      const created = await request('POST', '/attendees', {
        name: String(input.name || '').trim(),
        age: Number(input.age),
        gender: input.gender,
        education: input.education,
        hobbies: input.hobbies || []
      })
      const attendee = normalizeAttendee(created)
      if (!attendee) throw new ApiError('The camp API returned an unexpected signup response.')
      const house = created?.house && typeof created.house === 'object'
        ? normalizeHouse({ ...created.house, occupants: created.house.occupants || [] })
        : null
      return { attendee, house }
    },
    async getAttendee(id) {
      const data = await request('GET', `/attendees/${encodeURIComponent(id)}`)
      return normalizeAttendee(data)
    },
    async listAttendees() {
      const data = await request('GET', '/attendees', undefined, { auth: true })
      const attendees = (Array.isArray(data) ? data : []).map(normalizeAttendee).filter(Boolean)
      return { attendees, partial: false }
    },
    async reassignAttendee(id) {
      const data = await request('POST', `/attendees/${encodeURIComponent(id)}/reassign`, {}, { auth: true })
      return normalizeAttendee(data)
    },
    async login(username, password) {
      const data = await request('POST', '/admin/login', {
        username: String(username || '').trim(),
        password
      })
      if (!data?.token) throw new ApiError('The server did not return a session token.')
      return {
        username: data.admin?.username || String(username || '').trim(),
        token: data.token,
        tokenType: data.token_type || 'Bearer',
        expiresIn: data.expires_in,
        demo: false
      }
    }
  }
}
