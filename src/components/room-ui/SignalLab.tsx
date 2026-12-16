import { useId } from "react";
import { roomControls, useRoomControls } from "../../state/roomControls";
import { sampleSine, samplingState } from "../../lib/signal";

export function SignalLab() {
  const { frequency, sampleRate: samples } = useRoomControls();
  const id = useId();
  const points = sampleSine(frequency, 200)
    .map(({ x, y }) => `${12 + x * 304},${67 - y * 39}`)
    .join(" ");
  const samplePoints = sampleSine(frequency, samples).map(({ x, y }) => ({
    x: 12 + x * 304,
    y: 67 - y * 39,
  }));
  const state = samplingState(frequency, samples);
  const undersampled = state !== "safe";
  return (
    <div className="signal-lab">
      <svg
        viewBox="0 0 328 138"
        role="img"
        aria-label={`Sine wave at ${frequency} hertz, sampled ${samples} times per second${undersampled ? ". Sampling is too low to reliably reconstruct the signal." : "."}`}
      >
        <defs>
          <pattern id={id} width="19" height="19" patternUnits="userSpaceOnUse">
            <path
              d="M 19 0 L 0 0 0 19"
              fill="none"
              stroke="#b0d8b4"
              strokeOpacity=".1"
              strokeWidth=".5"
            />
          </pattern>
        </defs>
        <rect width="328" height="138" fill={`url(#${id})`} />
        <line
          x1="12"
          x2="316"
          y1="67"
          y2="67"
          stroke="#9ed5c2"
          strokeOpacity=".2"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#a5d7bd"
          strokeWidth="1.8"
        />
        {samplePoints.map((point, index) => (
          <g key={index}>
            <line
              x1={point.x}
              x2={point.x}
              y1="67"
              y2={point.y}
              stroke="#dca875"
              strokeOpacity=".45"
            />
            <circle cx={point.x} cy={point.y} r="2.8" fill="#f0bb8b" />
          </g>
        ))}
        <text x="12" y="129" fill="#acc1b6" fontSize="9" fontFamily="monospace">
          0s
        </text>
        <text
          x="304"
          y="129"
          fill="#acc1b6"
          fontSize="9"
          fontFamily="monospace"
        >
          1s
        </text>
      </svg>
      <label className="signal-control">
        Frequency <output>{frequency} Hz</output>
        <input
          aria-label="Signal frequency"
          type="range"
          min="1"
          max="12"
          step="0.5"
          value={frequency}
          onChange={(event) =>
            roomControls.set({ frequency: Number(event.target.value) })
          }
        />
      </label>
      <label className="signal-control">
        Sample rate <output>{samples} Hz</output>
        <input
          aria-label="Sample rate"
          type="range"
          min="6"
          max="60"
          step="2"
          value={samples}
          onChange={(event) =>
            roomControls.set({ sampleRate: Number(event.target.value) })
          }
        />
      </label>
      <p
        className={`signal-note ${undersampled ? "signal-note-warning" : ""}`}
        aria-live="polite"
      >
        {state === "aliased"
          ? "Too few samples. Different waves can look the same. This is aliasing."
          : state === "limit"
            ? "At exactly twice the frequency, these samples can miss the wave. Sample faster to keep its shape."
            : "The dots are samples. Keep the sample rate above twice the signal frequency."}
      </p>
    </div>
  );
}
