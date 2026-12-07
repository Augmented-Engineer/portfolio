export type NavigationTab = 
  | 'dashboard' 
  | 'projects' 
  | 'tasks' 
  | 'notes' 
  | 'ideas' 
  | 'docs' 
  | 'analytics' 
  | 'settings';

export type Priority = 'low' | 'medium' | 'high';

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: 'pending' | 'completed';
  dueDate?: string;
  priority: Priority;
  createdAt?: string;
  subtasks?: SubTask[];
}

export interface Project {
  rootPath?: string;
  id: string;
  name: string;
  description?: string;
  category?: string;
  deadline?: string;
  progress: number;
  totalTasks: number;
  color?: string;
  status: 'active' | 'archived';
}

export interface Note {
  id: string;
  projectId?: string;
  title: string;
  content?: string;
  tags?: string[];
  createdAt?: string;
  isIdea?: boolean;
  dateText?: string;
  preview?: string;
}

export interface Idea {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'new' | 'in-progress' | 'completed';
  createdAt?: string;
}

export interface DocVersion {
  id: string;
  version: string;
  title: string;
  changelog: string;
  content: string;
  createdAt: string;
}

export interface ProjectDoc {
  id: string;
  projectId: string;
  title: string;
  category: string;
  currentVersion: string;
  updatedAt: string;
  versions: DocVersion[];
}

export interface EventItem {
  id: string;
  title: string;
  date?: string;
  time?: string;
  timeText?: string;
  projectId?: string;
  type?: 'meeting' | 'deadline' | 'review' | 'release';
  color?: string;
  dateText?: string;
}

export interface AppData {
  projects: Project[];
  tasks: Task[];
  notes: Note[];
  ideas?: Idea[];
  docs?: ProjectDoc[];
  events?: EventItem[];
}
