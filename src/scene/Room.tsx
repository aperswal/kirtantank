import type { RoomProps } from "./room/primitives";
import { Architecture } from "./room/Architecture";
import { Desk } from "./room/Electronics";
import { Kitchen } from "./room/Kitchen";
import { Details } from "./room/Furnishings";
import { Television } from "./room/Television";

export function Room(props: RoomProps) {
  return (
    <group>
      <Architecture night={props.night} />
      <Desk {...props} />
      <Kitchen {...props} />
      <Details {...props} />
      <Television night={props.night} hidden={!!props.active} />
    </group>
  );
}
