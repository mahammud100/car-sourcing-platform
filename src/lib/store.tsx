"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { seedWorkspace } from "./workspace-seed";
import type { DemoUser, WorkspaceState } from "./types";

const workspaceKey = (userId: string) => `vantage.workspace.${userId}`;

interface Snapshot {
  ready: boolean;
  user: DemoUser | null;
  workspace: WorkspaceState | null;
}

interface StoreValue extends Snapshot {
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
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

function workspaceFor(user: DemoUser): WorkspaceState {
  const stored = localStorage.getItem(workspaceKey(user.id));
  return stored ? (JSON.parse(stored) as WorkspaceState) : seedWorkspace(user.id);
}

function persistWorkspace(user: DemoUser, workspace: WorkspaceState) {
  localStorage.setItem(workspaceKey(user.id), JSON.stringify(workspace));
}

function setSnapshot(next: Snapshot) {
  snapshot = next;
  emit();
}

async function hydrateFromSession() {
  try {
    const response = await fetch("/api/session", { credentials: "same-origin" });
    const payload = (await response.json()) as { user?: DemoUser | null };
    if (!response.ok || !payload.user) {
      setSnapshot({ ready: true, user: null, workspace: null });
      return;
    }
    const workspace = workspaceFor(payload.user);
    persistWorkspace(payload.user, workspace);
    setSnapshot({ ready: true, user: payload.user, workspace });
  } catch {
    setSnapshot({ ready: true, user: null, workspace: null });
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    void hydrateFromSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as { user?: DemoUser; error?: string };
      if (!response.ok || !payload.user) {
        return payload.error ?? "Those demo credentials were not recognised.";
      }
      const next = payload.user;
      const nextWorkspace = workspaceFor(next);
      persistWorkspace(next, nextWorkspace);
      setSnapshot({ ready: true, user: next, workspace: nextWorkspace });
      return null;
    } catch {
      return "Those demo credentials were not recognised.";
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // The desk still clears local state if the session cookie cannot be reached.
    }
    setSnapshot({ ready: true, user: null, workspace: null });
  }, []);

  const update = useCallback((mutator: (current: WorkspaceState) => WorkspaceState) => {
    if (!snapshot.user || !snapshot.workspace) return;
    const next = mutator(snapshot.workspace);
    persistWorkspace(snapshot.user, next);
    setSnapshot({ ready: true, user: snapshot.user, workspace: next });
  }, []);

  const reset = useCallback(() => {
    if (!snapshot.user) return;
    const next = seedWorkspace(snapshot.user.id);
    persistWorkspace(snapshot.user, next);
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
