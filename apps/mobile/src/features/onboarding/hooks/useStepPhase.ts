import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/** before: waits for the tap; working: the line moves over the text; after: the result */
export type StepPhase = 'before' | 'working' | 'after';

export const WORKING_MS = 2000;

/** Phases of a step that runs a sample check; 'working' starts it at once. Reduce Motion: only the result. */
export function useStepPhase(initialPhase: 'before' | 'working' = 'before') {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<StepPhase>(initialPhase === 'working' && reduceMotion ? 'after' : initialPhase);

  useEffect(() => {
    if (phase !== 'working') return;
    const timer = setTimeout(() => setPhase('after'), WORKING_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const start = () => setPhase(reduceMotion ? 'after' : 'working');

  return { phase, start };
}
