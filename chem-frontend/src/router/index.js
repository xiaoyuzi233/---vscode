// 文件名: src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('../views/layout/Layout.vue'),
    redirect: '/dashboard', // 登录后默认重定向到数据看板
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue')
      },
      {
        path: 'chem',
        name: 'ChemDictionary',
        component: () => import('../views/ChemDictionary.vue')
      },
      {
        path: 'apply',
        name: 'Apply',
        component: () => import('../views/Apply.vue')
      },
      
      {
        path: 'ai',
        name: 'AIConsultant',
        component: () => import('../views/AIConsultant.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router