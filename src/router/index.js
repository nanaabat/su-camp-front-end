import { createRouter, createWebHistory } from 'vue-router'
import { readSession } from '../api/index.js'
import HomeView from '../views/HomeView.vue'
import HousesView from '../views/HousesView.vue'
import HouseDetailView from '../views/HouseDetailView.vue'
import SignupView from '../views/SignupView.vue'
import AttendeeView from '../views/AttendeeView.vue'
import AdminLoginView from '../views/AdminLoginView.vue'
import AdminView from '../views/AdminView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Housing' } },
    { path: '/houses', name: 'houses', component: HousesView, meta: { title: 'Houses' } },
    { path: '/houses/:id', name: 'house', component: HouseDetailView, meta: { title: 'House' } },
    { path: '/house/:id', redirect: to => `/houses/${to.params.id}` },
    { path: '/signup', name: 'signup', component: SignupView, meta: { title: 'Sign up' } },
    { path: '/attendees/:id', name: 'attendee', component: AttendeeView, meta: { title: 'Registration' } },
    { path: '/admin/login', name: 'login', component: AdminLoginView, meta: { title: 'Office login' } },
    { path: '/admin', name: 'admin', component: AdminView, meta: { title: 'Office', admin: true } },
    { path: '/:pathMatch(.*)*', name: 'missing', component: NotFoundView, meta: { title: 'Not found' } }
  ]
})

router.beforeEach(to => {
  const title = to.meta.title ? `${to.meta.title} · SU Camp` : 'SU Camp Housing'
  document.title = title
  if (to.meta.admin && !readSession()) {
    return { name: 'login', query: { next: to.fullPath } }
  }
  if (to.name === 'login' && readSession()) return { name: 'admin' }
  return true
})

export default router
