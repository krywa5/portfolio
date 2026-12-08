"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Hand, Pizza } from "lucide-react";
import {
  GALLERY_CARD_COUNT,
  GALLERY_FORMATIONS,
  PIZZA_GALLERY_ITEMS,
  type GalleryFormation,
} from "./pizzaGalleryData";
import {
  computeFormationPose,
  createInitialSpringState,
  stepCardSpring,
  type CardSpringState,
} from "./pizzaGalleryMath";

const BASE_CARD_WIDTH = 132;
const CARD_ASPECT_RATIO = 4 / 3; // Fixed 3:4 portrait ratio (width : height)
const BASE_CARD_HEIGHT = Math.round(BASE_CARD_WIDTH * CARD_ASPECT_RATIO);
const MOBILE_BREAKPOINT_PX = 768;
const AUTO_SPEED = 0.2; // rad/s
const REDUCED_AUTO_SPEED = 0.05;
const MAX_FX_BLUR_PX = 7;

const BASE_TILT: Record<GalleryFormation, number> = {
  sphere: 0.22,
  helix: 0.12,
  barrel: 0.06,
  ring: 0,
};

interface SimulationState {
  orbitY: number;
  orbitX: number;
  omega: number;
  dragging: boolean;
  lastPointerX: number;
  lastPointerY: number;
  lastPointerTime: number;
  fxAmount: number;
  scale: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const PizzaGalleryDemo: React.FC = () => {
  const t = useTranslations("Showroom");
  const locale = useLocale() === "pl" ? "pl" : "en";
  const prefersReducedMotion = useReducedMotion();

  const [formation, setFormation] = useState<GalleryFormation>("sphere");
  const [fxEnabled, setFxEnabled] = useState(true);
  const [frontIndex, setFrontIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [cardSize, setCardSize] = useState({
    width: BASE_CARD_WIDTH,
    height: BASE_CARD_HEIGHT,
  });

  const cards = useMemo(
    () =>
      Array.from(
        { length: GALLERY_CARD_COUNT },
        (_, i) => PIZZA_GALLERY_ITEMS[i % PIZZA_GALLERY_ITEMS.length],
      ),
    [],
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const faceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const springsRef = useRef<CardSpringState[]>([]);
  const formationRef = useRef<GalleryFormation>(formation);
  const fxRef = useRef(fxEnabled);
  const frontIndexRef = useRef(0);
  const reducedRef = useRef(Boolean(prefersReducedMotion));
  const simRef = useRef<SimulationState>({
    orbitY: 0,
    orbitX: BASE_TILT.sphere,
    omega: AUTO_SPEED,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    lastPointerTime: 0,
    fxAmount: 1,
    scale: 1,
  });

  formationRef.current = formation;
  fxRef.current = fxEnabled;
  reducedRef.current = Boolean(prefersReducedMotion);

  // Responsive formation scale and card dimensions (fixed 3:4 aspect ratio across all viewports)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      const { clientWidth, clientHeight } = stage;
      const isBelowTablet =
        window.innerWidth < MOBILE_BREAKPOINT_PX || clientWidth < MOBILE_BREAKPOINT_PX;

      const formationScale = isBelowTablet
        ? clamp(Math.min(clientWidth / 760, clientHeight / 470), 0.44, 0.92)
        : clamp(Math.min(clientWidth / 880, clientHeight / 560), 0.72, 1.05);
      simRef.current.scale = formationScale;

      const cardScale = isBelowTablet
        ? clamp(formationScale * 0.99, 0.44, 0.92)
        : clamp(formationScale, 0.72, 1.0);
      const nextWidth = Math.round(BASE_CARD_WIDTH * cardScale);
      const nextHeight = Math.round(nextWidth * CARD_ASPECT_RATIO);

      setCardSize((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // Animation engine: spring physics written straight to DOM transforms (no React re-renders)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const sim = simRef.current;
    const total = cards.length;

    if (springsRef.current.length !== total) {
      springsRef.current = Array.from({ length: total }, (_, i) =>
        createInitialSpringState(
          computeFormationPose(formationRef.current, i, total, sim.orbitY, sim.orbitX, sim.scale),
        ),
      );
    }

    let rafId = 0;
    let running = false;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      const currentFormation = formationRef.current;
      const autoSpeed = reducedRef.current ? REDUCED_AUTO_SPEED : AUTO_SPEED;

      if (!sim.dragging) {
        sim.omega += (autoSpeed - sim.omega) * (1 - Math.exp(-dt * 1.4));
        sim.orbitY += sim.omega * dt;
        sim.orbitX += (BASE_TILT[currentFormation] - sim.orbitX) * (1 - Math.exp(-dt * 2.2));
      }

      sim.fxAmount += ((fxRef.current ? 1 : 0) - sim.fxAmount) * (1 - Math.exp(-dt * 6));

      const s = sim.scale;
      const springs = springsRef.current;
      let zMin = Infinity;
      let zMax = -Infinity;

      // Two sub-steps keep the spring integration stable and silky
      const subDt = dt / 2;
      for (let i = 0; i < total; i++) {
        const target = computeFormationPose(
          currentFormation,
          i,
          total,
          sim.orbitY,
          sim.orbitX,
          s,
        );
        stepCardSpring(springs[i], target, subDt);
        stepCardSpring(springs[i], target, subDt);
        const z = springs[i].z.value;
        if (z < zMin) zMin = z;
        if (z > zMax) zMax = z;
      }

      const zRange = Math.max(zMax - zMin, 1);
      let frontMost = 0;
      let frontZ = -Infinity;

      for (let i = 0; i < total; i++) {
        const sp = springs[i];
        const card = cardRefs.current[i];
        const face = faceRefs.current[i];
        if (!card || !face) continue;

        card.style.transform =
          `translate(-50%, -50%) translate3d(${sp.x.value.toFixed(2)}px, ${sp.y.value.toFixed(2)}px, ${sp.z.value.toFixed(2)}px) ` +
          `rotateY(${sp.rotY.value.toFixed(2)}deg) rotateX(${sp.rotX.value.toFixed(2)}deg) ` +
          `rotateZ(${sp.rotZ.value.toFixed(2)}deg) scale(${sp.scale.value.toFixed(4)})`;

        const depth = (zMax - sp.z.value) / zRange; // 0 = front, 1 = back
        const blur = Math.pow(depth, 1.6) * MAX_FX_BLUR_PX * sim.fxAmount;
        const brightness = 1 - depth * 0.32;
        face.style.filter = `blur(${blur.toFixed(2)}px) brightness(${brightness.toFixed(3)})`;

        if (sp.z.value > frontZ) {
          frontZ = sp.z.value;
          frontMost = i;
        }
      }

      if (frontMost !== frontIndexRef.current) {
        frontIndexRef.current = frontMost;
        setFrontIndex(frontMost);
      }

      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    // Pause the engine when the stage is off-screen or the tab is hidden
    const intersection = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    intersection.observe(stage);

    const handleVisibility = () => {
      if (document.hidden) stop();
      else if (stage.getBoundingClientRect().bottom > 0) start();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [cards.length]);

  const endDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    if (!sim.dragging) return;
    sim.dragging = false;
    sim.omega = clamp(sim.omega, -4.5, 4.5);
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const sim = simRef.current;
    sim.dragging = true;
    sim.omega = 0;
    sim.lastPointerX = e.clientX;
    sim.lastPointerY = e.clientY;
    sim.lastPointerTime = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    if (!sim.dragging) return;
    const now = performance.now();
    const dt = Math.max((now - sim.lastPointerTime) / 1000, 1 / 240);
    const dx = e.clientX - sim.lastPointerX;
    const dy = e.clientY - sim.lastPointerY;
    const deltaYaw = dx * 0.0065;

    sim.orbitY += deltaYaw;
    sim.orbitX = clamp(sim.orbitX + dy * 0.0055, -1.15, 1.15);
    // Exponentially smoothed angular velocity -> natural inertia on release
    sim.omega = sim.omega * 0.65 + (deltaYaw / dt) * 0.35;

    sim.lastPointerX = e.clientX;
    sim.lastPointerY = e.clientY;
    sim.lastPointerTime = now;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      sim.omega -= 1.6;
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      sim.omega += 1.6;
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const index = GALLERY_FORMATIONS.indexOf(formationRef.current);
      const next =
        e.key === "ArrowDown"
          ? (index + 1) % GALLERY_FORMATIONS.length
          : (index - 1 + GALLERY_FORMATIONS.length) % GALLERY_FORMATIONS.length;
      setFormation(GALLERY_FORMATIONS[next]);
    }
  };

  const frontItem = cards[frontIndex];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#232329] border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h2 className="text-xl xl:text-2xl font-bold text-white flex items-center gap-2.5">
            <Pizza className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
            {t("gallery-title")}
          </h2>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">{t("gallery-desc")}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-primary border border-white/15 text-white/70 shrink-0 self-start lg:self-center">
          <Hand className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          {t("gallery-hint")}
        </span>
      </div>

      {/* 3D Stage */}
      <div
        ref={stageRef}
        role="listbox"
        tabIndex={0}
        aria-label={t("gallery-aria")}
        aria-activedescendant={`pizza-card-${frontIndex}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={handleKeyDown}
        className={`relative h-[440px] sm:h-[520px] xl:h-[580px] w-full rounded-2xl overflow-hidden border border-white/10 bg-[radial-gradient(ellipse_at_center,#2a2a31_0%,#18181d_70%,#121216_100%)] select-none outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ perspective: "1100px", touchAction: "pan-y" }}
      >
        {/* Top-left label */}
        <div className="absolute top-5 left-5 z-20 pointer-events-none">
          <span className="block text-[10px] sm:text-[11px] uppercase tracking-[3px] text-white/45 font-medium">
            Showcase
          </span>
          <span className="block text-lg sm:text-xl font-bold text-white">Gallery</span>
        </div>

        {/* Top-right: front-most pizza caption */}
        <div className="absolute top-5 right-5 z-20 pointer-events-none max-w-[48%] text-right">
          <AnimatePresence mode="wait">
            <motion.div
              key={frontItem.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              <span
                className="inline-block w-2 h-2 rounded-full mr-2 align-middle"
                style={{ backgroundColor: frontItem.accentColor }}
                aria-hidden="true"
              />
              <span className="text-sm sm:text-base font-bold text-white align-middle">
                {frontItem.name[locale]}
              </span>
              <p className="hidden sm:block text-[11px] text-white/55 mt-1 leading-snug">
                {frontItem.ingredients[locale]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3D world */}
        <div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {cards.map((item, i) => (
            <div
              key={`${item.id}-${i}`}
              id={`pizza-card-${i}`}
              role="option"
              aria-selected={i === frontIndex}
              aria-label={item.name[locale]}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute left-1/2 top-1/2 will-change-transform"
              style={{
                width: cardSize.width,
                height: cardSize.height,
                aspectRatio: "3 / 4",
                transformStyle: "preserve-3d",
                transform: "translate(-50%, -50%) scale(0)",
              }}
            >
              <div
                ref={(el) => {
                  faceRefs.current[i] = el;
                }}
                className="absolute inset-0 rounded-lg sm:rounded-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
                style={{ backgroundColor: item.accentColor }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt=""
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom-left badge */}
        <span className="absolute bottom-5 left-5 z-20 hidden md:inline-flex items-center text-[10px] font-bold tracking-[2px] px-2.5 py-1 rounded-md bg-accent/15 text-accent border border-accent/30 pointer-events-none">
          CSS 3D · SPRING
        </span>

        {/* Bottom-center: formation selector */}
        <div
          className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1 rounded-xl bg-black/45 backdrop-blur-md border border-white/10"
          role="radiogroup"
          aria-label={t("gallery-formation-aria")}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {GALLERY_FORMATIONS.map((key) => {
            const isActive = formation === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setFormation(key)}
                className={`relative px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold tracking-[1.5px] uppercase transition-colors ${
                  isActive ? "text-primary" : "text-white/70 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="pizza-formation-pill"
                    className="absolute inset-0 rounded-lg bg-white"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{key}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom-right: FX toggle */}
        <div
          className="absolute bottom-4 sm:bottom-5 right-4 sm:right-5 z-20 hidden sm:flex items-center gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-[11px] font-bold tracking-[2px] text-white/70">FX</span>
          <button
            type="button"
            role="switch"
            aria-checked={fxEnabled}
            aria-label={t("gallery-fx-aria")}
            title={t("gallery-fx-aria")}
            onClick={() => setFxEnabled((prev) => !prev)}
            className={`relative w-10 h-[22px] rounded-full border transition-colors ${
              fxEnabled ? "bg-accent border-accent" : "bg-white/10 border-white/20"
            }`}
          >
            <motion.span
              className="absolute top-[2px] left-[2px] w-4 h-4 rounded-full bg-white shadow"
              animate={{ x: fxEnabled ? 18 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            />
          </button>
        </div>
      </div>

      {prefersReducedMotion && (
        <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5">
          {t("motion-reduced-warning")}
        </div>
      )}
    </div>
  );
};

export default PizzaGalleryDemo;
