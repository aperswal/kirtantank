import { useEffect, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import type { MovementInput } from "../lib/input";
import { activities, useActivities } from "../state/activities";
import { requestWalk } from "./Navigation";
import { Hotspot } from "./Hotspot";
import { bedSurface, sleepEndpoints, bedInteraction } from "./room/layout";

const bedside = bedInteraction.approach;
const emptyInput = (): MovementInput => ({
  x: 0,
  z: 0,
  jump: false,
  running: false,
});

export function Activities({
  playerRef,
  walking,
  inputRef,
  blocked,
}: {
  playerRef: RefObject<Group | null>;
  walking: RefObject<boolean>;
  inputRef: RefObject<MovementInput>;
  blocked: boolean;
}) {
  const { sleeping } = useActivities();
  useEffect(() => {
    function wake() {
      const player = playerRef.current;
      if (!player || player.userData.activity !== "sleeping") return;
      player.userData.activity = "idle";
      player.position.set(bedside.x, 0.07, bedside.z);
      player.rotation.set(0, Math.PI / 2, 0);
      inputRef.current = emptyInput();
      activities.update({ sleeping: false, nearBed: true });
    }
    function lieDown() {
      const player = playerRef.current;
      if (!player || blocked) return;
      inputRef.current = emptyInput();
      walking.current = false;
      player.userData.activity = "sleeping";
      player.position.set(
        sleepEndpoints.feet[0],
        bedSurface.center[1] + 0.16,
        sleepEndpoints.feet[2],
      );
      player.rotation.set(-Math.PI / 2, 0, 0);
      activities.update({ sleeping: true, nearBed: false });
    }
    function sleep() {
      if (blocked || activities.get().sleeping) return;
      requestWalk(bedside, lieDown);
    }
    function key(event: KeyboardEvent) {
      const focused = document.activeElement;
      if (
        blocked ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (focused instanceof HTMLElement &&
          focused.closest(
            'input,textarea,select,[contenteditable="true"],[role="dialog"],.room-popover',
          ))
      )
        return;
      const state = activities.get();
      if (
        (event.key.toLowerCase() === "e" || event.key === "Escape") &&
        state.sleeping
      ) {
        event.preventDefault();
        wake();
      } else if (event.key.toLowerCase() === "e" && state.nearBed) {
        event.preventDefault();
        sleep();
      }
    }
    const unbind = activities.bind(sleep, wake);
    window.addEventListener("keydown", key);
    return () => {
      unbind();
      window.removeEventListener("keydown", key);
    };
  }, [blocked, inputRef, playerRef, walking]);
  useEffect(
    () => () => activities.update({ sleeping: false, nearBed: false }),
    [],
  );
  useFrame(() => {
    const player = playerRef.current;
    if (!player || activities.get().sleeping) return;
    const nearBed =
      Math.hypot(player.position.x - bedside.x, player.position.z - bedside.z) <
      1.1;
    if (nearBed !== activities.get().nearBed) activities.update({ nearBed });
  });
  return (
    <Hotspot
      position={[bedSurface.center[0], 1.1, bedSurface.center[2]]}
      label="Sleep"
      hidden={blocked || sleeping}
      onClick={activities.sleep}
    />
  );
}
