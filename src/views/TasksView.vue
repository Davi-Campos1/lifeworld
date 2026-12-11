
<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Plus,
  Check,
  Trash2,
  Coins,
  CalendarDays,
  ClipboardList
} from 'lucide-vue-next'

import { useTasksStore } from '../stores/tasks'
import type { TaskDifficulty, TaskCategory } from '../types/task'

const store = useTasksStore()

const title = ref('')
const category = ref<TaskCategory>('Pessoal')
const difficulty = ref<TaskDifficulty>('easy')
const dueDate = ref('')

const completedTasks = computed(
  () => store.tasks.filter(task => task.completed).length
)

const sortedTasks = computed(() => {
  return [...store.tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed)
    }

    if (!a.dueDate) return 1
    if (!b.dueDate) return -1

    return a.dueDate.localeCompare(b.dueDate)
  })
})

function createTask() {
  if (!title.value.trim()) return

  store.addTask(
    title.value.trim(),
    category.value,
    difficulty.value,
    dueDate.value
  )

  title.value = ''
  category.value = 'Pessoal'
  difficulty.value = 'easy'
  dueDate.value = ''
}

function reward(level: TaskDifficulty) {
  return {
    easy: 5,
    medium: 10,
    hard: 20
  }[level]
}

function difficultyLabel(level: TaskDifficulty) {
  return {
    easy: 'Fácil',
    medium: 'Média',
    hard: 'Difícil'
  }[level]
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit'
  }).format(new Date(`${date}T12:00:00`))
}
</script>

<template>
  <section class="tasks-page">
    <div class="page-heading">
      <div class="heading-content">
        <span class="eyebrow">SUA ROTINA</span>
        <h1>Minhas tarefas</h1>
        <p>Organize seus passos e acompanhe seu progresso.</p>
      </div>

      <div class="coin-card">
        <Coins :size="20" />
        <div>
          <strong>{{ store.coins }}</strong>
          <small>moedas</small>
        </div>
      </div>
    </div>

    <form class="task-form" @submit.prevent="createTask">
      <div class="form-title">
        <Plus :size="19" />
        <h2>Nova tarefa</h2>
      </div>

      <input
        v-model="title"
        type="text"
        placeholder="O que você precisa fazer?"
        maxlength="100"
        required
      />

      <div class="form-options">
        <select v-model="category">
          <option value="Pessoal">Pessoal</option>
          <option value="Estudos">Estudos</option>
          <option value="Trabalho">Trabalho</option>
          <option value="Casa">Casa</option>
          <option value="Saúde">Saúde</option>
          <option value="Outros">Outros</option>
        </select>

        <select v-model="difficulty">
          <option value="easy">Fácil · 5 moedas</option>
          <option value="medium">Média · 10 moedas</option>
          <option value="hard">Difícil · 20 moedas</option>
        </select>

        <input v-model="dueDate" type="date" />
      </div>

      <button class="add-button" type="submit">
        <Plus :size="17" />
        Adicionar tarefa
      </button>
    </form>

    <div class="tasks-header">
      <div>
        <span class="eyebrow">ACOMPANHAMENTO</span>
        <h2>Suas atividades</h2>
      </div>

      <span class="task-count">
        {{ completedTasks }} de {{ store.tasks.length }} concluídas
      </span>
    </div>

    <div v-if="store.tasks.length" class="task-list">
      <article
        v-for="task in sortedTasks"
        :key="task.id"
        class="task-item"
        :class="{ completed: task.completed }"
      >
        <button
          class="check-button"
          type="button"
          :aria-label="task.completed ? 'Desmarcar tarefa' : 'Concluir tarefa'"
          @click="store.toggleTask(task.id)"
        >
          <Check v-if="task.completed" :size="17" />
        </button>

        <div class="task-info">
          <strong>{{ task.title }}</strong>

          <div class="task-details">
            <span>{{ task.category }}</span>
            <span>{{ difficultyLabel(task.difficulty) }}</span>
            <span v-if="task.dueDate">
              <CalendarDays :size="12" />
              {{ formatDate(task.dueDate) }}
            </span>
          </div>
        </div>

        <span class="reward">
          <Coins :size="14" />
          +{{ reward(task.difficulty) }}
        </span>

        <button
          class="delete-button"
          type="button"
          aria-label="Excluir tarefa"
          @click="store.deleteTask(task.id)"
        >
          <Trash2 :size="16" />
        </button>
      </article>
    </div>

    <div v-else class="empty-state">
      <ClipboardList :size="38" />
      <h3>Nenhuma tarefa por enquanto</h3>
      <p>Adicione sua primeira tarefa e comece a organizar sua rotina.</p>
    </div>
  </section>
</template>

<style scoped>
.tasks-page {
  width: 100%;
  min-width: 0;
  padding: 10px 0 30px;
}

