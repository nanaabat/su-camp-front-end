import { createHttpApi } from './http.js'
import { createDemoDb } from '../demo/db.js'
import { apiBaseUrl, isDemoMode } from '../lib/format.js'
import { sampleState } from '../demo/sample.js'

const STORAGE_KEY = 'su-camp-demo-v2'

function memoryStorage(initial = {}) {
  const data = { ...initial }
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null
    },
    setItem(key, value) {
      data[key] = String(value)
    },
    removeItem(key) {
      delete data[key]
    }
  }
}

function browserStorage() {
  try {
    if (typeof localStorage === 'undefined') return memoryStorage()
    return localStorage
  } catch {
    return memoryStorage()
  }
}

export function createDemoApi(storage = browserStorage()) {
  let saved = null
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.houses) && Array.isArray(parsed?.attendees)) saved = parsed
    }
  } catch {
    saved = null
  }
  const db = createDemoDb(saved || sampleState())
  const persist = () => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(db.serialize()))
    } catch {
      // Demo mode still works for this page load if storage is blocked.
    }
  }

  return {
    mode: 'demo',
    listHouses() {
      return db.listHouses()
    },
    getHouse(id) {
      return db.getHouse(id)
    },
    listAttendees() {
      return { attendees: db.listAttendees(), partial: false }
    },
    getAttendee(id) {
      return db.getAttendee(id)
    },
    signup(input) {
      const result = db.signup(input)
      persist()
      return result
    },
    createHouse(input) {
      const house = db.createHouse(input)
      persist()
      return house
    },
    updateHouse(id, input) {
      const house = db.updateHouse(id, input)
      persist()
      return house
    },
    deleteHouse(id) {
      const result = db.deleteHouse(id)
      persist()
      return result
    },
    reassignAttendee(id) {
      const attendee = db.reassignAttendee(id)
      persist()
      return attendee
    },
    login(username, password) {
      return db.login(username, password)
    },
    reset() {
      db.reset(sampleState())
      persist()
    }
  }
}

let singleton = null

export function getCampApi() {
  if (!singleton) {
    singleton = isDemoMode()
      ? createDemoApi()
      : createHttpApi({ baseUrl: apiBaseUrl(), getToken })
  }
  return singleton
}

const SESSION_KEY = 'su-camp-admin'

export function readSession() {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    if (session?.expiresAt && Date.now() > session.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function getToken() {
  return readSession()?.token || ''
}

export function writeSession(session) {
  const stored = { ...session }
  if (session?.expiresIn && !session.expiresAt) {
    stored.expiresAt = Date.now() + Number(session.expiresIn) * 1000
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(stored))
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}
