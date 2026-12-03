import { defineStore } from 'pinia'
import { clearSession, getCampApi, readSession, writeSession } from '../api/index.js'
import { capacityOf, occupantCount, openBeds } from '../lib/format.js'

export const useCampStore = defineStore('camp', {
  state: () => ({
    demo: getCampApi().mode === 'demo',
    houses: [],
    attendees: [],
    attendeesPartial: false,
    loading: false,
    error: '',
    admin: readSession()
  }),
  getters: {
    isAdmin: state => Boolean(state.admin),
    stats(state) {
      const beds = state.houses.reduce((sum, house) => sum + capacityOf(house), 0)
      const filled = state.houses.reduce((sum, house) => sum + occupantCount(house), 0)
      return {
        houses: state.houses.length,
        beds,
        filled,
        open: state.houses.reduce((sum, house) => sum + openBeds(house), 0)
      }
    }
  },
  actions: {
    async loadHouses() {
      this.loading = true
      this.error = ''
      try {
        this.houses = await getCampApi().listHouses()
      } catch (error) {
        this.error = error.message || 'Could not load houses.'
        this.houses = []
      } finally {
        this.loading = false
      }
    },
    async fetchHouse(id) {
      return getCampApi().getHouse(id)
    },
    async fetchAttendee(id) {
      return getCampApi().getAttendee(id)
    },
    async signup(input) {
      const result = await getCampApi().signup(input)
      await this.loadHouses()
      return result
    },
    failAdmin(error) {
      if (error?.status === 401) this.logout()
      throw error
    },
    async createHouse(input) {
      try {
        const house = await getCampApi().createHouse(input)
        await this.loadHouses()
        return house
      } catch (error) {
        this.failAdmin(error)
      }
    },
    async updateHouse(id, input) {
      try {
        const house = await getCampApi().updateHouse(id, input)
        await this.loadHouses()
        return house
      } catch (error) {
        this.failAdmin(error)
      }
    },
    async deleteHouse(id) {
      try {
        await getCampApi().deleteHouse(id)
        await this.loadHouses()
        await this.loadAttendees()
      } catch (error) {
        this.failAdmin(error)
      }
    },
    async reassignAttendee(id) {
      try {
        const attendee = await getCampApi().reassignAttendee(id)
        await this.loadHouses()
        await this.loadAttendees()
        return attendee
      } catch (error) {
        this.failAdmin(error)
      }
    },
    async loadAttendees() {
      try {
        const result = await getCampApi().listAttendees()
        this.attendees = result.attendees || result
        this.attendeesPartial = Boolean(result.partial)
      } catch (error) {
        this.failAdmin(error)
      }
    },
    async login(username, password) {
      const session = await getCampApi().login(username, password)
      this.admin = session
      writeSession(session)
      return session
    },
    logout() {
      this.admin = null
      clearSession()
    },
    resetDemo() {
      getCampApi().reset()
    }
  }
})
