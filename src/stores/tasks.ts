
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { Task, TaskDifficulty, TaskCategory } from '../types/task'

const STORAGE_KEY = 'lifeworld-tasks'

const rewards: Record<TaskDifficulty, number> = {
  easy: 5,
  medium: 10,
  hard: 20
}

export const useTasksStore = defineStore('tasks', () => {
  const savedData = localStorage.getItem(STORAGE_KEY)

  const initialData = savedData
    ? JSON.parse(savedData)
    : { tasks: [], coins: 120 }

  const tasks = ref<Task[]>(initialData.tasks ?? [])
  const coins = ref<number>(initialData.coins ?? 120)

  watch(
    [tasks, coins],
    () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tasks: tasks.value,
          coins: coins.value
        })
      )
    },
    { deep: true }
  )

  function addTask(
    title: string,
    category: TaskCategory,
    difficulty: TaskDifficulty,
    dueDate: string
  ) {
    const task: Task = {
      id: Date.now(),
      title,
      category,
      difficulty,
      dueDate,
      completed: false,
      rewarded: false
    }

    tasks.value.push(task)
  }

  function toggleTask(id: number) {
  const task = tasks.value.find(item => item.id === id)

  if (!task) return

  const reward = rewards[task.difficulty]

  if (task.completed) {
    task.completed = false

    if (task.rewarded) {
      coins.value -= reward
      task.rewarded = false
    }
  } else {
    task.completed = true
    coins.value += reward
    task.rewarded = true
  }
}

  function deleteTask(id: number) {
    tasks.value = tasks.value.filter(task => task.id !== id)
  }

  return {
    tasks,
    coins,
    addTask,
    toggleTask,
    deleteTask
  }
})
