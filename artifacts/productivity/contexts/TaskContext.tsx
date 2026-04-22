import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Priority = "low" | "med" | "high";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  priority: Priority;
  completed: boolean;
  createdAt: number;
  completedAt?: number;
  dueDate: string; // YYYY-MM-DD
}

interface TaskContextValue {
  tasks: Task[];
  loaded: boolean;
  addTask: (input: { title: string; notes?: string; priority: Priority; dueDate: string }) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);
const STORAGE_KEY = "productivity.tasks.v1";

const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setTasks(JSON.parse(raw));
      } catch {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {});
  }, [tasks, loaded]);

  const addTask = useCallback<TaskContextValue["addTask"]>((input) => {
    setTasks((prev) => [
      {
        id: genId(),
        title: input.title.trim(),
        notes: input.notes?.trim() || undefined,
        priority: input.priority,
        completed: false,
        createdAt: Date.now(),
        dueDate: input.dueDate,
      },
      ...prev,
    ]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? Date.now() : undefined,
            }
          : t,
      ),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const value = useMemo<TaskContextValue>(
    () => ({ tasks, loaded, addTask, toggleTask, deleteTask, updateTask }),
    [tasks, loaded, addTask, toggleTask, deleteTask, updateTask],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within TaskProvider");
  return ctx;
}
