'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface DemoCursor {
  x: number;
  y: number;
  visible: boolean;
  pressed: boolean;
}

export interface DemoApi<S> {
  set: (patch: Partial<S>) => void;
  wait: (ms: number) => Promise<void>;
  /** Moves the cursor onto the element marked data-target={name}. */
  move: (name: string, at?: { x: number; y: number }) => Promise<void>;
  press: () => Promise<void>;
  type: (key: keyof S, text: string) => Promise<void>;
  hideCursor: () => void;
  /** Position of a target inside the stage. */
  rect: (name: string) => { x: number; y: number };
}

interface DemoOptions<S> {
  initial: S;
  /** The finished frame, shown when motion is reduced. */
  poster: S;
  /** One loop. Must be a stable reference. */
  script: (demo: DemoApi<S>) => Promise<void>;
}

const CURSOR_TRAVEL = 750;
const STOPPED = Symbol('demo stopped');

/** Loops a scripted scene while it is on screen and not paused. */
export function useDemo<S extends object>({
  initial,
  poster,
  script,
}: DemoOptions<S>) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [state, setState] = useState(initial);
  const [cursor, setCursor] = useState<DemoCursor>({
    x: 0,
    y: 0,
    visible: false,
    pressed: false,
  });

  const togglePaused = useCallback(() => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setState(poster);
      return;
    }

    let stopped = false;
    let onScreen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { threshold: 0.2 }
    );
    observer.observe(stage);

    // Counts only frames where the demo is playing, so pausing or scrolling
    // away freezes the script exactly where it is.
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        let left = ms;
        let last = performance.now();
        const tick = (now: number) => {
          if (stopped) return reject(STOPPED);
          if (onScreen && !pausedRef.current) left -= Math.min(now - last, 100);
          last = now;
          if (left <= 0) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

    const find = (name: string) =>
      stage.querySelector<HTMLElement>(`[data-target="${name}"]`);

    const rect = (name: string) => {
      const target = find(name)?.getBoundingClientRect();
      const frame = stage.getBoundingClientRect();
      return target
        ? { x: target.left - frame.left, y: target.top - frame.top }
        : { x: 0, y: 0 };
    };

    const demo: DemoApi<S> = {
      wait,
      rect,
      set: (patch) => setState((prev) => ({ ...prev, ...patch })),
      move: async (name, at = { x: 0.5, y: 0.6 }) => {
        const target = find(name);
        if (!target) return;
        const { x, y } = rect(name);
        setCursor((prev) => ({
          ...prev,
          visible: true,
          x: x + target.offsetWidth * at.x,
          y: y + target.offsetHeight * at.y,
        }));
        await wait(CURSOR_TRAVEL);
      },
      press: async () => {
        setCursor((prev) => ({ ...prev, pressed: true }));
        await wait(130);
        setCursor((prev) => ({ ...prev, pressed: false }));
        await wait(90);
      },
      type: async (key, text) => {
        for (let length = 1; length <= text.length; length += 1) {
          setState((prev) => ({ ...prev, [key]: text.slice(0, length) }));
          await wait(38);
        }
      },
      hideCursor: () => setCursor((prev) => ({ ...prev, visible: false })),
    };

    const loop = async () => {
      while (!stopped) await script(demo);
    };
    loop().catch((error) => {
      if (error !== STOPPED) console.error('Demo stopped:', error);
    });

    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, [poster, script]);

  return { stageRef, state, cursor, paused, togglePaused };
}
