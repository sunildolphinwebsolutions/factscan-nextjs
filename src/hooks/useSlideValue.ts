"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

/** How quickly the position reaches its target (time constant, ms). */
const SETTLE_MS = 80;
const GLIDE_MS = 280;
/** Moved less than this: a tap on a number or tick, not a slide. */
const TAP_PX = 5;
/** Scroll distance per step, so a trackpad does not race through the values. */
const SCROLL_STEP_PX = 40;

interface UseSlideValueOptions {
  value: number;
  min: number;
  max: number;
  /** Distance between two values. */
  spacing: number;
  /** `x`: sliding left is more. `y`: sliding down is more. */
  axis: "x" | "y";
  onChange: (value: number) => void;
}

interface Drag {
  startPointer: number;
  startPosition: number;
  lastPointer: number;
  lastTime: number;
  /** px per ms */
  velocity: number;
  hasMoved: boolean;
}

/**
 * Sliding through whole numbers by drag, tap, scroll or keyboard, shared by
 * `NumberWheel` and `SlideRuler`. `position` is what to draw: it follows the
 * finger between two values, glides on after a quick slide and settles on
 * `value`. The final value is reported as soon as the finger lifts, so it is
 * never a step behind when the form is submitted.
 */
export function useSlideValue<T extends HTMLElement>(
  options: UseSlideValueOptions
) {
  const { value, min, max, spacing, axis } = options;
  const elementRef = useRef<T>(null);
  const latestRef = useRef(options);
  const [position, setPosition] = useState(value);
  const positionRef = useRef(value);
  const targetRef = useRef(value);
  const frameRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);
  const [isSliding, setIsSliding] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    latestRef.current = options;
  });

  const moveTo = useCallback((next: number) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  const animateTo = useCallback(
    (target: number, duration: number) => {
      cancelAnimationFrame(frameRef.current);
      targetRef.current = target;
      let last: number | null = null;
      const tick = (now: number) => {
        const elapsed = last === null ? 16 : Math.min(now - last, 50);
        last = now;
        const rest = target - positionRef.current;
        const isDone =
          Math.abs(rest) < 0.01 ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        moveTo(
          isDone
            ? target
            : positionRef.current + rest * (1 - Math.exp(-elapsed / duration))
        );
        if (!isDone) frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [moveTo]
  );

  const select = useCallback(
    (next: number, duration = SETTLE_MS) => {
      const { value, min, max, onChange } = latestRef.current;
      const target = Math.max(min, Math.min(max, Math.round(next)));
      if (target !== value) onChange(target);
      animateTo(target, duration);
    },
    [animateTo]
  );

  // Changed elsewhere, e.g. by the other control of the step.
  useEffect(() => {
    if (!dragRef.current && targetRef.current !== value) {
      animateTo(value, SETTLE_MS);
    }
  }, [value, animateTo]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      dragRef.current = null;
      // Settle again if the page is shown once more (Cache Components).
      targetRef.current = Number.NaN;
    },
    []
  );

  // Non-passive, so scrolling over the control does not scroll the page.
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    let scrolled = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      scrolled += delta;
      if (Math.abs(scrolled) < SCROLL_STEP_PX) return;
      const isForward = scrolled > 0;
      scrolled = 0;
      setHasInteracted(true);
      // Up is more on a vertical control; right / down is more on the other.
      select(targetRef.current + (isForward === (axis === "x") ? 1 : -1));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [axis, select]);

  /** Grows with the value. */
  const pointerOf = (e: PointerEvent) => (axis === "x" ? -e.clientX : e.clientY);

  const handlePointerDown = (e: PointerEvent<T>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(frameRef.current);
    const pointer = pointerOf(e);
    dragRef.current = {
      startPointer: pointer,
      startPosition: positionRef.current,
      lastPointer: pointer,
      lastTime: e.timeStamp,
      velocity: 0,
      hasMoved: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<T>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const pointer = pointerOf(e);
    const moved = pointer - drag.startPointer;
    if (!drag.hasMoved) {
      if (Math.abs(moved) < TAP_PX) return;
      drag.hasMoved = true;
      setIsSliding(true);
      setHasInteracted(true);
    }
    const elapsed = Math.max(1, e.timeStamp - drag.lastTime);
    drag.velocity =
      drag.velocity * 0.4 + ((pointer - drag.lastPointer) / elapsed) * 0.6;
    drag.lastPointer = pointer;
    drag.lastTime = e.timeStamp;

    const next = Math.max(
      min,
      Math.min(max, drag.startPosition + moved / spacing)
    );
    moveTo(next);
    const rounded = Math.round(next);
    targetRef.current = rounded;
    if (rounded !== value) options.onChange(rounded);
  };

  const handlePointerUp = (e: PointerEvent<T>) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setIsSliding(false);

    if (!drag.hasMoved) {
      setHasInteracted(true);
      const box = e.currentTarget.getBoundingClientRect();
      const fromCenter =
        axis === "x"
          ? e.clientX - (box.left + box.width / 2)
          : box.top + box.height / 2 - e.clientY;
      select(Math.round(positionRef.current) + Math.round(fromCenter / spacing));
      return;
    }
    // Held still before letting go: no glide.
    const velocity = e.timeStamp - drag.lastTime > 80 ? 0 : drag.velocity;
    const glide = (velocity * GLIDE_MS) / spacing;
    select(
      positionRef.current + glide,
      Math.abs(glide) > 1 ? GLIDE_MS : SETTLE_MS
    );
  };

  /** The browser took over, e.g. to scroll the page. */
  const handlePointerCancel = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsSliding(false);
    select(positionRef.current);
  };

  const handleKeyDown = (e: KeyboardEvent<T>) => {
    const targets: Record<string, number> = {
      ArrowUp: value + 1,
      ArrowRight: value + 1,
      ArrowDown: value - 1,
      ArrowLeft: value - 1,
      PageUp: value + 5,
      PageDown: value - 5,
      Home: min,
      End: max,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    setHasInteracted(true);
    select(targets[e.key]);
  };

  return {
    elementRef,
    position,
    isSliding,
    hasInteracted,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onKeyDown: handleKeyDown,
    },
  };
}
