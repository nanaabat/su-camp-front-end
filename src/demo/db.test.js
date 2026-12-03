import { describe, expect, it } from 'vitest'
import { createDemoDb } from './db.js'
import { DEMO_ADMIN, sampleState } from './sample.js'

describe('sample roster', () => {
  it('labels every seeded house and camper, and keeps one house full', () => {
    const db = createDemoDb(sampleState())
    const houses = db.listHouses()
    expect(houses.every(house => house.sample && house.name.startsWith('[SAMPLE]'))).toBe(true)
    const mango = db.getHouse('h_mango')
    expect(mango.occupants).toHaveLength(mango.max_capacity)
    expect(mango.occupants.every(person => person.sample && person.name.startsWith('[SAMPLE]'))).toBe(true)
    expect(db.listAttendees().every(attendee => attendee.house)).toBe(true)
  })
})

describe('demo signup and house management', () => {
  it('places a 12-year-old girl with the Baobab housemates and records the score', () => {
    const db = createDemoDb(sampleState())
    const before = db.listAttendees().length
    const result = db.signup({
      name: 'Afia Mensah',
      age: 12,
      gender: 'f',
      education: 'up',
      hobbies: ['choir']
    })
    expect(result.house.name).toBe('[SAMPLE] Baobab Lodge')
    expect(result.attendee.assignment.score).toBeGreaterThan(50)
    expect(result.attendee.sample).toBe(false)
    expect(db.listAttendees()).toHaveLength(before + 1)
    expect(db.getHouse('h_baobab').occupants).toHaveLength(7)
  })

  it('does not keep an attendee when every house of that gender is full', () => {
    const state = sampleState()
    for (const house of state.houses) {
      if (house.gender[0] === 'm') house.max_capacity = state.attendees.filter(person => person.house === house._id).length
    }
    const db = createDemoDb(state)
    const before = db.listAttendees().length
    expect(() => db.signup({
      name: 'Kojo Mensah',
      age: 12,
      gender: 'm',
      education: 'up',
      hobbies: []
    })).toThrow(/No house has room/)
    expect(db.listAttendees()).toHaveLength(before)
  })

  it('refuses to shrink a house below the people already in it or to delete them with the house', () => {
    const db = createDemoDb(sampleState())
    expect(() => db.updateHouse('h_mango', {
      name: '[SAMPLE] Mango Cabin',
      gender: 'f',
      max_capacity: 2
    })).toThrow(/max_capacity cannot/)
    expect(() => db.deleteHouse('h_palm')).toThrow(/occupants/)
    expect(db.getHouse('h_palm')).toBeTruthy()
  })

  it('removes an empty house', () => {
    const db = createDemoDb(sampleState())
    const created = db.createHouse({ name: 'Hill Tent', gender: 'm', max_capacity: 4 })
    expect(created.sample).toBe(false)
    db.deleteHouse(created._id)
    expect(db.getHouse(created._id)).toBeNull()
  })

  it('accepts only the labeled sample office login', () => {
    const db = createDemoDb(sampleState())
    expect(db.login(DEMO_ADMIN.username, DEMO_ADMIN.password).demo).toBe(true)
    expect(() => db.login('camp-admin', 'wrong')).toThrow(/Invalid username or password/)
  })
})
