import { BedDouble, Sun } from "lucide-react";
import { activities, useActivities } from "../state/activities";

export function ActivityPrompt({ hidden }: { hidden: boolean }) {
  const { sleeping, nearBed } = useActivities();
  if (hidden || (!sleeping && !nearBed)) return null;
  return (
    <button
      className="activity-prompt"
      onClick={sleeping ? activities.wake : activities.sleep}
    >
      {sleeping ? <Sun size={18} /> : <BedDouble size={18} />}
      <span>{sleeping ? "Wake up" : "Sleep"}</span>
      <kbd>E</kbd>
    </button>
  );
}
