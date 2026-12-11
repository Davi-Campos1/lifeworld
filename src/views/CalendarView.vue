
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTasksStore } from '../stores/tasks'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock3
} from 'lucide-vue-next'

const tasksStore = useTasksStore()

const currentDate = ref(new Date())
const selectedDate = ref(formatDate(new Date()))

function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const monthName = computed(() =>
  new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric'
  }).format(currentDate.value)
)

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const offset = (firstDay.getDay() + 6) % 7
  const totalDays = Math.ceil((offset + lastDay.getDate()) / 7) * 7

  return Array.from({ length: totalDays }, (_, index) => {
    const dayNumber = index - offset + 1
    const date = new Date(year, month, dayNumber)
    const dateString = formatDate(date)

    return {
      number: date.getDate(),
      date: dateString,
      currentMonth: date.getMonth() === month,
      today: dateString === formatDate(new Date()),
      tasks: tasksStore.tasks.filter(task => task.dueDate === dateString)
    }
  })
})

const selectedTasks = computed(() =>
  tasksStore.tasks
    .filter(task => task.dueDate === selectedDate.value)
    .sort((a, b) => Number(a.completed) - Number(b.completed))
)

const selectedDateLabel = computed(() => {
  const date = new Date(`${selectedDate.value}T12:00:00`)

  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date)
})

function changeMonth(amount: number) {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + amount,
    1
  )
}

function goToToday() {
  currentDate.value = new Date()
  selectedDate.value = formatDate(new Date())
}
</script>

<template>
  <div class="page">
    <span class="eyebrow">PLANEJAMENTO</span>
    <h1>Calendário</h1>
    <p class="page-description">
      Tenha uma visão tranquila dos seus dias.
    </p>

    <section class="calendar-card">
      <div class="calendar-header">
        <div class="month-heading">
          <span class="eyebrow">SUA ROTINA</span>
          <h2>{{ monthName }}</h2>
        </div>

        <div class="calendar-actions">
          <button
            class="today-button"
            type="button"
            @click="goToToday"
          >
            Hoje
          </button>

          <button
            class="arrow-button"
            type="button"
            aria-label="Mês anterior"
            @click="changeMonth(-1)"
          >
            <ChevronLeft :size="18" />
          </button>

          <button
            class="arrow-button"
            type="button"
            aria-label="Próximo mês"
            @click="changeMonth(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div class="calendar-grid">
        <div
          v-for="day in ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']"
          :key="day"
          class="weekday"
        >
          {{ day }}
        </div>

        <button
          v-for="day in calendarDays"
          :key="day.date"
          type="button"
          class="day-cell"
          :class="{
            'other-month': !day.currentMonth,
            selected: selectedDate === day.date,
            'is-today': day.today
          }"
          :aria-label="`${day.number}, ${day.tasks.length} tarefas`"
          :aria-pressed="selectedDate === day.date"
          @click="selectedDate = day.date"
        >
          <span class="day-number">{{ day.number }}</span>

          <span v-if="day.tasks.length" class="task-indicators">
            <span
              v-for="task in day.tasks.slice(0, 3)"
              :key="task.id"
              class="task-dot"
              :class="{ completed: task.completed }"
            ></span>
          </span>

          <span v-if="day.tasks.length" class="task-count">
            {{ day.tasks.length }}
          </span>
        </button>
      </div>

      <div class="calendar-legend">
        <span>
          <i class="legend-dot"></i>
          Pendentes
        </span>
        <span>
          <i class="legend-dot done"></i>
          Concluídas
        </span>
      </div>
    </section>

    <section class="agenda-card">
      <div class="agenda-header">
        <div class="agenda-title">
          <span class="eyebrow">SUA AGENDA</span>
          <h2>{{ selectedDateLabel }}</h2>
        </div>

        <CalendarDays :size="23" />
      </div>

      <div v-if="selectedTasks.length" class="agenda-list">
        <article
          v-for="task in selectedTasks"
          :key="task.id"
          class="agenda-task"
        >
          <div
            class="agenda-icon"
            :class="{ completed: task.completed }"
          >
            <CheckCircle2 :size="19" />
          </div>

          <div class="agenda-task-info">
            <strong :class="{ 'task-done': task.completed }">
              {{ task.title }}
            </strong>

            <span>
              {{ task.category }} ·
              {{ task.difficulty === 'easy'
                ? 'Fácil'
                : task.difficulty === 'medium'
                  ? 'Média'
                  : 'Difícil' }}
            </span>
          </div>

          <span
            class="task-status"
            :class="{ completed: task.completed }"
          >
            {{ task.completed ? 'Concluída' : 'Pendente' }}
          </span>
        </article>
      </div>

      <div v-else class="empty-agenda">
        <Clock3 :size="28" />
        <p>Nenhuma tarefa cadastrada para este dia.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page {
  width: 100%;
  min-width: 0;
  padding: 10px 0 30px;
}

.eyebrow {
  font-size: 9px;
  letter-spacing: 1.5px;
  color: #8a9b7d;
  font-weight: 800;
}

