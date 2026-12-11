
<script setup lang="ts">
import { computed } from 'vue'
import { useTasksStore } from '../stores/tasks'
import {
  CheckCircle2,
  Clock3,
  Coins,
  ListTodo,
  Sprout,
  ArrowRight
} from 'lucide-vue-next'
import { RouterLink } from 'vue-router'

const tasksStore = useTasksStore()

const today = new Date()
const dateText = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
}).format(today)

const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-')

const pendingTasks = computed(() =>
  tasksStore.tasks.filter(task => !task.completed)
)

const completedTasks = computed(() =>
  tasksStore.tasks.filter(task => task.completed)
)

const todayTasks = computed(() =>
  tasksStore.tasks.filter(task => task.dueDate === todayString)
)

const progress = computed(() => {
  const total = tasksStore.tasks.length

  if (!total) return 0

  return Math.round((completedTasks.value.length / total) * 100)
})

const quotes = [
  'Pequenos passos também são progresso.',
  'Cuide do seu espaço e cultive seu crescimento.',
  'Você não precisa fazer tudo hoje.',
  'Um pouco de progresso ainda é progresso.',
  'Cada dia é uma nova oportunidade de florescer.'
]

const quote = computed(() => {
  const day = Math.floor(Date.now() / 86400000)
  return quotes[day % quotes.length]
})
</script>

<template>
  <div class="home-page">
    <section class="welcome-section">
      <div class="welcome-content">
        <span class="eyebrow">{{ dateText }}</span>
        <h2>Seu mundo começa aqui.</h2>
        <p>
          Organize seu dia, cuide das suas tarefas e acompanhe seu crescimento.
        </p>
      </div>

      <div class="welcome-decoration">
        <Sprout :size="48" />
      </div>
    </section>

    <section class="quote-card">
      <Sprout :size="22" />
      <p>{{ quote }}</p>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon green">
          <ListTodo :size="21" />
        </div>
        <span>Tarefas pendentes</span>
        <strong>{{ pendingTasks.length }}</strong>
      </article>

      <article class="stat-card">
        <div class="stat-icon peach">
          <CheckCircle2 :size="21" />
        </div>
        <span>Concluídas</span>
        <strong>{{ completedTasks.length }}</strong>
      </article>

      <article class="stat-card">
        <div class="stat-icon lavender">
          <Clock3 :size="21" />
        </div>
        <span>Para hoje</span>
        <strong>{{ todayTasks.length }}</strong>
      </article>

      <article class="stat-card">
        <div class="stat-icon yellow">
          <Coins :size="21" />
        </div>
        <span>Suas moedas</span>
        <strong>{{ tasksStore.coins }}</strong>
      </article>
    </section>

    <section class="dashboard-grid">
      <article class="dashboard-card">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Seu desenvolvimento</span>
            <h3>Progresso geral</h3>
          </div>
          <Sprout :size="23" />
        </div>

        <div class="progress-info">
          <strong>{{ progress }}%</strong>
          <span>
            {{ completedTasks.length }} de
            {{ tasksStore.tasks.length }} tarefas concluídas
          </span>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>

        <p class="muted-text">
          Continue no seu ritmo. Cada tarefa concluída faz diferença.
        </p>
      </article>

      <article class="dashboard-card">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Organização</span>
            <h3>Suas tarefas de hoje</h3>
          </div>

          <RouterLink to="/tarefas" class="text-link">
            Ver todas <ArrowRight :size="15" />
          </RouterLink>
        </div>

        <div v-if="todayTasks.length" class="today-list">
          <div
            v-for="task in todayTasks.slice(0, 4)"
            :key="task.id"
            class="today-task"
          >
            <CheckCircle2
              :size="19"
              :class="{ 'task-done': task.completed }"
            />

            <span :class="{ 'task-text-done': task.completed }">
              {{ task.title }}
            </span>
          </div>
        </div>

        <div v-else class="empty-state">
          <Sprout :size="28" />
          <p>Nenhuma tarefa para hoje.</p>
          <RouterLink to="/tarefas">Adicionar tarefa</RouterLink>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.welcome-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  min-width: 0;
  padding: 30px;
  border-radius: 22px;
  background: linear-gradient(120deg, #e7eee3, #f5eee3);
}

