"use client";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { BackdropArt } from "@/lib/content/title";

/**
 * Ambient backdrop: a fixed full-viewport layer behind every page that crossfades to the
 * artwork of whatever title is in focus (hero slide, centred card in a row, hovered or
 * focused card). Exactly one "zone" (hero or a row) drives it at a time: the one crossing
 * the middle band of the viewport.
 */

interface SetOptions {
  immediate?: boolean;
}

interface BackdropValue {
  activeKey: string | null;
  setActive: (art: BackdropArt | null, opts?: SetOptions) => void;
  preload: (src: string | null | undefined) => void;
  currentZone: string | null;
  claimZone: (id: string) => void;
}

const BackdropContext = createContext<BackdropValue | null>(null);

const DEBOUNCE_MS = 120;
const CROSSFADE_MS = 750;
const BRAND_TINT = "#d9b45a";

interface Layer {
  id: number;
  art: BackdropArt;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function BackdropProvider({ children }: { children: ReactNode }) {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [currentZone, setCurrentZone] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  const timer = useRef<number | null>(null);
  const counter = useRef(0);
  const preloaded = useRef(new Set<string>());
  const pathname = usePathname();

  const commitPath = useRef<string | null>(null);

  const commit = useCallback((art: BackdropArt | null) => {
    commitPath.current = window.location.pathname;
    const key = art?.key ?? null;
    if (key === activeRef.current) return;
    activeRef.current = key;
    document.documentElement.style.setProperty("--tint", art?.color ?? BRAND_TINT);
    if (!art || !(art.backdrop || art.portrait)) {
      setLayers([]);
      return;
    }
    const layer = { id: ++counter.current, art };
    setLayers((prev) => [...prev.slice(-1), layer]);
    window.setTimeout(() => setLayers((prev) => prev.filter((l) => l.id >= layer.id)), CROSSFADE_MS + 100);
  }, []);

  const setActive = useCallback(
    (art: BackdropArt | null, opts?: SetOptions) => {
      if (timer.current) window.clearTimeout(timer.current);
      if (opts?.immediate) return commit(art);
      timer.current = window.setTimeout(() => commit(art), DEBOUNCE_MS);
    },
    [commit],
  );

  const preload = useCallback((src: string | null | undefined) => {
    if (!src || preloaded.current.has(src)) return;
    preloaded.current.add(src);
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }, []);

  // A new page starts clean, unless the new page already claimed the backdrop (child effects
  // run before this one, so an immediate claim from the new page must survive).
  useEffect(() => {
    setCurrentZone(null);
    if (commitPath.current !== pathname) commit(null);
  }, [pathname, commit]);

  const value = useMemo<BackdropValue>(
    () => ({ activeKey: layers.at(-1)?.art.key ?? null, setActive, preload, currentZone, claimZone: setCurrentZone }),
    [layers, setActive, preload, currentZone],
  );

  return (
    <BackdropContext.Provider value={value}>
      <Backdrop layers={layers} />
      {children}
    </BackdropContext.Provider>
  );
}

function Backdrop({ layers }: { layers: Layer[] }) {
  const reduced = useReducedMotion();
  const dimRef = useRef<HTMLDivElement>(null);

  // Darken as the page scrolls past the hero so rows stay readable.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const dim = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
      dimRef.current?.style.setProperty("opacity", String(0.25 + dim * 0.5));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!layers.length) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg">
      {layers.map((l, i) => (
        <div
          key={l.id}
          className="absolute inset-0"
          style={{
            animation: i === layers.length - 1 && layers.length > 1 ? `fade ${reduced ? 150 : CROSSFADE_MS}ms var(--ease-out) both` : undefined,
          }}
        >
          <picture>
            {l.art.portrait && <source media="(max-width: 767px)" srcSet={l.art.portrait} />}
            <img
              src={(l.art.backdrop ?? l.art.portrait) as string}
              alt=""
              decoding="async"
              className={`size-full object-cover object-[center_25%] ${reduced ? "" : "animate-kenburns"}`}
            />
          </picture>
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-bg/10" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-bg/90 via-bg/35 to-transparent md:block" />
      <div ref={dimRef} className="absolute inset-0 bg-bg" style={{ opacity: 0.25 }} />
      <div className="grain absolute inset-0" />
    </div>
  );
}

export function useBackdrop(): BackdropValue {
  const v = useContext(BackdropContext);
  if (!v) throw new Error("useBackdrop must be used inside BackdropProvider");
  return v;
}

/** Marks an element as a backdrop zone; returns true while it crosses the viewport's middle band. */
export function useBackdropZone(id: string, ref: RefObject<HTMLElement | null>): boolean {
  const { currentZone, claimZone } = useBackdrop();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) claimZone(id);
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id, ref, claimZone]);
  return currentZone === id;
}
