import { Engineer } from "./actors/Engineer";
import { Bunny } from "./actors/Bunny";
import type { ActorsProps } from "./actors/types";

export function Actors({ playerRef, walking, onSelect, active }: ActorsProps) {
  return (
    <>
      <Engineer playerRef={playerRef} walking={walking} />
      <Bunny onSelect={onSelect} playerRef={playerRef} active={active} />
    </>
  );
}
