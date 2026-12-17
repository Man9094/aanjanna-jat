"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const emptySubscribe = () => () => {};

type ObserverCallback = (entry: IntersectionObserverEntry) => void;

const enterCallbacks = new Map<Element, ObserverCallback>();
const exitCallbacks = new Map<Element, ObserverCallback>();

let sharedEnterObserver: IntersectionObserver | null = null;
let sharedExitObserver: IntersectionObserver | null = null;

function getEnterObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedEnterObserver) {
    sharedEnterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          enterCallbacks.get(entry.target)?.(entry);
        }
      },
      { rootMargin: "0px", threshold: 0 }
    );
  }
  return sharedEnterObserver;
}

function getExitObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedExitObserver) {
    sharedExitObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          exitCallbacks.get(entry.target)?.(entry);
        }
      },
      { rootMargin: "48px 0px 48px 0px", threshold: 0 }
    );
  }
  return sharedExitObserver;
}

export interface BidirectionalRevealOptions {
  y?: number;
  x?: number;
  delay?: number;
  duration?: number;
}

/**
 * Observes an un-transformed outer container using two shared IntersectionObservers
 * (0px enter + 48px off-screen exit hysteresis) so scroll animations trigger smoothly
 * in BOTH downward and upward scroll directions without edge flicker or disappearing.
 */
export function useBidirectionalReveal({
  y = 16,
  x = 0,
  delay = 0,
  duration = 0.5,
}: BidirectionalRevealOptions = {}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduceMotion = isHydrated && Boolean(prefersReducedMotion);

  const [state, setState] = useState<{ visible: boolean; side: "top" | "bottom" }>({
    visible: false,
    side: "bottom",
  });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = ref.current;
    if (!el) return;

    const enterObs = getEnterObserver();
    const exitObs = getExitObserver();
    if (!enterObs || !exitObs) return;

    const onEnter: ObserverCallback = (entry) => {
      if (entry.isIntersecting) {
        setState((prev) => (prev.visible ? prev : { ...prev, visible: true }));
      }
    };

    const onExit: ObserverCallback = (entry) => {
      if (!entry.isIntersecting) {
        const { width, height, bottom } = entry.boundingClientRect;
        if (width === 0 && height === 0) return;
        const side: "top" | "bottom" = bottom <= 0 ? "top" : "bottom";
        setState((prev) =>
          !prev.visible && prev.side === side ? prev : { visible: false, side }
        );
      }
    };

    enterCallbacks.set(el, onEnter);
    exitCallbacks.set(el, onExit);
    enterObs.observe(el);
    exitObs.observe(el);

    return () => {
      enterCallbacks.delete(el);
      exitCallbacks.delete(el);
      enterObs.unobserve(el);
      exitObs.unobserve(el);
    };
  }, [shouldReduceMotion]);

  const clampedDelay = Math.min(Math.max(delay, 0), 0.25);
  const hiddenY = y === 0 ? 0 : state.side === "top" ? -Math.abs(y) : Math.abs(y);
  const hiddenX = x;

  const isShown = shouldReduceMotion || state.visible;

  return {
    ref,
    isVisible: isShown,
    shouldReduceMotion,
    initial: shouldReduceMotion
      ? { opacity: 1, x: 0, y: 0 }
      : { opacity: 0, x: hiddenX, y: hiddenY },
    animate: isShown
      ? { opacity: 1, x: 0, y: 0 }
      : { opacity: 0, x: hiddenX, y: hiddenY },
    transition: shouldReduceMotion
      ? { duration: 0 }
      : isShown
      ? { duration, delay: clampedDelay, ease: EASE }
      : { duration: 0, delay: 0 },
  };
}

interface RevealProps {
  children: ReactNode;
  as?: "div" | "article" | "figure" | "button";
  id?: string;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  className?: string;
  innerClassName?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

/**
 * Unified GPU-composited bidirectional scroll-reveal wrapper used across the website.
 * Animates smoothly when entering from either scroll direction (down or up) and
 * immediately shows final state when prefers-reduced-motion is enabled.
 */
export default function Reveal({
  children,
  as = "div",
  id,
  delay = 0,
  duration = 0.5,
  y = 16,
  x = 0,
  className,
  innerClassName,
  onClick,
}: RevealProps) {
  const { ref, shouldReduceMotion, initial, animate, transition } =
    useBidirectionalReveal({ y, x, delay, duration });

  if (shouldReduceMotion) {
    if (as === "article") {
      return (
        <div ref={ref} id={id} className={className}>
          <article className={innerClassName} onClick={onClick}>
            {children}
          </article>
        </div>
      );
    }
    if (as === "figure") {
      return (
        <div ref={ref} id={id} className={className}>
          <figure className={innerClassName} onClick={onClick}>
            {children}
          </figure>
        </div>
      );
    }
    if (as === "button") {
      return (
        <div ref={ref} id={id} className={className}>
          <button type="button" className={innerClassName} onClick={onClick}>
            {children}
          </button>
        </div>
      );
    }
    return (
      <div ref={ref} id={id} className={className}>
        <div className={innerClassName} onClick={onClick}>
          {children}
        </div>
      </div>
    );
  }

  if (as === "article") {
    return (
      <div ref={ref} id={id} className={className}>
        <motion.article
          className={innerClassName}
          onClick={onClick}
          initial={initial}
          animate={animate}
          transition={transition}
        >
          {children}
        </motion.article>
      </div>
    );
  }

  if (as === "figure") {
    return (
      <div ref={ref} id={id} className={className}>
        <motion.figure
          className={innerClassName}
          onClick={onClick}
          initial={initial}
          animate={animate}
          transition={transition}
        >
          {children}
        </motion.figure>
      </div>
    );
  }

  if (as === "button") {
    return (
      <div ref={ref} id={id} className={className}>
        <motion.button
          type="button"
          className={innerClassName}
          onClick={onClick}
          initial={initial}
          animate={animate}
          transition={transition}
        >
          {children}
        </motion.button>
      </div>
    );
  }

  return (
    <div ref={ref} id={id} className={className}>
      <motion.div
        className={innerClassName}
        onClick={onClick}
        initial={initial}
        animate={animate}
        transition={transition}
      >
        {children}
      </motion.div>
    </div>
  );
}