h1 {
  font: 38px Georgia, serif;
  color: #596b52;
  margin: 10px 0;
}

.page-description {
  font-size: 13px;
  color: #92988b;
  line-height: 1.5;
}

.calendar-card,
.agenda-card {
  width: 100%;
  min-width: 0;
  margin-top: 25px;
  background: #fffefa;
  border: 1px solid #eceee6;
  border-radius: 20px;
  padding: 24px;
}

.calendar-header,
.agenda-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 25px;
  min-width: 0;
}

.month-heading,
.agenda-title {
  min-width: 0;
}

.calendar-header h2,
.agenda-header h2 {
  font: 25px Georgia, serif;
  color: #65745c;
  margin: 7px 0 0;
  text-transform: capitalize;
  overflow-wrap: anywhere;
}

.calendar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.today-button,
.arrow-button {
  border: 1px solid #e8ebe2;
  background: #f9faf5;
  color: #718568;
  border-radius: 10px;
  cursor: pointer;
  height: 38px;
}

.today-button {
  padding: 0 12px;
  font-size: 12px;
}

.arrow-button {
  width: 38px;
  display: grid;
  place-items: center;
}

.today-button:hover,
.arrow-button:hover {
  background: #eaf0e5;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 7px;
  width: 100%;
}

.weekday {
  text-align: center;
  color: #a0a397;
  font-size: 11px;
  font-weight: 700;
  padding-bottom: 10px;
}

.day-cell {
  min-width: 0;
  min-height: 76px;
  border: 1px solid transparent;
  background: #fafaf6;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 7px;
  padding: 10px 3px;
  cursor: pointer;
  color: #687261;
}

.day-cell:hover {
  background: #f0f3eb;
}

.day-cell.other-month {
  opacity: 0.35;
}

.day-cell.selected {
  border-color: #91a985;
  background: #edf2e9;
}

.day-cell.is-today .day-number {
  background: #849b78;
  color: white;
  border-radius: 50%;
}

.day-number {
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  font-size: 12px;
}

.task-indicators {
  display: flex;
  gap: 3px;
}

.task-dot,
.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d5a47f;
}

.task-dot.completed,
.legend-dot.done {
  background: #91a985;
}

.task-count {
  font-size: 9px;
  color: #9a9d91;
}

.calendar-legend {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 20px;
  color: #92988b;
  font-size: 11px;
}

.calendar-legend span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  flex-shrink: 0;
}

.agenda-header > svg {
  flex-shrink: 0;
  color: #8a9b7d;
}

.agenda-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.agenda-task {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 13px;
  border: 1px solid #eff0e9;
  border-radius: 13px;
}

.agenda-icon {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: #f8eee5;
  color: #c28b6e;
}

.agenda-icon.completed {
  background: #eaf0e5;
  color: #849b78;
}

.agenda-task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.agenda-task-info strong {
  font-size: 13px;
  color: #596454;
  overflow-wrap: anywhere;
  line-height: 1.4;
}

.agenda-task-info span {
  color: #a0a397;
  font-size: 11px;
}

.task-done {
  text-decoration: line-through;
  opacity: 0.6;
}

.task-status {
  flex-shrink: 0;
  font-size: 10px;
  color: #c28b6e;
}

.task-status.completed {
  color: #8a9b7d;
}

.empty-agenda {
  padding: 30px 10px;
  text-align: center;
  color: #a0ad96;
}

.empty-agenda p {
  font-size: 12px;
  color: #92988b;
  line-height: 1.5;
}

@media (max-width: 600px) {
  .calendar-card,
  .agenda-card {
    padding: 15px;
    border-radius: 16px;
  }

  .calendar-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
    margin-bottom: 18px;
  }

  .calendar-header h2,
  .agenda-header h2 {
    font-size: 22px;
  }

  .calendar-actions {
    width: 100%;
  }

  .today-button {
    margin-right: auto;
  }

  .calendar-grid {
    gap: 4px;
  }

  .weekday {
    font-size: 10px;
    padding-bottom: 7px;
  }

  .day-cell {
    min-height: 62px;
    gap: 5px;
    padding: 6px 1px;
    border-radius: 9px;
  }

  .day-number {
    width: 23px;
    height: 23px;
    font-size: 11px;
  }

  .task-dot {
    width: 5px;
    height: 5px;
  }

  .task-count {
    font-size: 8px;
  }

  .calendar-legend {
    gap: 12px;
    font-size: 10px;
    margin-top: 15px;
  }

  .agenda-task {
    gap: 9px;
    padding: 11px;
  }

  .task-status {
    display: none;
  }
}

@media (max-width: 380px) {
  .calendar-card,
  .agenda-card {
    padding: 11px;
  }

  .calendar-grid {
    gap: 3px;
  }

  .day-cell {
    min-height: 55px;
  }

  .day-number {
    width: 21px;
    height: 21px;
    font-size: 10px;
  }

  .calendar-legend {
    gap: 9px;
    font-size: 9px;
  }
}
</style>
