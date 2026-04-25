import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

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
    component: () => import('@/views/GameView.vue')
  },
  {
    path: '/result',
    name: 'Result',
    component: () => import('@/views/ResultView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
