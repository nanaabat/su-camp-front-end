import { describe, expect, it } from 'vitest'
import {
  bedsLabel,
  educationLabel,
  genderKey,
  genderLabel,
  housePayload,
  resolveApiBase
} from './format.js'

describe('API base URL', () => {
  it('treats an empty value as no API', () => {
    expect(resolveApiBase('')).toBe('')
    expect(resolveApiBase('   ')).toBe('')
    expect(resolveApiBase(undefined)).toBe('')
    expect(resolveApiBase(null)).toBe('')
  })

  it('strips a trailing slash from a configured origin', () => {
    expect(resolveApiBase(' http://localhost:3000/ ')).toBe('http://localhost:3000')
  })
})

describe('labels', () => {
  it('reads gender from a string or the house gender pair', () => {
    expect(genderKey('female')).toBe('f')
    expect(genderKey(['m', 'male'])).toBe('m')
    expect(genderLabel(['f', 'female'])).toBe('Female')
    expect(genderLabel('')).toBe('Unspecified')
  })

  it('labels education codes from the camp API', () => {
    expect(educationLabel('jhs')).toBe('Junior High School (JHS)')
    expect(educationLabel('shs')).toBe('Senior High School (SHS)')
    expect(educationLabel('')).toBe('none')
  })

  it('describes open beds', () => {
    expect(bedsLabel({ max_capacity: 8, occupants: [1, 2] })).toBe('6 beds open')
    expect(bedsLabel({ max_capacity: 2, occupants: [{}, {}] })).toBe('Full')
  })
})

describe('house payload', () => {
  it('sends the gender pair the assignment query matches', () => {
    expect(housePayload({
      name: 'Cedar Hall',
      gender: 'm',
      max_capacity: 10
    })).toEqual({
      name: 'Cedar Hall',
      gender: ['m', 'male'],
      max_capacity: 10
    })
  })
})
