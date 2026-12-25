export interface ToastMessage {
  readonly text: string;
  /** Given, the toast offers to take the action back. */
  readonly undo?: () => void;
  readonly ms?: number;
}

export interface ShownToast extends ToastMessage {
  readonly id: number;
  readonly open: boolean;
}

export const NO_TOASTS: readonly ShownToast[] = [];

let toasts = NO_TOASTS;
let lastId = 0;
const listeners = new Set<() => void>();

function publish(next: readonly ShownToast[]): void {
  toasts = next;
  for (const listener of listeners) listener();
}

export function toast(message: ToastMessage): void {
  lastId += 1;
  // A closed one has to stay until now, or it would vanish before its fade ends.
  publish([...toasts.filter((shown) => shown.open), { ...message, id: lastId, open: true }]);
}

export function close(id: number): void {
  publish(toasts.map((shown) => (shown.id === id ? { ...shown, open: false } : shown)));
}

// The button stays in the page while its toast fades, where it must no longer do anything.
export function takeBack(id: number): void {
  const shown = toasts.find((candidate) => candidate.id === id);
  if (!shown?.open) return;
  // Closed first, so that whatever undo does, it cannot be run for this toast again.
  close(id);
  shown.undo?.();
}

export const current = (): readonly ShownToast[] => toasts;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
