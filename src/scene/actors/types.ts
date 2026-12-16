import type { RefObject } from "react";
import type { Group } from "three";

export interface ActorsProps {
  playerRef: RefObject<Group | null>;
  walking: RefObject<boolean>;
  onSelect: (id: string) => void;
  night: boolean;
  active?: string | null;
}
