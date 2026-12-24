"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { seedWorkspace } from "./workspace-seed";
import type { DemoUser, WorkspaceState } from "./types";

const SESSION_KEY = "vantage.session";
const workspaceKey = (userId: string) => `vantage.workspace.${userId}`;

interface Snapshot {
  ready: boolean;
  user: DemoUser | null;
  workspace: WorkspaceState | null;
}

interface StoreValue extends Snapshot {
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => void;
  update: (mutator: (current: WorkspaceState) => WorkspaceState) => void;
  reset: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

let snapshot: Snapshot = { ready: false, user: null, workspace: null };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

const SERVER_SNAPSHOT: Snapshot = { ready: false, user: null, workspace: null };

function getServerSnapshot(): Snapshot {
  return SERVER_SNAPSHOT;
}

function readClientSnapshot(): Snapshot {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return { ready: true, user: null, workspace: null };
  const user = JSON.parse(raw) as DemoUser;
  const stored = localStorage.getItem(workspaceKey(user.id));
  const workspace = stored ? (JSON.parse(stored) as WorkspaceState) : seedWorkspace(user.id);
  return { ready: true, user, workspace };
}

function persist(nextUser: DemoUser | null, nextWorkspace: WorkspaceState | null) {
  if (!nextUser || !nextWorkspace) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
  localStorage.setItem(workspaceKey(nextUser.id), JSON.stringify(nextWorkspace));
}

function setSnapshot(next: Snapshot) {
  snapshot = next;
  emit();
}

if (typeof window !== "undefined") {
  snapshot = readClientSnapshot();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as { user?: DemoUser; error?: string };
      if (!response.ok || !payload.user) {
        return payload.error ?? "Those demo credentials were not recognised.";
      }
      const next = payload.user;
      const stored = localStorage.getItem(workspaceKey(next.id));
      const nextWorkspace = stored ? (JSON.parse(stored) as WorkspaceState) : seedWorkspace(next.id);
      persist(next, nextWorkspace);
      setSnapshot({ ready: true, user: next, workspace: nextWorkspace });
      return null;
    } catch {
      return "Those demo credentials were not recognised.";
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSnapshot({ ready: true, user: null, workspace: null });
  }, []);

  const update = useCallback((mutator: (current: WorkspaceState) => WorkspaceState) => {
    if (!snapshot.user || !snapshot.workspace) return;
    const next = mutator(snapshot.workspace);
    persist(snapshot.user, next);
    setSnapshot({ ready: true, user: snapshot.user, workspace: next });
  }, []);

  const reset = useCallback(() => {
    if (!snapshot.user) return;
    const next = seedWorkspace(snapshot.user.id);
    persist(snapshot.user, next);
    setSnapshot({ ready: true, user: snapshot.user, workspace: next });
  }, []);

  const value = useMemo(
    () => ({ ...state, login, logout, reset, update }),
    [state, login, logout, reset, update],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("StoreProvider missing");
  return value;
}
