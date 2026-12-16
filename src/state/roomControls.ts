import { useSyncExternalStore } from "react";

export interface RoomControlState {
  frequency: number;
  sampleRate: number;
  burnerOn: boolean;
  tapOn: boolean;
  flavor: number;
  tvOn: boolean;
}
let snapshot: RoomControlState = {
  frequency: 3,
  sampleRate: 24,
  burnerOn: true,
  tapOn: false,
  flavor: 0,
  tvOn: true,
};
const listeners = new Set<() => void>();

/** Event-driven state shared by physical controls and their accessible card equivalents. */
export const roomControls = {
  get: () => snapshot,
  set(patch: Partial<RoomControlState>) {
    const next = { ...snapshot, ...patch };
    if (
      Object.keys(patch).every(
        (key) =>
          next[key as keyof RoomControlState] ===
          snapshot[key as keyof RoomControlState],
      )
    )
      return;
    snapshot = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
export function useRoomControls() {
  return useSyncExternalStore(
    roomControls.subscribe,
    roomControls.get,
    roomControls.get,
  );
}
