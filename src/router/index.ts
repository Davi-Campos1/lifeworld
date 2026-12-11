import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import TasksView from '../views/TasksView.vue'
import CalendarView from '../views/CalendarView.vue'
import WorldView from '../views/WorldView.vue'
import SettingsView from '../views/SettingsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/tarefas', name: 'tasks', component: TasksView },
    { path: '/calendario', name: 'calendar', component: CalendarView },
    { path: '/mundo', name: 'world', component: WorldView },
    { path: '/configuracoes', name: 'settings', component: SettingsView }
  ]
})

export default router
