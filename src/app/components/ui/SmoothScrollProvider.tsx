import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { registerGsap } from "../../lib/gsap";
import { usePrefersReducedMotion } from "../../hooks/useMediaQuery";

interface ScrollState {
  y: number;
  progress: number;
  direction: "up" | "down" | null;
}

interface ScrollControls {
  scrollTo: (target: number | HTMLElement, options?: { immediate?: boolean }) => void;
  setLocked: (locked: boolean) => void;
}

const ScrollStateContext = createContext<ScrollState | null>(null);
const ScrollControlsContext = createContext<ScrollControls | null>(null);

/** The dashboard scrolls inside its own panes, so it keeps the browser's scrolling. */
const NATIVE_SCROLL_PATHS = ["/dashboard"];
const REFRESH_DELAY_MS = 200;

/** Lenis drives the page scroll and GSAP's ticker drives Lenis, so every scrubbed scene stays in step. */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [state, setState] = useState<ScrollState>({ y: 0, progress: 0, direction: null });

  const isSmooth = !prefersReducedMotion && !NATIVE_SCROLL_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    const { gsap, ScrollTrigger } = registerGsap();
    if (!isSmooth) return;

    const lenis = new Lenis({ lerp: 0.09, anchors: true, allowNestedScroll: true });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isSmooth]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      setState((prev) => ({
        y,
        progress,
        direction: y === prev.y ? prev.direction : y > prev.y ? "down" : "up",
      }));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Opening an FAQ answer or loading an image moves everything below it
  useEffect(() => {
    const { ScrollTrigger } = registerGsap();
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), REFRESH_DELAY_MS);
    });
    observer.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const scrollTo = useCallback<ScrollControls["scrollTo"]>((target, options) => {
    if (lenisRef.current) {
      lenisRef.current.resize();
      lenisRef.current.scrollTo(target, { immediate: options?.immediate, force: true });
    } else if (typeof target === "number") {
      window.scrollTo(0, target);
    } else {
      target.scrollIntoView();
    }
  }, []);

  const setLocked = useCallback((locked: boolean) => {
    if (locked) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, []);

  const controls = useMemo(() => ({ scrollTo, setLocked }), [scrollTo, setLocked]);

  return (
    <ScrollControlsContext.Provider value={controls}>
      <ScrollStateContext.Provider value={state}>{children}</ScrollStateContext.Provider>
    </ScrollControlsContext.Provider>
  );
}

export function useScrollState(): ScrollState {
  const ctx = useContext(ScrollStateContext);
  if (!ctx) throw new Error("useScrollState must be used within SmoothScrollProvider");
  return ctx;
}

export function useScrollControls(): ScrollControls {
  const ctx = useContext(ScrollControlsContext);
  if (!ctx) throw new Error("useScrollControls must be used within SmoothScrollProvider");
  return ctx;
}
