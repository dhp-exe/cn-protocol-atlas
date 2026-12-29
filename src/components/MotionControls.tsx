import type { MotionSpeed } from "../hooks/useMotionTimeline";

interface MotionControlsProps {
  isPlaying: boolean;
  step: number;
  totalSteps: number;
  speed: MotionSpeed;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onSpeedChange: (speed: MotionSpeed) => void;
}

export function MotionControls({
  isPlaying,
  step,
  totalSteps,
  speed,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  onSpeedChange,
}: MotionControlsProps) {
  return (
    <div className="motion-controls">
      {/* Note: Do NOT set aria-pressed when button label switches between Play and Pause */}
      <button type="button" className="btn-flat" onClick={onTogglePlay}>
        {isPlaying ? "Pause" : "Play"}
      </button>
      <button type="button" className="btn-flat" onClick={onPrev} aria-label="Previous step">
        Prev
      </button>
      <button type="button" className="btn-flat" onClick={onNext} aria-label="Next step">
        Next
      </button>
      <button type="button" className="btn-flat" onClick={onReset} aria-label="Reset animation">
        Reset
      </button>
      <select
        aria-label="Playback speed"
        value={speed}
        onChange={(e) => onSpeedChange(Number(e.target.value) as MotionSpeed)}
      >
        <option value={0.75}>0.75×</option>
        <option value={1}>1×</option>
        <option value={1.5}>1.5×</option>
      </select>
      <span className="motion-step-pill" aria-live="off">
        {step + 1}/{totalSteps}
      </span>
    </div>
  );
}
