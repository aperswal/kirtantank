import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { RoomUI } from "./components/RoomUI";
import { ActivityPrompt } from "./components/ActivityPrompt";
import { activities } from "./state/activities";
import type { MovementInput } from "./lib/input";
import { findSection } from "./content/portfolio";
import { RoomAudio } from "./lib/audio";

const World = lazy(() => import("./scene/World"));
function hashSelection() {
  const id = window.location.hash.slice(1);
  return findSection(id) ? id : null;
}

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function App() {
  const [active, setActive] = useState<string | null>(hashSelection);
  const [resetKey, setResetKey] = useState(0);
  const [night, setNight] = useState(true);
  const [sound, setSound] = useState(false);
  const [quality, setQuality] = useState<"high" | "low">(() =>
    window.matchMedia("(max-width: 700px)").matches ? "low" : "high",
  );
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<MovementInput>({
    x: 0,
    z: 0,
    jump: false,
    running: false,
  });
  const audio = useRef<RoomAudio | null>(null);
  const audioWanted = useRef(false);
  const audioRequest = useRef(0);
  const mounted = useRef(true);

  const onSelect = useCallback((id: string) => {
    if (!findSection(id)) return;
    setActive(id);
    if (hashSelection() !== id) window.history.pushState(null, "", `#${id}`);
    inputRef.current = { x: 0, z: 0, jump: false, running: false };
  }, []);
  const onClose = useCallback(() => {
    setActive(null);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }, []);
  const failed = useCallback(() => {
    inputRef.current = { x: 0, z: 0, jump: false, running: false };
    document.body.style.cursor = "";
    setError(true);
    setReady(true);
  }, []);
  const loaded = useCallback(() => setReady(true), []);

  useEffect(() => {
    const sync = () => {
      setActive(hashSelection());
      inputRef.current = { x: 0, z: 0, jump: false, running: false };
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      audioWanted.current = false;
      audioRequest.current += 1;
      audio.current?.dispose();
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    if (!("WebGL2RenderingContext" in window)) failed();
  }, [failed]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        audioWanted.current = false;
        audioRequest.current += 1;
        void audio.current?.stop().catch(() => undefined);
        setSound(false);
        inputRef.current = { x: 0, z: 0, jump: false, running: false };
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const toggleSound = async () => {
    const request = ++audioRequest.current;
    const wanted = !audioWanted.current;
    audioWanted.current = wanted;
    try {
      if (wanted) {
        audio.current ??= new RoomAudio();
        await audio.current.start();
      } else {
        await audio.current?.stop();
      }
      if (mounted.current && request === audioRequest.current)
        setSound(wanted && !document.hidden);
    } catch {
      if (mounted.current && request === audioRequest.current) {
        audioWanted.current = false;
        setSound(false);
      }
    }
  };

  return (
    <main className="experience" aria-label="Kirtan Tank’s interactive room">
      <div className="room-canvas" aria-hidden={error || undefined}>
        {!error && (
          <SceneBoundary onError={failed}>
            <Suspense fallback={null}>
              <World
                active={active}
                onSelect={onSelect}
                resetKey={resetKey}
                night={night}
                quality={quality}
                inputRef={inputRef}
                onReady={loaded}
                onError={failed}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <div className="scene-vignette" />
      <ActivityPrompt hidden={!!active || error} />
      <RoomUI
        active={active}
        onSelect={onSelect}
        onClose={onClose}
        onReset={() => {
          activities.wake();
          inputRef.current = { x: 0, z: 0, jump: false, running: false };
          setResetKey((key) => key + 1);
        }}
        night={night}
        onNight={() => setNight((value) => !value)}
        sound={sound}
        onSound={() => void toggleSound()}
        quality={quality}
        onQuality={() =>
          setQuality((value) => (value === "high" ? "low" : "high"))
        }
        inputRef={inputRef}
        ready={ready}
        error={error}
      />
    </main>
  );
}
