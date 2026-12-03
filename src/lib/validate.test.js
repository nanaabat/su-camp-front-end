import { describe, expect, it } from 'vitest'
import { validateAttendee, validateHouse } from './validate.js'

describe('validateAttendee', () => {
  it('accepts a camp signup', () => {
    const result = validateAttendee({
      name: 'Ama Mensah',
      age: 12,
      gender: 'f',
      education: 'up',
      hobbies: ['choir', ' choir ', '']
    })
    expect(result.ok).toBe(true)
    expect(result.value.hobbies).toEqual(['choir'])
  })

  it('rejects a missing gender and a fractional age', () => {
    const result = validateAttendee({ name: 'A', age: 12.5, gender: '', education: 'nope', hobbies: [] })
    expect(result.ok).toBe(false)
    expect(result.errors.gender).toBeTruthy()
    expect(result.errors.age).toBeTruthy()
    expect(result.errors.education).toBeTruthy()
  })
})

describe('validateHouse', () => {
  it('rejects a capacity outside 1 to 500', () => {
    const result = validateHouse({ name: 'Hill Tent', gender: 'm', max_capacity: 0 })
    expect(result.ok).toBe(false)
    expect(result.errors.max_capacity).toBeTruthy()
  })
})
