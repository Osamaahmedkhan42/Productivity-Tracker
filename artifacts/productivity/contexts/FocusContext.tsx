import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface FocusSession {
  id: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  label?: string;
}

interface FocusContextValue {
  sessions: FocusSession[];
  loaded: boolean;
  logSession: (session: Omit<FocusSession, "id">) => void;
  clearAll: () => void;
}

const FocusContext = createContext<FocusContextValue | null>(null);
const STORAGE_KEY = "productivity.focus.v1";

const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setSessions(JSON.parse(raw));
      } catch {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)).catch(() => {});
  }, [sessions, loaded]);

  const logSession = useCallback<FocusContextValue["logSession"]>((s) => {
    setSessions((prev) => [{ id: genId(), ...s }, ...prev]);
  }, []);

  const clearAll = useCallback(() => setSessions([]), []);

  const value = useMemo<FocusContextValue>(
    () => ({ sessions, loaded, logSession, clearAll }),
    [sessions, loaded, logSession, clearAll],
  );

  return (
    <FocusContext.Provider value={value}>{children}</FocusContext.Provider>
  );
}

export function useFocus() {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error("useFocus must be used within FocusProvider");
  return ctx;
}
