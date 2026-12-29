"use client";

import { useSyncExternalStore } from "react";

const COMPANY_NAME_KEY = "co";

interface StoredName {
  readonly readable: boolean;
  readonly value: string;
}

let memory = "";
const listeners = new Set<() => void>();

function read(): StoredName {
  if (typeof window === "undefined") return { readable: false, value: "" };
  try {
    return { readable: true, value: window.sessionStorage.getItem(COMPANY_NAME_KEY) ?? "" };
  } catch (error) {
    if (error instanceof Error) return { readable: false, value: "" };
    throw error;
  }
}

function snapshot(): string {
  const stored = read();
  if (!stored.readable) return memory;
  if (stored.value !== "" && memory.trim() === stored.value) return memory;
  memory = stored.value;
  return memory;
}

function serverSnapshot(): string {
  return "";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function saveCompanyName(name: string): void {
  memory = name;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(COMPANY_NAME_KEY, name.trim());
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      // Storage can be blocked; the name stays in memory for this visit.
    }
  }
  for (const listener of listeners) listener();
}

/** The company name, kept for the whole tab and shared by every form and sign on the page. */
export function useCompanyName(): string {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
