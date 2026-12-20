import { useEffect, useState } from "react";

export interface ScrollState {
  scrollY: number;
  percent: number;
}

/** Coalesce scroll events within a frame, including the final position. */
export function useScrollState(): ScrollState {
  const [state, setState] = useState<ScrollState>({ scrollY: 0, percent: 0 });

  useEffect(() => {
    const compute = () => {
      const scrollY = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const percent =
        scrollable <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((scrollY / scrollable) * 100)));
      setState({ scrollY, percent });
    };
    let frame: number | undefined;
    const onScroll = () => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        compute();
      });
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    // View Transition navigations swap the document under a persisted island.
    document.addEventListener("astro:after-swap", compute);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("astro:after-swap", compute);
    };
  }, []);

  return state;
}
