export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // ISO Date string YYYY-MM-DD or "" for backlog
  completed: boolean;
  category: 'work' | 'health' | 'personal' | 'study';
}

export interface DayStats {
  date: string;
  total: number;
  completed: number;
}

export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalCompleted: number;
  completionRate: number;
}

export enum ViewMode {
  CALENDAR = 'CALENDAR',
  STATS = 'STATS',
  BACKLOG = 'BACKLOG'
}

export const CATEGORY_COLORS = {
  work: 'bg-blue-100 text-blue-700 border-blue-200',
  health: 'bg-green-100 text-green-700 border-green-200',
  personal: 'bg-purple-100 text-purple-700 border-purple-200',
  study: 'bg-amber-100 text-amber-700 border-amber-200',
};