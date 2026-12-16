import { useEffect, useId, useState, type RefObject } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, X } from "lucide-react";
import {
  portfolioSections,
  type PortfolioSection,
} from "../../content/portfolio";
import { SignalLab } from "./SignalLab";
import { KitchenNotebook } from "./KitchenNotebook";
import { BunnyIllustration } from "./BunnyIllustration";
import { sectionIcons } from "./section-icons";

interface SectionCardProps {
  section: PortfolioSection;
  cardRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function SectionCard({
  section,
  cardRef,
  onClose,
  onSelect,
}: SectionCardProps) {
  const headingId = useId();
  const sectionIndex = portfolioSections.findIndex(
    (item) => item.id === section.id,
  );
  const Icon = sectionIcons[section.id];
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }
  function changeSection(direction: number) {
    const next =
      portfolioSections[
        (sectionIndex + direction + portfolioSections.length) %
          portfolioSections.length
      ];
    if (next) onSelect(next.id);
  }
  return (
    <aside
      ref={cardRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby={headingId}
      className="room-detail-card"
    >
      <div className="room-card-top">
        <span className="room-card-location">
          <Icon size={17} />
          {section.object}
        </span>
        <button
          className="room-card-close"
          onClick={onClose}
          aria-label="Close detail card"
        >
          <X size={20} />
        </button>
      </div>
      <div className="room-card-body">
        <h2 id={headingId}>{section.title}</h2>
        {section.description && (
          <p className="room-card-description">{section.description}</p>
        )}
        {section.id === "signal" && <SignalLab />}
        {section.id === "kitchen" && <KitchenNotebook />}
        {section.id === "bunny" && <BunnyIllustration />}
        {section.note && <p className="room-card-note">{section.note}</p>}
        {section.id === "contact" && (
          <button className="room-copy-button" onClick={() => void copyLink()}>
            {copied ? <Check size={17} /> : <Copy size={17} />}
            <span aria-live="polite">
              {copied ? "Copied" : "Copy room link"}
            </span>
          </button>
        )}
        {copyError && section.id === "contact" && (
          <p className="room-card-note" role="status">
            Copy the address from your browser’s address bar.
          </p>
        )}
      </div>
      <div className="room-card-footer">
        <button
          aria-label="Previous room section"
          onClick={() => changeSection(-1)}
        >
          <ChevronLeft size={18} />
        </button>
        <span>
          {sectionIndex + 1} <span>/ {portfolioSections.length}</span>
        </span>
        <button aria-label="Next room section" onClick={() => changeSection(1)}>
          <ChevronRight size={18} />
        </button>
      </div>
    </aside>
  );
}
