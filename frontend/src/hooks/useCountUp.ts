import { useState, useEffect, useRef } from "react";

export function useCountUp(
  end: number,
  duration: number = 1000,
  startOnMount: boolean = true
) {
  const [count, setCount] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const rafRef = useRef<number>();

  const start = () => setIsStarted(true);

  useEffect(() => {
    if (startOnMount) setIsStarted(true);
  }, [startOnMount]);

  useEffect(() => {
    if (!isStarted) return;

    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [end, duration, isStarted]);

  return { count, start };
}

export function formatCountValue(value: number, format: string): string {
  if (format === "comma") return value.toLocaleString();
  if (format === "percent") return `${value}%`;
  return value.toString();
}
