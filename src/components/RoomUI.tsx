import { useEffect, useRef, useState, type RefObject } from "react";
import {
  AudioLines,
  CircleHelp,
  Footprints,
  Maximize2,
  Menu,
  Moon,
  MousePointer2,
  RotateCcw,
  Settings2,
  Sun,
  Volume2,
  VolumeX,
  X,
  ChevronRight,
} from "lucide-react";
import { findSection, portfolioSections } from "../content/portfolio";
import type { MovementInput } from "../lib/input";
import { DirectionPad } from "./room-ui/DirectionPad";
import { SectionCard } from "./room-ui/SectionCard";
import { sectionIcons } from "./room-ui/section-icons";
import "../ui.css";

export interface RoomUIProps {
  active: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
  onReset: () => void;
  night: boolean;
  onNight: () => void;
  sound: boolean;
  onSound: () => void;
  quality: "high" | "low";
  onQuality: () => void;
  inputRef: RefObject<MovementInput>;
  ready: boolean;
  error?: boolean;
}

export function RoomUI(props: RoomUIProps) {
  const {
    active,
    onSelect,
    onClose,
    onReset,
    night,
    onNight,
    sound,
    onSound,
    quality,
    onQuality,
    inputRef,
    ready,
    error,
  } = props;
  const [help, setHelp] = useState(false);
  const [settings, setSettings] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);
  const indexButton = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const originRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const section = findSection(active);

  useEffect(() => {
    if (active) {
      setIndexOpen(false);
      setHelp(false);
      setSettings(false);
      if (!wasOpen.current)
        originRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
      cardRef.current?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      if (originRef.current?.closest(".room-index-items"))
        indexButton.current?.focus({ preventScroll: true });
      else originRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = Boolean(active);
  }, [active]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (settings) {
        setSettings(false);
        settingsButton.current?.focus();
      } else if (help) {
        setHelp(false);
        helpButton.current?.focus();
      } else if (indexOpen) {
        setIndexOpen(false);
        indexButton.current?.focus();
      } else if (active) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onClose, settings, help, indexOpen]);

  return (
    <div
      className={`room-ui ${active ? "has-open-card" : ""} ${error ? "room-ui-fallback" : ""}`}
    >
      <a
        href="#room-index"
        className="room-skip"
        onClick={() => {
          onClose();
          setIndexOpen(true);
        }}
      >
        Skip to sections
      </a>
      <header className="room-header">
        <button
          className="room-brand"
          type="button"
          onClick={() => {
            onClose();
            onReset();
          }}
          aria-label="Kirtan Tank, return to room overview"
        >
          <span className="room-monogram">
            kt<span>.</span>
          </span>
          <span className="room-brand-text">KIRTAN TANK</span>
        </button>
        <div className="room-header-actions">
          <button
            className="room-icon-button"
            type="button"
            aria-label={sound ? "Mute room sounds" : "Enable room sounds"}
            aria-pressed={sound}
            onClick={onSound}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button
            className={`room-icon-button ${settings ? "is-active" : ""}`}
            ref={settingsButton}
            type="button"
            aria-label="Room settings"
            aria-expanded={settings}
            onClick={() => {
              setSettings(!settings);
              setHelp(false);
              setIndexOpen(false);
            }}
          >
            <Settings2 size={18} />
          </button>
          <button
            ref={indexButton}
            className="room-sections-trigger"
            aria-label="Sections"
            aria-expanded={indexOpen}
            aria-controls="room-index"
            onClick={() => {
              setIndexOpen(!indexOpen);
              setSettings(false);
              setHelp(false);
            }}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {settings && (
        <div className="room-settings room-popover">
          <div className="room-popover-title">
            Settings
            <button
              aria-label="Close settings"
              className="room-icon-button"
              onClick={() => {
                setSettings(false);
                settingsButton.current?.focus();
              }}
            >
              <X size={18} />
            </button>
          </div>
          <button className="room-setting-row" onClick={onNight}>
            {night ? <Moon size={18} /> : <Sun size={18} />}
            <span>Light</span>
            <strong>{night ? "Night" : "Day"}</strong>
          </button>
          <button className="room-setting-row" onClick={onQuality}>
            <Maximize2 size={18} />
            <span>Graphics</span>
            <strong>{quality === "high" ? "Detailed" : "Light"}</strong>
          </button>
        </div>
      )}

      <nav
        id="room-index"
        tabIndex={-1}
        aria-label="Portfolio sections"
        className={`room-index ${indexOpen ? "is-expanded" : ""}`}
        hidden={!indexOpen}
      >
        <div className="room-index-items">
          {portfolioSections.map((item) => {
            const Icon = sectionIcons[item.id];
            return (
              <button
                key={item.id}
                className="room-index-item"
                onClick={() => {
                  setIndexOpen(false);
                  onSelect(item.id);
                  if (active === item.id)
                    cardRef.current?.focus({ preventScroll: true });
                }}
              >
                <span className="room-index-icon">
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                <span>{item.label}</span>
                <ChevronRight size={14} />
              </button>
            );
          })}
        </div>
      </nav>

      {section && (
        <SectionCard
          key={section.id}
          section={section}
          cardRef={cardRef}
          onClose={onClose}
          onSelect={onSelect}
        />
      )}

      <div className="room-bottom">
        <div
          className="room-controls"
          role="group"
          aria-label="Room navigation"
        >
          <p className="room-control-hint">Drag to rotate · Click to walk</p>
          <button
            className="room-icon-button room-reset"
            aria-label="Reset room view"
            onClick={onReset}
          >
            <RotateCcw size={18} />
          </button>
          <button
            className={`room-icon-button ${help ? "is-active" : ""}`}
            ref={helpButton}
            aria-label="How to explore"
            aria-expanded={help}
            onClick={() => {
              setHelp(!help);
              setSettings(false);
              setIndexOpen(false);
            }}
          >
            <CircleHelp size={18} />
          </button>
        </div>
      </div>

      {help && (
        <div className="room-help room-popover">
          <div className="room-popover-title">
            Controls
            <button
              className="room-icon-button"
              aria-label="Close help"
              onClick={() => {
                setHelp(false);
                helpButton.current?.focus();
              }}
            >
              <X size={18} />
            </button>
          </div>
          <dl>
            <div>
              <dt>
                <MousePointer2 size={18} />
                Orbit
              </dt>
              <dd>Drag to rotate. Scroll or pinch to zoom.</dd>
            </div>
            <div>
              <dt>
                <Footprints size={18} />
                Walk
              </dt>
              <dd>WASD to walk · Shift to run · Space to jump.</dd>
            </div>
            <div>
              <dt>
                <AudioLines size={18} />
                Objects
              </dt>
              <dd>Click an object to open its card. Escape closes it.</dd>
            </div>
          </dl>
        </div>
      )}
      {!active && <DirectionPad inputRef={inputRef} />}
      {error && (
        <div className="room-fallback-message" role="status">
          <p>3D isn’t available in this browser.</p>
          <button onClick={() => setIndexOpen(true)}>Open sections</button>
        </div>
      )}
      {!ready && !error && (
        <div className="room-loading" role="status" aria-live="polite">
          <div className="room-loading-mark">
            kt<span>.</span>
          </div>
          <div className="room-loading-track">
            <span />
          </div>
          <p>Loading room…</p>
        </div>
      )}
    </div>
  );
}