.welcome-content {
  min-width: 0;
}

.eyebrow {
  display: block;
  color: #84917c;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 9px;
}

.welcome-section h2 {
  margin: 0;
  color: #344437;
  font-size: clamp(24px, 4vw, 32px);
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.welcome-section p {
  color: #788276;
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.6;
}

.welcome-decoration {
  flex-shrink: 0;
  color: #849c7b;
  padding: 18px;
  background: #ffffff80;
  border-radius: 50%;
}

.quote-card {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 17px 20px;
  border: 1px solid #e8e9df;
  border-radius: 16px;
  color: #788d70;
  background: #fffefa;
}

.quote-card svg {
  flex-shrink: 0;
}

.quote-card p {
  margin: 0;
  color: #65715f;
  font-size: 14px;
  line-height: 1.5;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  min-width: 0;
}

.stat-card,
.dashboard-card {
  min-width: 0;
  background: #fffefa;
  border: 1px solid #ecece4;
  border-radius: 18px;
  padding: 20px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.stat-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  margin-bottom: 5px;
}

.green { background: #e7efe2; color: #718b68; }
.peach { background: #f8e9df; color: #c28b6e; }
.lavender { background: #eeeafa; color: #8d80b3; }
.yellow { background: #f8f0d9; color: #b69a4e; }

.stat-card span {
  color: #92958a;
  font-size: 12px;
  line-height: 1.4;
}

.stat-card strong {
  color: #414c3e;
  font-size: 27px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
  min-width: 0;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 23px;
}

.section-heading > div {
  min-width: 0;
}

.section-heading h3 {
  margin: 0;
  color: #414c3e;
  font-size: 18px;
  overflow-wrap: anywhere;
}

.section-heading > svg {
  flex-shrink: 0;
  color: #829777;
}

.progress-info {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.progress-info strong {
  font-size: 30px;
  color: #617b58;
}

.progress-info span,
.muted-text {
  font-size: 12px;
  line-height: 1.5;
  color: #999b91;
}

.progress-track {
  height: 10px;
  background: #edf0e9;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #91a985;
  border-radius: 20px;
  transition: width 0.3s ease;
}

.muted-text {
  margin-top: 17px;
}

.text-link {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  color: #829777;
  font-size: 12px;
  white-space: nowrap;
}

.today-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.today-task {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  min-width: 0;
  color: #7c9072;
  font-size: 14px;
}

.today-task svg {
  flex-shrink: 0;
}

.today-task span {
  min-width: 0;
  color: #646b60;
  overflow-wrap: anywhere;
}

.task-done {
  color: #91a985;
}

.task-text-done {
  text-decoration: line-through;
  opacity: 0.55;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #91a985;
  padding: 12px;
  text-align: center;
}

.empty-state p {
  color: #92958a;
  font-size: 13px;
}

.empty-state a {
  color: #718b68;
  font-size: 13px;
}

@media (max-width: 850px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 500px) {
  .home-page {
    gap: 15px;
  }

  .welcome-section {
    padding: 22px 18px;
    border-radius: 18px;
  }

  .welcome-section h2 {
    font-size: 26px;
  }

  .welcome-section p {
    font-size: 12px;
  }

  .welcome-decoration {
    display: none;
  }

  .quote-card {
    padding: 14px;
    gap: 10px;
  }

  .quote-card p {
    font-size: 12px;
  }

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 14px;
    gap: 7px;
    border-radius: 15px;
  }

  .stat-icon {
    width: 35px;
    height: 35px;
  }

  .stat-card span {
    font-size: 11px;
  }

  .stat-card strong {
    font-size: 24px;
  }

  .dashboard-card {
    padding: 17px;
    border-radius: 16px;
  }

  .section-heading {
    margin-bottom: 18px;
  }

  .section-heading h3 {
    font-size: 16px;
  }

  .section-heading .eyebrow {
    font-size: 9px;
  }

  .progress-info strong {
    font-size: 27px;
  }

  .progress-info span {
    font-size: 11px;
  }

  .text-link {
    font-size: 10px;
  }
}

@media (max-width: 350px) {
  .stats-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
