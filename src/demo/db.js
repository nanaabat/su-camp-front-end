import { assignmentBreakdown, NO_BED_MESSAGE, rankHouses } from '../lib/assignment.js'
import { genderKey } from '../lib/format.js'
import { validateAttendee, validateHouse } from '../lib/validate.js'
import { DEMO_ADMIN, sampleState } from './sample.js'

function clone(value) {
  return structuredClone(value)
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

function genderPair(gender) {
  return gender === 'm' ? ['m', 'male'] : ['f', 'female']
}

function httpError(message, status) {
  const error = new Error(message)
  error.status = status
  return error
}

export function createDemoDb(initial = sampleState()) {
  let state = clone(initial)

  function houseById(id) {
    return state.houses.find(house => house._id === id) || null
  }

  function publicAttendee(attendee, { house = false } = {}) {
    const body = {
      _id: attendee._id,
      name: attendee.name,
      age: attendee.age,
      gender: attendee.gender,
      education: attendee.education,
      hobbies: [...(attendee.hobbies || [])],
      sample: Boolean(attendee.sample)
    }
    if (attendee.assignment) body.assignment = { ...attendee.assignment }
    if (house) {
      const stay = attendee.house ? houseById(attendee.house) : null
      body.house = stay
        ? {
          _id: stay._id,
          name: stay.name,
          gender: [...stay.gender],
          max_capacity: stay.max_capacity,
          sample: Boolean(stay.sample)
        }
        : null
    }
    return body
  }

  function snapshotHouses() {
    return state.houses
      .map(house => ({
        ...house,
        occupants: state.attendees
          .filter(attendee => attendee.house === house._id)
          .map(attendee => publicAttendee(attendee))
      }))
      .sort((a, b) => a.name.localeCompare(b.name) || String(a._id).localeCompare(String(b._id)))
  }

  return {
    listHouses() {
      return snapshotHouses()
    },
    getHouse(id) {
      return snapshotHouses().find(house => house._id === id) || null
    },
    listAttendees() {
      return state.attendees
        .map(attendee => publicAttendee(attendee, { house: true }))
        .sort((a, b) => a.name.localeCompare(b.name))
    },
    getAttendee(id) {
      const attendee = state.attendees.find(item => item._id === id)
      if (!attendee) return null
      return publicAttendee(attendee, { house: true })
    },
    signup(input) {
      const check = validateAttendee(input)
      if (!check.ok) throw httpError(Object.values(check.errors)[0], 400)
      const attendee = {
        _id: uid('u'),
        ...check.value,
        house: null,
        sample: false
      }
      const ranked = rankHouses(attendee, snapshotHouses())
      if (!ranked.length) throw httpError(NO_BED_MESSAGE, 409)
      const best = ranked[0]
      attendee.house = best.house._id
      attendee.assignment = assignmentBreakdown(best)
      state.attendees.push(attendee)
      return {
        attendee: publicAttendee(attendee, { house: true }),
        house: this.getHouse(best.house._id)
      }
    },
    createHouse(input) {
      const check = validateHouse(input)
      if (!check.ok) throw httpError(Object.values(check.errors)[0], 400)
      const house = {
        _id: uid('h'),
        name: check.value.name,
        gender: genderPair(check.value.gender),
        max_capacity: check.value.max_capacity,
        sample: false
      }
      state.houses.push(house)
      return this.getHouse(house._id)
    },
    updateHouse(id, input) {
      const current = houseById(id)
      if (!current) throw httpError('House not found', 404)
      const check = validateHouse(input)
      if (!check.ok) throw httpError(Object.values(check.errors)[0], 400)
      const filled = state.attendees.filter(attendee => attendee.house === id).length
      if (check.value.max_capacity < filled) {
        throw httpError('max_capacity cannot be lower than the current number of occupants', 409)
      }
      const nextGender = genderPair(check.value.gender)
      const genderChanged = genderKey(current.gender) !== check.value.gender
      if (genderChanged && filled > 0) {
        throw httpError('gender cannot change while the house has occupants', 409)
      }
      current.name = check.value.name
      current.gender = nextGender
      current.max_capacity = check.value.max_capacity
      return this.getHouse(id)
    },
    deleteHouse(id) {
      const current = houseById(id)
      if (!current) throw httpError('House not found', 404)
      const filled = state.attendees.some(attendee => attendee.house === id)
      if (filled) throw httpError('house still has occupants', 409)
      state.houses = state.houses.filter(house => house._id !== id)
      return { ok: true }
    },
    reassignAttendee(id) {
      const attendee = state.attendees.find(item => item._id === id)
      if (!attendee) throw httpError('Attendee not found', 404)
      const previousHouse = attendee.house
      const previousAssignment = attendee.assignment ? { ...attendee.assignment } : null
      attendee.house = null
      const ranked = rankHouses(attendee, snapshotHouses())
      if (!ranked.length) {
        attendee.house = previousHouse
        attendee.assignment = previousAssignment
        throw httpError(NO_BED_MESSAGE, 409)
      }
      const best = ranked[0]
      attendee.house = best.house._id
      attendee.assignment = assignmentBreakdown(best)
      return publicAttendee(attendee, { house: true })
    },
    login(username, password) {
      const name = String(username || '').trim()
      if (name.toLowerCase() !== DEMO_ADMIN.username || password !== DEMO_ADMIN.password) {
        throw httpError('Invalid username or password', 401)
      }
      return {
        username: DEMO_ADMIN.username,
        token: null,
        tokenType: 'Bearer',
        expiresIn: null,
        demo: true
      }
    },
    reset(next = sampleState()) {
      state = clone(next)
    },
    serialize() {
      return {
        houses: state.houses.map(house => ({ ...house, gender: [...house.gender] })),
        attendees: state.attendees.map(attendee => ({
          ...attendee,
          hobbies: [...(attendee.hobbies || [])],
          gender: genderKey(attendee.gender) || attendee.gender,
          assignment: attendee.assignment ? { ...attendee.assignment } : undefined
        }))
      }
    }
  }
}
