import { createServer } from 'node:http'
import { assignmentBreakdown, NO_BED_MESSAGE, rankHouses } from '../src/lib/assignment.js'
import { genderKey } from '../src/lib/format.js'
import { DEMO_ADMIN } from '../src/demo/sample.js'

const port = Number(process.env.PORT || 3000)
const token = 'local-mock-token'

const houses = [
  {
    _id: 'h_baobab',
    name: 'Baobab Lodge',
    gender: ['f', 'female'],
    max_capacity: 2,
    sample: false,
    occupants: []
  },
  {
    _id: 'h_cedar',
    name: 'Cedar Hall',
    gender: ['m', 'male'],
    max_capacity: 4,
    sample: false,
    occupants: []
  }
]

const users = []

function send(res, status, data) {
  const body = data === undefined ? '' : JSON.stringify(data)
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'x-api-version': '1'
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', chunk => chunks.push(chunk))
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8')
      if (!text) return resolve({})
      try {
        resolve(JSON.parse(text))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function publicUser(user, { withHouse = true } = {}) {
  const body = {
    _id: user._id,
    name: user.name,
    age: user.age,
    gender: user.gender,
    education: user.education,
    hobbies: user.hobbies,
    sample: false
  }
  if (user.assignment) body.assignment = user.assignment
  if (withHouse) {
    const house = houses.find(item => item._id === user.house)
    body.house = house
      ? {
        _id: house._id,
        name: house.name,
        gender: house.gender,
        max_capacity: house.max_capacity,
        sample: false
      }
      : null
  }
  return body
}

function houseView(house) {
  return {
    _id: house._id,
    name: house.name,
    gender: house.gender,
    max_capacity: house.max_capacity,
    sample: false,
    occupants: house.occupants
      .map(id => users.find(user => user._id === id))
      .filter(Boolean)
      .map(user => publicUser(user, { withHouse: false }))
  }
}

function housesForRules() {
  return houses.map(house => ({
    ...house,
    occupants: house.occupants
      .map(id => users.find(user => user._id === id))
      .filter(Boolean)
  }))
}

function authorized(req) {
  const header = req.headers.authorization || ''
  return header === `Bearer ${token}`
}

function requireToken(req, res) {
  if (authorized(req)) return true
  send(res, 401, { error: headerMessage(req) })
  return false
}

function headerMessage(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ') || !header.slice('Bearer '.length).trim()) {
    return 'Admin token required'
  }
  return 'Invalid or expired admin token'
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  if (req.method === 'OPTIONS') return send(res, 204)

  try {
    if (req.method === 'GET' && url.pathname === '/houses') {
      return send(res, 200, houses.map(houseView))
    }

    if (req.method === 'GET' && url.pathname === '/house') {
      const house = houses.find(item => item._id === url.searchParams.get('house_id'))
      if (!house) return send(res, 404, { error: 'House not found' })
      return send(res, 200, houseView(house))
    }

    if (req.method === 'POST' && url.pathname === '/house') {
      if (!requireToken(req, res)) return
      const body = await readBody(req)
      const house = {
        _id: `h_${Date.now().toString(36)}`,
        name: body.name,
        gender: body.gender,
        max_capacity: Number(body.max_capacity),
        sample: false,
        occupants: []
      }
      houses.push(house)
      return send(res, 201, houseView(house))
    }

    const houseEdit = url.pathname.match(/^\/house\/([^/]+)$/)
    if (houseEdit && (req.method === 'PATCH' || req.method === 'DELETE')) {
      if (!requireToken(req, res)) return
      const house = houses.find(item => item._id === decodeURIComponent(houseEdit[1]))
      if (!house) return send(res, 404, { error: 'House not found' })
      if (req.method === 'DELETE') {
        if (house.occupants.length > 0) return send(res, 409, { error: 'house still has occupants' })
        houses.splice(houses.indexOf(house), 1)
        return send(res, 204)
      }
      const body = await readBody(req)
      if (Number(body.max_capacity) < house.occupants.length) {
        return send(res, 409, { error: 'max_capacity cannot be lower than the current number of occupants' })
      }
      if (body.gender && house.occupants.length > 0 && genderKey(body.gender) !== genderKey(house.gender)) {
        return send(res, 409, { error: 'gender cannot change while the house has occupants' })
      }
      house.name = body.name ?? house.name
      house.gender = body.gender ?? house.gender
      house.max_capacity = Number(body.max_capacity ?? house.max_capacity)
      return send(res, 200, houseView(house))
    }

    if (req.method === 'POST' && (url.pathname === '/attendees' || url.pathname === '/user')) {
      const body = await readBody(req)
      const user = {
        _id: `u_${Date.now().toString(36)}`,
        name: body.name,
        age: Number(body.age),
        gender: genderKey(body.gender) || body.gender,
        education: body.education || 'none',
        hobbies: Array.isArray(body.hobbies) ? body.hobbies : [],
        house: null
      }
      const ranked = rankHouses(user, housesForRules())
      if (!ranked.length) return send(res, 409, { error: NO_BED_MESSAGE })
      const best = ranked[0]
      user.house = best.house._id
      user.assignment = assignmentBreakdown(best)
      houses.find(item => item._id === best.house._id)?.occupants.push(user._id)
      users.push(user)
      return send(res, 201, publicUser(user))
    }

    if (req.method === 'GET' && url.pathname === '/attendees') {
      if (!requireToken(req, res)) return
      const list = users
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(user => publicUser(user))
      return send(res, 200, list)
    }

    const attendeeGet = url.pathname.match(/^\/attendees\/([^/]+)$/)
    if (req.method === 'GET' && attendeeGet) {
      const user = users.find(item => item._id === decodeURIComponent(attendeeGet[1]))
      if (!user) return send(res, 404, { error: 'Attendee not found' })
      return send(res, 200, publicUser(user))
    }

    if (req.method === 'GET' && url.pathname === '/user') {
      const user = users.find(item => item._id === url.searchParams.get('user_id'))
      if (!user) return send(res, 404, { error: 'Attendee not found' })
      return send(res, 200, publicUser(user))
    }

    const reassign = url.pathname.match(/^\/attendees\/([^/]+)\/reassign$/)
    if (req.method === 'POST' && reassign) {
      if (!requireToken(req, res)) return
      const user = users.find(item => item._id === decodeURIComponent(reassign[1]))
      if (!user) return send(res, 404, { error: 'Attendee not found' })
      const previous = user.house
      const previousAssignment = user.assignment
      if (previous) {
        const oldHouse = houses.find(item => item._id === previous)
        if (oldHouse) oldHouse.occupants = oldHouse.occupants.filter(id => id !== user._id)
      }
      user.house = null
      const ranked = rankHouses(user, housesForRules())
      if (!ranked.length) {
        user.house = previous
        user.assignment = previousAssignment
        if (previous) houses.find(item => item._id === previous)?.occupants.push(user._id)
        return send(res, 409, { error: NO_BED_MESSAGE })
      }
      user.house = ranked[0].house._id
      user.assignment = assignmentBreakdown(ranked[0])
      houses.find(item => item._id === user.house)?.occupants.push(user._id)
      return send(res, 200, publicUser(user))
    }

    if (req.method === 'POST' && url.pathname === '/admin/login') {
      const body = await readBody(req)
      if (String(body.username || '').toLowerCase() !== DEMO_ADMIN.username || body.password !== DEMO_ADMIN.password) {
        return send(res, 401, { error: 'Invalid username or password' })
      }
      return send(res, 200, {
        token,
        token_type: 'Bearer',
        expires_in: 43200,
        admin: { username: DEMO_ADMIN.username }
      })
    }

    return send(res, 404, { error: 'Not found' })
  } catch {
    return send(res, 400, { error: 'The request body was not valid JSON.' })
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Mock camp API on http://127.0.0.1:${port}`)
  console.log(`Local mock office login only: ${DEMO_ADMIN.username} / ${DEMO_ADMIN.password}`)
})
