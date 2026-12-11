
<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterView, RouterLink, useRoute } from 'vue-router'
import {
  House,
  CheckSquare,
  CalendarDays,
  Sprout,
  Settings,
  Coins,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import { useTasksStore } from './stores/tasks'

const route = useRoute()
const tasksStore = useTasksStore()

const coins = computed(() => tasksStore.coins)
const sidebarCollapsed = ref(false)

const navigation = [
  { name: 'Início', path: '/', icon: House },
  { name: 'Tarefas', path: '/tarefas', icon: CheckSquare },
  { name: 'Calendário', path: '/calendario', icon: CalendarDays },
  { name: 'Meu mundo', path: '/mundo', icon: Sprout },
  { name: 'Configurações', path: '/configuracoes', icon: Settings }
]
</script>

<template>
  <div
    class="app-shell"
    :class="{ 'sidebar-collapsed': sidebarCollapsed }"
  >
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">
          <Sprout :size="23" />
        </div>

        <div class="brand-text">
          <h1>LifeWorld</h1>
          <span>Seu espaço, seu ritmo</span>
        </div>
      </div>

      <nav class="navigation">
        <RouterLink
          v-for="item in navigation"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: route.path === item.path }"
          :title="sidebarCollapsed ? item.name : undefined"
        >
          <component :is="item.icon" :size="20" />
          <span>{{ item.name }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-bottom">
        <div class="sidebar-tip">
          <Sprout :size="20" />
          <p>Pequenos passos também fazem você crescer.</p>
        </div>

        <button
          class="collapse-button"
          @click="sidebarCollapsed = !sidebarCollapsed"
          :title="sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'"
          :aria-label="sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'"
        >
          <ChevronRight v-if="sidebarCollapsed" :size="19" />
          <ChevronLeft v-else :size="19" />
          <span>{{ sidebarCollapsed ? 'Expandir menu' : 'Recolher menu' }}</span>
        </button>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div class="topbar-mobile">
          <Sprout :size="23" />
          <strong>LifeWorld</strong>
        </div>

        <button
          class="desktop-menu-button"
          @click="sidebarCollapsed = !sidebarCollapsed"
          :title="sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'"
          :aria-label="sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'"
        >
          <ChevronRight v-if="sidebarCollapsed" :size="20" />
          <ChevronLeft v-else :size="20" />
        </button>

        <div class="topbar-spacer"></div>

        <div class="coin-display">
          <Coins :size="19" />
          <strong>{{ coins }}</strong>
          <span>moedas</span>
        </div>
      </header>

      <div class="page-content">
        <RouterView />
      </div>
    </main>

    <nav class="mobile-navigation">
      <RouterLink
        v-for="item in navigation"
        :key="item.path"
        :to="item.path"
        class="mobile-nav-link"
        :class="{ active: route.path === item.path }"
      >
        <component :is="item.icon" :size="20" />
        <span>{{ item.name }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
