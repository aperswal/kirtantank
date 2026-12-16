import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type RefObject,
} from "react";
import { useFrame } from "@react-three/fiber";
import { Group, Vector3 } from "three";

export const HotspotLayer =
  createContext<RefObject<HTMLDivElement | null> | null>(null);

/** Screen-space controls keep one DOM owner; no nested React roots inside the renderer. */
export function Hotspot({
  position = [0, 0, 0],
  label,
  hidden = false,
  onClick,
}: {
  position?: [number, number, number];
  label: string;
  hidden?: boolean;
  onClick: () => void;
}) {
  const layer = useContext(HotspotLayer);
  const anchor = useRef<Group>(null);
  const element = useRef<HTMLDivElement | null>(null);
  const callback = useRef(onClick);
  const point = useRef(new Vector3());
  callback.current = onClick;
  useEffect(() => {
    const host = layer?.current;
    if (!host) return;
    const wrapper = document.createElement("div");
    wrapper.className = "hotspot-anchor";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hotspot";
    button.setAttribute("aria-label", label);
    const icon = document.createElement("span");
    icon.className = "hotspot-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "+";
    const tooltip = document.createElement("span");
    tooltip.className = "hotspot-label";
    tooltip.textContent = label;
    button.append(icon, tooltip);
    const select = (event: MouseEvent) => {
      event.stopPropagation();
      callback.current();
    };
    button.addEventListener("click", select);
    wrapper.append(button);
    host.append(wrapper);
    element.current = wrapper;
    return () => {
      button.removeEventListener("click", select);
      wrapper.remove();
      element.current = null;
    };
  }, [layer, label]);
  useFrame(({ camera, size }) => {
    const node = element.current;
    if (!node || !anchor.current) return;
    anchor.current.getWorldPosition(point.current);
    point.current.project(camera);
    const visible =
      !hidden &&
      point.current.z > -1 &&
      point.current.z < 1 &&
      Math.abs(point.current.x) < 1.08 &&
      Math.abs(point.current.y) < 1.08;
    node.hidden = !visible;
    if (visible) {
      node.style.transform = `translate3d(${((point.current.x + 1) * size.width) / 2}px,${((1 - point.current.y) * size.height) / 2}px,0)`;
      node.style.zIndex = String(Math.round((1 - point.current.z) * 100));
    }
  });
  return <group ref={anchor} position={position} />;
}
