"use client";

import {
  FunctionComponent,
  MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { Activity, Info, MousePointer2, Sparkles, Waves, X } from "lucide-react";

type BgPreset = "mesh" | "grid" | "orbit";

type Ripple = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  orbitRadius: number;
  orbitSpeed: number;
};

const MotionLabDemo: FunctionComponent = () => {
  const t = useTranslations("Showroom");
  const prefersReducedMotion = useReducedMotion();

  const [preset, setPreset] = useState<BgPreset>("mesh");
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [isCardVisible, setIsCardVisible] = useState(true);
  const [isInsideStage, setIsInsideStage] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(60);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Pointer coordinates stored in refs for 60fps canvas without React re-renders
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const ripplesRef = useRef<Ripple[]>([]);
  const presetRef = useRef<BgPreset>(preset);
  presetRef.current = preset;

  // Framer Motion spring values for custom cursor (zero React re-renders on move)
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const smoothX = useSpring(cursorX, { stiffness: 450, damping: 32, mass: 0.35 });
  const smoothY = useSpring(cursorY, { stiffness: 450, damping: 32, mass: 0.35 });
  const ringX = useSpring(cursorX, { stiffness: 180, damping: 24, mass: 0.6 });
  const ringY = useSpring(cursorY, { stiffness: 180, damping: 24, mass: 0.6 });

  // 3D tilt card motion values
  const cardRotateX = useMotionValue(0);
  const cardRotateY = useMotionValue(0);
  const smoothRotateX = useSpring(cardRotateX, { stiffness: 220, damping: 22 });
  const smoothRotateY = useSpring(cardRotateY, { stiffness: 220, damping: 22 });
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const cardSpotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}% ${spotY}%, rgba(0, 255, 153, 0.22), transparent 72%)`;

  const spawnRipple = useCallback((x: number, y: number) => {
    ripplesRef.current.push({
      x,
      y,
      radius: 8,
      maxRadius: 210,
      alpha: 0.85,
    });
  }, []);

  const triggerCenterPulse = useCallback(() => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnRipple(rect.width / 2, rect.height / 2);
  }, [spawnRipple]);

  // High-DPI Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const particleCount = prefersReducedMotion ? 26 : 64;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      size: 1.5 + Math.random() * 2,
      angle: (i / particleCount) * Math.PI * 2,
      orbitRadius: 65 + (i % 5) * 44 + Math.random() * 22,
      orbitSpeed: (0.004 + (i % 4) * 0.0018) * (i % 2 === 0 ? 1 : -1),
    }));

    let rafId = 0;
    let frameCount = 0;
    let lastFpsSample = performance.now();
    let time = 0;

    const render = (now: number) => {
      frameCount += 1;
      if (now - lastFpsSample >= 500) {
        const measured = Math.round((frameCount * 1000) / (now - lastFpsSample));
        setFps(Math.min(measured, 144));
        frameCount = 0;
        lastFpsSample = now;
      }

      time += prefersReducedMotion ? 0.004 : 0.015;
      const mode = presetRef.current;
      const pointer = pointerRef.current;

      // Dark translucent trail fill
      ctx.fillStyle = "#16161b";
      ctx.fillRect(0, 0, width, height);

      // Subtle ambient radial glow following pointer
      if (pointer.active) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          220
        );
        glow.addColorStop(0, "rgba(0, 255, 153, 0.14)");
        glow.addColorStop(0.5, "rgba(56, 189, 248, 0.06)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      if (mode === "mesh") {
        const maxDist = 130;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              const force = ((160 - dist) / 160) * 0.06;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.985;
          p.vy *= 0.985;
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
          } else if (p.x > width) {
            p.x = width;
            p.vx *= -1;
          }
          if (p.y < 0) {
            p.y = 0;
            p.vy *= -1;
          } else if (p.y > height) {
            p.y = height;
            p.vy *= -1;
          }

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < maxDist) {
              const alpha = (1 - d / maxDist) * 0.32;
              ctx.strokeStyle = `rgba(0, 255, 153, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = "rgba(0, 255, 153, 0.85)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (mode === "grid") {
        const cols = 18;
        const rows = 11;
        const cellW = width / (cols - 1);
        const cellH = height / (rows - 1);

        const getPoint = (c: number, r: number) => {
          const baseX = c * cellW;
          const baseY = r * cellH;
          let wave =
            Math.sin(c * 0.45 + time * 1.4) * 10 +
            Math.cos(r * 0.55 + time * 1.1) * 10;

          if (pointer.active) {
            const d = Math.hypot(baseX - pointer.x, baseY - pointer.y);
            if (d < 170) {
              wave -= ((170 - d) / 170) * 28;
            }
          }
          return { x: baseX, y: baseY + wave };
        };

        ctx.lineWidth = 1;
        for (let r = 0; r < rows; r++) {
          ctx.beginPath();
          for (let c = 0; c < cols; c++) {
            const pt = getPoint(c, r);
            if (c === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = `rgba(0, 255, 153, ${0.12 + (r / rows) * 0.2})`;
          ctx.stroke();
        }

        for (let c = 0; c < cols; c++) {
          ctx.beginPath();
          for (let r = 0; r < rows; r++) {
            const pt = getPoint(c, r);
            if (r === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
          ctx.stroke();
        }
      } else {
        // Orbital flow
        const cx = pointer.active
          ? width * 0.5 + (pointer.x - width * 0.5) * 0.18
          : width * 0.5;
        const cy = pointer.active
          ? height * 0.5 + (pointer.y - height * 0.5) * 0.18
          : height * 0.5;

        for (let ring = 1; ring <= 4; ring++) {
          ctx.beginPath();
          ctx.arc(cx, cy, ring * 55, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        for (const p of particles) {
          p.angle += prefersReducedMotion ? p.orbitSpeed * 0.35 : p.orbitSpeed;
          const px = cx + Math.cos(p.angle) * p.orbitRadius;
          const py = cy + Math.sin(p.angle) * (p.orbitRadius * 0.62);

          ctx.fillStyle =
            p.orbitSpeed > 0
              ? "rgba(0, 255, 153, 0.85)"
              : "rgba(56, 189, 248, 0.85)";
          ctx.beginPath();
          ctx.arc(px, py, p.size + 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw expanding click ripples
      const activeRipples: Ripple[] = [];
      for (const r of ripplesRef.current) {
        r.radius += 4.5;
        r.alpha *= 0.94;
        if (r.radius < r.maxRadius && r.alpha > 0.02) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 255, 153, ${r.alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          activeRipples.push(r);
        }
      }
      ripplesRef.current = activeRipples;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  const handleStageMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = { x, y, active: true };
    cursorX.set(x);
    cursorY.set(y);
  };

  const handleStageClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleCardMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cardRotateX.set((0.5 - py) * 18);
    cardRotateY.set((px - 0.5) * 18);
    spotX.set(px * 100);
    spotY.set(py * 100);
  };

  const handleCardLeave = () => {
    cardRotateX.set(0);
    cardRotateY.set(0);
    setCursorLabel(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#232329] border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h2 className="text-xl xl:text-2xl font-bold text-white flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
            {t("motion-title")}
          </h2>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {t("motion-desc")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full bg-primary border border-accent/30 text-accent">
            <Activity className="w-3.5 h-3.5" aria-hidden="true" />
            {fps} FPS
          </span>
          <button
            type="button"
            onClick={() => setCursorEnabled((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${cursorEnabled
                ? "bg-accent/15 border-accent/40 text-accent"
                : "bg-primary border-white/15 text-white/70"
              }`}
          >
            <MousePointer2 className="w-3.5 h-3.5" aria-hidden="true" />
            {cursorEnabled ? t("motion-cursor-on") : t("motion-cursor-off")}
          </button>
          <button
            type="button"
            onClick={triggerCenterPulse}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-primary border border-white/15 hover:border-accent/50 text-white/85 transition-colors"
          >
            <Waves className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            {t("motion-pulse")}
          </button>
        </div>
      </div>

      {prefersReducedMotion && (
        <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5">
          {t("motion-reduced-warning")}
        </div>
      )}

      {/* Preset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["mesh", "grid", "orbit"] as BgPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`text-xs sm:text-sm px-4 py-2 rounded-xl border transition-all ${preset === key
                  ? "bg-accent text-primary font-bold border-accent"
                  : "bg-[#232329] text-white/80 border-white/10 hover:border-accent/50"
                }`}
            >
              {t(`motion-preset-${key}`)}
            </button>
          ))}
        </div>
        <span className="text-xs text-white/50">{t("motion-stage-hint")}</span>
      </div>

      {/* Interactive Motion Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        onMouseEnter={() => setIsInsideStage(true)}
        onMouseLeave={() => {
          setIsInsideStage(false);
          pointerRef.current.active = false;
          setCursorLabel(null);
        }}
        onClick={handleStageClick}
        className={`relative h-[460px] sm:h-[500px] w-full rounded-2xl overflow-hidden border border-white/15 select-none ${cursorEnabled ? "md:cursor-none" : ""
          }`}
      >
        {/* Generative Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-hidden="true"
        />

        {/* Custom Spring Cursor (desktop pointer only) */}
        {cursorEnabled && isInsideStage && (
          <div className="hidden md:block pointer-events-none">
            <motion.div
              style={{ x: ringX, y: ringY }}
              animate={{
                width: cursorLabel ? 84 : 38,
                height: cursorLabel ? 84 : 38,
                marginLeft: cursorLabel ? -42 : -19,
                marginTop: cursorLabel ? -42 : -19,
              }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="absolute top-0 left-0 z-30 rounded-full border border-accent/80 bg-accent/10 backdrop-blur-[1px] flex items-center justify-center"
            >
              {cursorLabel && (
                <span className="text-[10px] font-bold tracking-wider text-accent">
                  {cursorLabel}
                </span>
              )}
            </motion.div>
            <motion.div
              style={{ x: smoothX, y: smoothY }}
              className="absolute top-0 left-0 z-30 w-2 h-2 -ml-1 -mt-1 rounded-full bg-accent shadow-[0_0_10px_#00ff99]"
            />
          </div>
        )}

        {/* Re-open Info Card Button (top-right of canvas) */}
        <AnimatePresence>
          {!isCardVisible && (
            <motion.button
              key="show-card-btn"
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => {
                e.stopPropagation();
                setIsCardVisible(true);
                setCursorLabel(null);
              }}
              onMouseEnter={() => setCursorLabel("INFO")}
              onMouseLeave={() => setCursorLabel(null)}
              aria-label={t("motion-card-show")}
              title={t("motion-card-show")}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#1c1c22]/85 backdrop-blur-md border border-white/20 hover:border-accent text-white/80 hover:text-accent flex items-center justify-center transition-colors shadow-lg"
            >
              <Info className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Foreground Interactive Playground */}
        <div
          className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-8 p-6"
          style={{ perspective: "900px" }}
        >
          {/* 3D Specular Tilt Card */}
          <AnimatePresence>
            {isCardVisible && (
              <motion.div
                key="tilt-card"
                ref={cardRef}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 8 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, scale: 0.94, y: -8 }
                }
                transition={{ duration: 0.22, ease: "easeOut" }}
                onMouseMove={handleCardMove}
                onMouseEnter={() => setCursorLabel("3D TILT")}
                onMouseLeave={handleCardLeave}
                style={{
                  rotateX: prefersReducedMotion ? 0 : smoothRotateX,
                  rotateY: prefersReducedMotion ? 0 : smoothRotateY,
                  transformStyle: "preserve-3d",
                }}
                className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#1c1c22]/75 backdrop-blur-md p-6 sm:p-7 shadow-2xl overflow-hidden"
              >
                <motion.div
                  style={{ background: cardSpotlight }}
                  className="absolute inset-0 pointer-events-none"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cardRotateX.set(0);
                    cardRotateY.set(0);
                    setCursorLabel(null);
                    setIsCardVisible(false);
                  }}
                  aria-label={t("motion-card-hide")}
                  title={t("motion-card-hide")}
                  className="absolute top-3.5 right-3.5 z-20 w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 hover:border-accent/50 text-white/60 hover:text-accent flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
                <div className="relative z-10 flex flex-col gap-3 pr-6">
                  <span className="text-[11px] uppercase tracking-[2.5px] text-accent font-semibold">
                    {t("motion-card-badge")}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {t("motion-card-title")}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    {t("motion-card-desc")}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MotionLabDemo;
