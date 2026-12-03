export const EDUCATION_LABELS = {
  bs: 'Basic School',
  lp: 'Lower Primary',
  up: 'Upper Primary',
  jhs: 'Junior High School (JHS)',
  shs: 'Senior High School (SHS)',
  coll: 'College',
  none: 'none'
}

export function resolveApiBase(value) {
  if (value == null) return ''
  return String(value).trim().replace(/\/+$/, '')
}

export function apiBaseUrl() {
  return resolveApiBase(import.meta.env.VITE_API_BASE_URL)
}

export function isDemoMode() {
  return apiBaseUrl() === ''
}

export function genderKey(value) {
  const raw = Array.isArray(value) ? value[0] : value
  const text = String(raw ?? '').trim().toLowerCase()
  if (text === 'm' || text === 'male') return 'm'
  if (text === 'f' || text === 'female') return 'f'
  return ''
}

export function genderLabel(value) {
  const key = genderKey(value)
  if (key === 'm') return 'Male'
  if (key === 'f') return 'Female'
  return 'Unspecified'
}

export function educationLabel(code) {
  if (!code) return 'none'
  return EDUCATION_LABELS[code] || String(code)
}

export function occupantCount(house) {
  if (!house) return 0
  if (Array.isArray(house.occupants)) return house.occupants.length
  const count = Number(house.occupants_count)
  return Number.isFinite(count) ? count : 0
}

export function capacityOf(house) {
  const count = Number(house?.max_capacity)
  return Number.isFinite(count) ? count : 0
}

export function openBeds(house) {
  return Math.max(0, capacityOf(house) - occupantCount(house))
}

export function fillPercent(house) {
  const capacity = capacityOf(house)
  if (capacity <= 0) return 0
  return Math.min(100, Math.round((occupantCount(house) / capacity) * 100))
}

export function bedsLabel(house) {
  if (capacityOf(house) <= 0) return 'No beds listed'
  const open = openBeds(house)
  if (open === 0) return 'Full'
  if (open === 1) return '1 bed open'
  return `${open} beds open`
}

export function housePayload(input) {
  const gender = genderKey(input.gender)
  return {
    name: String(input.name || '').trim(),
    gender: gender === 'm' ? ['m', 'male'] : ['f', 'female'],
    max_capacity: Number(input.max_capacity)
  }
}
