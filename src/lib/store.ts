import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Priority, RiskLevel, calculateUrgency, determineRiskLevel } from './scoring';
import demoTasks from '../../data/demoTasks.json';

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priority: Priority;
  estimatedHours: number;
  category: string;
  status: 'pending' | 'completed';
  createdAt: string;
  // Computed fields
  urgencyScore?: number;
  riskLevel?: RiskLevel;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  agentName?: 'Planner' | 'Risk' | 'Recovery';
  content: string;
  timestamp: string;
  schedule?: { title: string, start: string, end: string, description?: string }[];
}

interface AppState {
  tasks: Task[];
  messages: ChatMessage[];
  initializeTasks: () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'status' | 'urgencyScore' | 'riskLevel'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  evaluateRisks: () => void; // Recalculates urgency & risk for all tasks
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      tasks: [],
      messages: [
        {
          id: 'system-init',
          role: 'agent',
          agentName: 'Planner',
          content: 'Hello. I am your Planner Agent. Ready to optimize your schedule.',
          timestamp: new Date().toISOString()
        }
      ],
      initializeTasks: () => {
        const { tasks } = get();
        if (tasks.length === 0) {
          // Initialize with demo data if empty
          const seededTasks = (demoTasks as any[]).map(t => {
            const urgency = calculateUrgency(t.priority as Priority, t.deadline, t.estimatedHours);
            return {
              ...t,
              urgencyScore: urgency,
              riskLevel: determineRiskLevel(urgency, t.deadline, t.estimatedHours)
            };
          });
          set({ tasks: seededTasks as Task[] });
        } else {
          // Just re-evaluate risks on load
          get().evaluateRisks();
        }
      },
      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        newTask.urgencyScore = calculateUrgency(newTask.priority, newTask.deadline, newTask.estimatedHours);
        newTask.riskLevel = determineRiskLevel(newTask.urgencyScore, newTask.deadline, newTask.estimatedHours);
        
        set((state) => ({ tasks: [...state.tasks, newTask] }));
      },
      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id === id) {
              const updated = { ...t, ...updates };
              updated.urgencyScore = calculateUrgency(updated.priority, updated.deadline, updated.estimatedHours);
              updated.riskLevel = determineRiskLevel(updated.urgencyScore, updated.deadline, updated.estimatedHours);
              return updated;
            }
            return t;
          })
        }));
      },
      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id)
        }));
      },
      addMessage: (msgData) => {
        const newMsg: ChatMessage = {
          ...msgData,
          id: `msg-${Date.now()}`,
          timestamp: new Date().toISOString()
        };
        set((state) => {
          const newMessages = [...state.messages, newMsg];
          // Cap to last 20 messages
          if (newMessages.length > 20) {
            return { messages: newMessages.slice(newMessages.length - 20) };
          }
          return { messages: newMessages };
        });
      },
      evaluateRisks: () => {
        set((state) => ({
          tasks: state.tasks.map(t => {
            if (t.status === 'completed') return t;
            const urgencyScore = calculateUrgency(t.priority, t.deadline, t.estimatedHours);
            const riskLevel = determineRiskLevel(urgencyScore, t.deadline, t.estimatedHours);
            return { ...t, urgencyScore, riskLevel };
          })
        }));
      }
    }),
    {
      name: 'deadline-demon-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tasks: state.tasks }), // Only persist tasks, not chat history
    }
  )
);
