import Vue from 'vue'
import Router from 'vue-router'
import { normalizeURL, decode } from 'ufo'
import { interopDefault } from './utils'
import scrollBehavior from './router.scrollBehavior.js'

const _60f1eb4e = () => interopDefault(import('../pages/login.vue' /* webpackChunkName: "pages/login" */))
const _57b73f51 = () => interopDefault(import('../pages/manageposition/index.vue' /* webpackChunkName: "pages/manageposition/index" */))
const _6464c5a4 = () => interopDefault(import('../pages/overtime/index.vue' /* webpackChunkName: "pages/overtime/index" */))
const _0015537f = () => interopDefault(import('../pages/overtimeapprove/index.vue' /* webpackChunkName: "pages/overtimeapprove/index" */))
const _0a7ecf7e = () => interopDefault(import('../pages/overtimerequest/index.vue' /* webpackChunkName: "pages/overtimerequest/index" */))
const _30c9558e = () => interopDefault(import('../pages/timeattendance/index.vue' /* webpackChunkName: "pages/timeattendance/index" */))

const emptyFn = () => {}

Vue.use(Router)

export const routerOptions = {
  mode: 'history',
  base: '/',
  linkActiveClass: 'nuxt-link-active',
  linkExactActiveClass: 'nuxt-link-exact-active',
  scrollBehavior,

  routes: [{
    path: "/login",
    component: _60f1eb4e,
    name: "login"
  }, {
    path: "/manageposition",
    component: _57b73f51,
    name: "manageposition"
  }, {
    path: "/overtime",
    component: _6464c5a4,
    name: "overtime"
  }, {
    path: "/overtimeapprove",
    component: _0015537f,
    name: "overtimeapprove"
  }, {
    path: "/overtimerequest",
    component: _0a7ecf7e,
    name: "overtimerequest"
  }, {
    path: "/timeattendance",
    component: _30c9558e,
    name: "timeattendance"
  }],

  fallback: false
}

export function createRouter (ssrContext, config) {
  const base = (config._app && config._app.basePath) || routerOptions.base
  const router = new Router({ ...routerOptions, base  })

  // TODO: remove in Nuxt 3
  const originalPush = router.push
  router.push = function push (location, onComplete = emptyFn, onAbort) {
    return originalPush.call(this, location, onComplete, onAbort)
  }

  const resolve = router.resolve.bind(router)
  router.resolve = (to, current, append) => {
    if (typeof to === 'string') {
      to = normalizeURL(to)
    }
    return resolve(to, current, append)
  }

  return router
}
