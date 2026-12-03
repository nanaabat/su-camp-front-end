import { describe, expect, it } from 'vitest'
import { assignmentBreakdown, rankHouses, scoreHouse } from './assignment.js'

function person(age, education, hobbies = []) {
  return { age, education, hobbies, gender: 'f' }
}

function house(overrides) {
  return {
    _id: overrides.id,
    name: overrides.name,
    gender: overrides.gender === 'm' ? ['m', 'male'] : ['f', 'female'],
    max_capacity: overrides.capacity,
    occupants: overrides.occupants || []
  }
}

describe('scoreHouse', () => {
  it('scores an empty house at the neutral 50', () => {
    const scored = scoreHouse({ age: 15, education: 'shs', hobbies: ['choir'] }, { occupants: [] })
    expect(scored.score).toBe(50)
  })

  it('scores a same-age, same-education, shared-hobby house at 100', () => {
    const scored = scoreHouse(
      { age: 15, education: 'shs', hobbies: ['choir'] },
      { occupants: [person(15, 'shs', ['choir'])] }
    )
    expect(scored.score).toBe(100)
  })
})

describe('rankHouses', () => {
  const houses = [
    house({
      id: 'h_empty',
      name: 'Empty',
      gender: 'f',
      capacity: 4,
      occupants: []
    }),
    house({
      id: 'h_fit',
      name: 'Fit',
      gender: 'f',
      capacity: 4,
      occupants: [person(12, 'up', ['choir'])]
    }),
    house({
      id: 'h_full',
      name: 'Full',
      gender: 'f',
      capacity: 1,
      occupants: [person(12, 'up', ['choir'])]
    }),
    house({
      id: 'h_male',
      name: 'Male',
      gender: 'm',
      capacity: 4,
      occupants: []
    })
  ]

  it('picks the closer housemates over an empty house and skips a full or other-gender house', () => {
    const ranked = rankHouses({ age: 12, gender: 'f', education: 'up', hobbies: ['choir'] }, houses)
    expect(ranked.map(item => item.house.name)).toEqual(['Fit', 'Empty'])
    expect(assignmentBreakdown(ranked[0]).score).toBe(100)
  })

  it('prefers an empty house to a poor age and schooling match', () => {
    const ranked = rankHouses(
      { age: 40, gender: 'f', education: 'none', hobbies: ['chess'] },
      houses.filter(item => item.name !== 'Full')
    )
    expect(ranked[0].house.name).toBe('Empty')
  })

  it('breaks a tied score toward fewer occupants, then the smaller id', () => {
    const tied = [
      house({ id: 'b', name: 'B', gender: 'f', capacity: 4, occupants: [] }),
      house({ id: 'a', name: 'A', gender: 'f', capacity: 4, occupants: [] })
    ]
    const ranked = rankHouses({ age: 12, gender: 'f', education: 'up', hobbies: [] }, tied)
    expect(ranked.map(item => item.house._id)).toEqual(['a', 'b'])
  })
})
