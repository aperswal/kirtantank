export function BunnyIllustration() {
  return (
    <div className="bunny-portrait" aria-hidden="true">
      <svg viewBox="0 0 250 150">
        <ellipse
          cx="127"
          cy="130"
          rx="65"
          ry="7"
          fill="#b6b090"
          opacity=".18"
        />
        <ellipse cx="131" cy="108" rx="45" ry="28" fill="#eee5d3" />
        <circle cx="177" cy="110" r="13" fill="#f5eddf" />
        <ellipse
          cx="91"
          cy="53"
          rx="10"
          ry="36"
          fill="#f4ecde"
          transform="rotate(-12 91 53)"
        />
        <ellipse
          cx="116"
          cy="50"
          rx="10"
          ry="38"
          fill="#f4ecde"
          transform="rotate(9 116 50)"
        />
        <ellipse
          cx="91"
          cy="53"
          rx="4"
          ry="26"
          fill="#d5a29a"
          transform="rotate(-12 91 53)"
        />
        <ellipse
          cx="116"
          cy="50"
          rx="4"
          ry="28"
          fill="#d5a29a"
          transform="rotate(9 116 50)"
        />
        <ellipse cx="102" cy="91" rx="28" ry="26" fill="#f5eddf" />
        <circle cx="92" cy="87" r="3" fill="#3e3831" />
        <circle cx="113" cy="87" r="3" fill="#3e3831" />
        <path d="M99 96 L105 96 L102 100Z" fill="#c28c83" />
        <path
          d="M102 100v4m0 0q-5 4-8 0m8 0q5 4 8 0"
          fill="none"
          stroke="#938477"
          strokeWidth="1.3"
        />
        <ellipse cx="102" cy="128" rx="15" ry="6" fill="#f5eddf" />
        <ellipse cx="149" cy="128" rx="15" ry="6" fill="#f5eddf" />
      </svg>
    </div>
  );
}