.page-heading,
.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  min-width: 0;
}

.heading-content {
  min-width: 0;
}

.eyebrow {
  font-size: 9px;
  letter-spacing: 1.6px;
  font-weight: 800;
  color: #8a9b7d;
}

h1 {
  font: 38px Georgia, serif;
  color: #596b52;
  margin: 10px 0;
  overflow-wrap: anywhere;
}

h2 {
  font: 24px Georgia, serif;
  color: #596b52;
  margin: 6px 0;
}

p {
  font-size: 13px;
  color: #92988b;
  line-height: 1.5;
}

.coin-card {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  background: #f5efdc;
  color: #aa925c;
  padding: 12px 17px;
  border-radius: 14px;
}

.coin-card strong,
.coin-card small {
  display: block;
}

.coin-card strong {
  font-size: 18px;
}

.coin-card small {
  font-size: 10px;
}

.task-form {
  min-width: 0;
  margin-top: 28px;
  padding: 23px;
  background: #fffefa;
  border: 1px solid #eceee6;
  border-radius: 18px;
}

.form-title {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #82977a;
  margin-bottom: 17px;
}

.form-title h2 {
  font-size: 19px;
  margin: 0;
}

input,
select {
  min-width: 0;
  width: 100%;
  max-width: 100%;
  padding: 12px;
  border: 1px solid #e8eadf;
  border-radius: 10px;
  background: #fffefa;
  color: #65745c;
  font: inherit;
  font-size: 12px;
  outline: none;
}

input:focus,
select:focus {
  border-color: #a9bd9c;
}

.form-options {
  display: grid;
  grid-template-columns: 1fr 1.3fr 1fr;
  gap: 10px;
  margin-top: 12px;
}

.add-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: fit-content;
  max-width: 100%;
  margin-top: 14px;
  padding: 12px 17px;
  border: 0;
  border-radius: 10px;
  background: #82977a;
  color: white;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}

.add-button:hover {
  background: #6f8667;
}

.tasks-header {
  margin: 35px 0 17px;
}

.tasks-header > div {
  min-width: 0;
}

.task-count {
  color: #92988b;
  font-size: 11px;
  text-align: right;
}

.task-list {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 16px;
  background: #fffefa;
  border: 1px solid #eceee6;
  border-radius: 14px;
}

.check-button {
  width: 25px;
  height: 25px;
  flex-shrink: 0;
  border: 1.5px solid #bdc9b5;
  border-radius: 8px;
  background: transparent;
  color: white;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.completed .check-button {
  background: #82977a;
  border-color: #82977a;
}

.task-info {
  flex: 1;
  min-width: 0;
}

.task-info > strong {
  display: block;
  color: #596b52;
  font-size: 13px;
  overflow-wrap: anywhere;
  line-height: 1.4;
}

.task-details {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 10px;
  margin-top: 7px;
}

.task-details span {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #a0a598;
  font-size: 10px;
}

.completed .task-info > strong {
  text-decoration: line-through;
  color: #a0a598;
}

.reward {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  color: #b19a64;
  font-size: 11px;
  white-space: nowrap;
}

.delete-button {
  flex-shrink: 0;
  border: 0;
  background: transparent;
  color: #b5aaa0;
  cursor: pointer;
  padding: 5px;
}

.delete-button:hover {
  color: #bd7770;
}

.empty-state {
  padding: 55px 20px;
  text-align: center;
  background: #fffefa;
  border: 1px solid #eceee6;
  border-radius: 18px;
  color: #9aaa8e;
}

.empty-state h3 {
  color: #65745c;
  font: 21px Georgia, serif;
}

.empty-state p {
  font-size: 12px;
}

@media (max-width: 650px) {
  .page-heading {
    align-items: flex-start;
  }

  h1 {
    font-size: 30px;
  }

  .form-options {
    grid-template-columns: minmax(0, 1fr);
  }

  .task-item {
    gap: 9px;
    padding: 12px;
  }

  .reward {
    font-size: 10px;
  }

  .tasks-header {
    align-items: flex-end;
  }

  .tasks-header h2 {
    font-size: 21px;
  }
}

@media (max-width: 430px) {
  .page-heading {
    gap: 8px;
  }

  .coin-card {
    gap: 7px;
    padding: 9px 11px;
  }

  .coin-card strong {
    font-size: 16px;
  }

  .task-form {
    padding: 17px;
  }

  .tasks-header {
    gap: 8px;
  }

  .task-count {
    max-width: 105px;
    font-size: 10px;
  }

  .task-item {
    flex-wrap: wrap;
  }

  .task-info {
    flex-basis: calc(100% - 45px);
  }

  .reward {
    margin-left: 34px;
  }

  .delete-button {
    margin-left: auto;
  }
}
</style>
