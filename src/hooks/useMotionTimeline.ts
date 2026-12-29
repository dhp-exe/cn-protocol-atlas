import { useCallback, useEffect, useRef, useState } from "react";

export type MotionSpeed = 0.75 | 1 | 1.5;

interface UseMotionTimelineOptions {
  totalSteps: number;
  intervalMs?: number;
  loop?: boolean;
}

export function useMotionTimeline({
  totalSteps,
  intervalMs = 1550,
  loop = true,
}: UseMotionTimelineOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState<MotionSpeed>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying || !inView || totalSteps <= 1) return;
    const delay = Math.round(intervalMs / speed);
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev + 1 < totalSteps) return prev + 1;
        if (loop) return 0;
        setIsPlaying(false);
        return prev;
      });
    }, delay);
    return () => window.clearInterval(id);
  }, [isPlaying, inView, totalSteps, intervalMs, speed, loop]);

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const next = useCallback(() => {
    setIsPlaying(false);
    setStep((s) => (s + 1 < totalSteps ? s + 1 : loop ? 0 : s));
  }, [totalSteps, loop]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setStep((s) => (s > 0 ? s - 1 : loop ? totalSteps - 1 : 0));
  }, [totalSteps, loop]);

  const reset = useCallback(() => {
    setStep(0);
  }, []);

  const jumpTo = useCallback((target: number) => {
    setStep(Math.max(0, Math.min(totalSteps - 1, target)));
  }, [totalSteps]);

  return {
    containerRef,
    step,
    setStep: jumpTo,
    isPlaying,
    speed,
    setSpeed,
    togglePlay,
    pause,
    next,
    prev,
    reset,
  };
}
