export type Horizon = 'all' | 'week' | 'month' | 'year' | 'life';

export type Category = string;

export interface CategoryItem {
  id: string;
  name: string;
  color: string; // Tailwind text color
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
}

export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  subtasks: Subtask[];
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: Category;
  horizon: Exclude<Horizon, 'all'>;
  startDate?: string;
  targetDate: string;
  completed: boolean;
  tasks: Task[];
  notes: Note[];
  difficulty?: 'none' | 'easy' | 'medium' | 'hard';
}
