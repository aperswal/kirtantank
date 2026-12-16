import { useSyncExternalStore } from "react";

type ActivityState = { sleeping: boolean; nearBed: boolean };
let state: ActivityState = { sleeping: false, nearBed: false };
const listeners = new Set<() => void>();
let sleepAction: (() => void) | undefined;
let wakeAction: (() => void) | undefined;
export const activities = {
  get: () => state,
  update(patch: Partial<ActivityState>) {
    const next = { ...state, ...patch };
    if (next.sleeping === state.sleeping && next.nearBed === state.nearBed)
      return;
    state = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  sleep: () => sleepAction?.(),
  wake: () => wakeAction?.(),
  bind(sleep: () => void, wake: () => void) {
    sleepAction = sleep;
    wakeAction = wake;
    return () => {
      if (sleepAction === sleep) {
        sleepAction = undefined;
        wakeAction = undefined;
      }
    };
  },
};
export const useActivities = () =>
  useSyncExternalStore(activities.subscribe, activities.get, activities.get);
