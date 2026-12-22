import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export function useCountUp(target: number, durationMs = 550): number {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState<number>(target);
  const previousRef = useRef<number>(target);

  useEffect(() => {
    if (reducedMotion) {
      previousRef.current = target;
      setValue(target);
      return;
    }

    const startVal = previousRef.current;
    if (startVal === target) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      setValue(current);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reducedMotion]);

  return value;
}
