import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw, RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import { createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Start',
    component: () => import('@/views/StartView.vue')
  },
  {
    path: '/select',
    name: 'Select',
    component: () => import('@/views/SelectView.vue')
  },
  {
    path: '/track',
    name: 'Track',
    component: () => import('@/views/TrackSelectView.vue')
  },
  {
    path: '/game',
    name: 'Game',
    component: () => import('@/views/GameView.vue'),
    meta: { requiresTrack: true }
  },
  {
    path: '/result',
    name: 'Result',
    component: () => import('@/views/ResultView.vue'),
    meta: { requiresGameFinished: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

let piniaInitialized = false

router.beforeEach((to: RouteLocationNormalized, _from: RouteLocationNormalized, next: NavigationGuardNext) => {
  if (!piniaInitialized) {
    next()
    return
  }

  const gameStore = useGameStore()

  if (to.meta.requiresTrack && !gameStore.selectedTrack) {
    next({ name: 'Track' })
    return
  }

  if (to.meta.requiresGameFinished && !gameStore.winner) {
    next({ name: 'Start' })
    return
  }

  next()
})

export const setupRouterGuards = (pinia: ReturnType<typeof createPinia>) => {
  piniaInitialized = true
}

export default router
