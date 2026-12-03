import { EDUCATION_LABELS, genderKey } from './format.js'

export const EDUCATION = Object.entries(EDUCATION_LABELS).map(([value, label]) => ({ value, label }))

export function normalizeHobbies(list) {
  const hobbies = []
  for (const item of list || []) {
    const hobby = String(item).trim()
    if (!hobby) continue
    if (hobby.length > 40) continue
    if (hobbies.some(existing => existing.toLowerCase() === hobby.toLowerCase())) continue
    if (hobbies.length >= 20) break
    hobbies.push(hobby)
  }
  return hobbies
}

export function validateAttendee(input) {
  const errors = {}
  const name = String(input.name || '').trim()
  if (!name || name.length > 80) errors.name = 'Enter a name of 80 characters or fewer.'

  const age = Number(input.age)
  if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.age = 'Enter an age from 1 to 120.'
  }

  const gender = genderKey(input.gender)
  if (!gender) errors.gender = 'Choose male or female.'

  const education = String(input.education || '')
  if (!EDUCATION.some(item => item.value === education)) {
    errors.education = 'Choose a level of education.'
  }

  const hobbies = normalizeHobbies(input.hobbies)
  const ok = Object.keys(errors).length === 0
  return {
    ok,
    errors,
    value: ok ? { name, age, gender, education, hobbies } : null
  }
}

export function validateHouse(input) {
  const errors = {}
  const name = String(input.name || '').trim()
  if (!name) errors.name = 'Give the house a name.'
  else if (name.length > 80) errors.name = 'Name should be 80 characters or fewer.'

  const gender = genderKey(input.gender)
  if (!gender) errors.gender = 'Choose who this house is for.'

  const maxCapacity = Number(input.max_capacity)
  if (!Number.isInteger(maxCapacity) || maxCapacity < 1 || maxCapacity > 500) {
    errors.max_capacity = 'Capacity should be a whole number from 1 to 500.'
  }

  const ok = Object.keys(errors).length === 0
  return {
    ok,
    errors,
    value: ok ? { name, gender, max_capacity: maxCapacity } : null
  }
}
