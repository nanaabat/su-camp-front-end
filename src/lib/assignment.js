import { capacityOf, genderKey, occupantCount } from './format.js'

const AGE_SPAN = 10
const NEUTRAL_SCORE = 0.5
const SCORE_WEIGHTS = { age: 50, education: 30, hobbies: 20 }

function hobbyKey(value) {
  return String(value || '').trim().toLowerCase()
}

function uniqueHobbyKeys(list) {
  const keys = []
  const seen = new Set()
  for (const entry of list || []) {
    const key = hobbyKey(entry)
    if (!key || seen.has(key)) continue
    seen.add(key)
    keys.push(key)
  }
  return keys
}

export function houseAcceptsGender(house, attendeeGender) {
  const wanted = genderKey(attendeeGender)
  const listed = Array.isArray(house?.gender) ? house.gender : [house?.gender]
  if (!wanted || listed.length === 0) return false
  return listed.every(value => genderKey(value) === wanted)
}

export function hasRoom(house) {
  return occupantCount(house) < capacityOf(house)
}

/**
 * Same score as su_camp: gender and a free bed are required.
 * Age, education, and hobbies are weighted. An empty house scores 50.
 */
export function scoreHouse(attendee, house) {
  const occupants = house.occupants || []
  const count = occupants.length
  let age = NEUTRAL_SCORE
  let education = NEUTRAL_SCORE
  let hobbies = NEUTRAL_SCORE

  if (count > 0) {
    const meanAge = occupants.reduce((sum, person) => sum + Number(person.age), 0) / count
    age = 1 - Math.min(1, Math.abs(Number(attendee.age) - meanAge) / AGE_SPAN)

    const attendeeEducation = attendee.education || 'none'
    const sameEducation = occupants.filter(person => (person.education || 'none') === attendeeEducation).length
    education = sameEducation / count

    const mine = uniqueHobbyKeys(attendee.hobbies)
    if (mine.length === 0) {
      hobbies = NEUTRAL_SCORE
    } else {
      const theirs = new Set(occupants.flatMap(person => uniqueHobbyKeys(person.hobbies)))
      const overlap = mine.filter(hobby => theirs.has(hobby)).length
      hobbies = overlap / mine.length
    }
  }

  const score = (SCORE_WEIGHTS.age * age)
    + (SCORE_WEIGHTS.education * education)
    + (SCORE_WEIGHTS.hobbies * hobbies)

  return { score, age, education, hobbies }
}

export function rankHouses(attendee, houses) {
  return (houses || [])
    .filter(house => houseAcceptsGender(house, attendee.gender) && hasRoom(house))
    .map(house => ({ house, ...scoreHouse(attendee, house) }))
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score
      const byOccupancy = occupantCount(left.house) - occupantCount(right.house)
      if (byOccupancy !== 0) return byOccupancy
      return String(left.house._id).localeCompare(String(right.house._id))
    })
}

export function assignmentBreakdown(ranked) {
  const round2 = value => Math.round(value * 100) / 100
  return {
    score: round2(ranked.score),
    age: round2(ranked.age),
    education: round2(ranked.education),
    hobbies: round2(ranked.hobbies)
  }
}

export const NO_BED_MESSAGE = 'No house has room for this attendee'
