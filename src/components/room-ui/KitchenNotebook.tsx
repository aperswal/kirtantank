import { Droplets, Flame } from "lucide-react";
import { roomControls, useRoomControls } from "../../state/roomControls";

const flavors = [
  { name: "Bright", ingredients: "Lemon · ginger · a pinch of salt" },
  { name: "Warm", ingredients: "Cumin · brown butter · black pepper" },
  { name: "Fresh", ingredients: "Basil · lime · green chilli" },
];

export function KitchenNotebook() {
  const { flavor, burnerOn, tapOn } = useRoomControls();
  return (
    <div className="kitchen-notebook">
      <div
        className="kitchen-switches"
        role="group"
        aria-label="Kitchen controls"
      >
        <button
          aria-label="Stove"
          aria-pressed={burnerOn}
          onClick={() => roomControls.set({ burnerOn: !burnerOn })}
        >
          <Flame size={17} />
          <span>Stove</span>
          <small>{burnerOn ? "On" : "Off"}</small>
        </button>
        <button
          aria-label="Tap"
          aria-pressed={tapOn}
          onClick={() => roomControls.set({ tapOn: !tapOn })}
        >
          <Droplets size={17} />
          <span>Tap</span>
          <small>{tapOn ? "On" : "Off"}</small>
        </button>
      </div>
      <div className="ingredient-tabs" aria-label="Choose a flavor">
        {flavors.map((choice, index) => (
          <button
            key={choice.name}
            type="button"
            aria-pressed={flavor === index}
            onClick={() => roomControls.set({ flavor: index })}
          >
            {choice.name}
          </button>
        ))}
      </div>
      <p className="ingredient-list">{flavors[flavor]?.ingredients}</p>
    </div>
  );
}
