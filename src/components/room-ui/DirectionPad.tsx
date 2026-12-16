import { useEffect, type RefObject } from "react";
import {
  ChevronUp,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import type { MovementInput } from "../../lib/input";

export function DirectionPad({
  inputRef,
}: {
  inputRef: RefObject<MovementInput>;
}) {
  function stop() {
    inputRef.current = { ...inputRef.current, x: 0, z: 0 };
  }
  useEffect(() => {
    const clear = () => {
      inputRef.current = { x: 0, z: 0, jump: false, running: false };
    };
    window.addEventListener("blur", clear);
    return () => {
      clear();
      window.removeEventListener("blur", clear);
    };
  }, [inputRef]);
  return (
    <div className="room-dpad" aria-label="Move character">
      {[
        {
          label: "Move forward",
          icon: ChevronUp,
          x: 0,
          z: -1,
          className: "dpad-up",
        },
        {
          label: "Move left",
          icon: ChevronLeft,
          x: -1,
          z: 0,
          className: "dpad-left",
        },
        {
          label: "Move backward",
          icon: ChevronDown,
          x: 0,
          z: 1,
          className: "dpad-down",
        },
        {
          label: "Move right",
          icon: ChevronRight,
          x: 1,
          z: 0,
          className: "dpad-right",
        },
      ].map(({ label, icon: Icon, x, z, className }) => (
        <button
          key={label}
          className={className}
          aria-label={label}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            inputRef.current = { ...inputRef.current, x, z };
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
        >
          <Icon size={21} />
        </button>
      ))}
      <button
        className="dpad-jump"
        onClick={() => {
          inputRef.current = { ...inputRef.current, jump: true };
        }}
        aria-label="Jump"
      >
        <ArrowUpFromLine size={17} />
        <span>Jump</span>
      </button>
    </div>
  );
}
