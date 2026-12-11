
export type TaskDifficulty = 'easy' | 'medium' | 'hard'

export type TaskCategory =
  | 'Pessoal'
  | 'Estudos'
  | 'Trabalho'
  | 'Casa'
  | 'Saúde'
  | 'Outros'

export interface Task {
  id: number
  title: string
  category: TaskCategory
  difficulty: TaskDifficulty
  dueDate: string
  completed: boolean
  rewarded: boolean
}
