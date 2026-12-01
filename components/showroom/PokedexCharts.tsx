"use client";

import { FunctionComponent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  formatMultiplier,
  getReadableTextColor,
  MAX_BASE_STAT,
  Multiplier,
  POKEMON_TYPES,
  PokemonTypeName,
  STAT_KEYS,
  StatKey,
  TYPE_COLORS,
} from "./pokemonData";

/* ------------------------------------------------------------------ */
/*  Type badge                                                         */
/* ------------------------------------------------------------------ */

interface TypeBadgeProps {
  type: PokemonTypeName;
  label: string;
  size?: "sm" | "md";
}

export const TypeBadge: FunctionComponent<TypeBadgeProps> = ({
  type,
  label,
  size = "md",
}) => (
  <span
    className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wide ${
      size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"
    }`}
    style={{
      backgroundColor: TYPE_COLORS[type],
      color: getReadableTextColor(TYPE_COLORS[type]),
    }}
  >
    {label}
  </span>
);

/* ------------------------------------------------------------------ */
/*  Type distribution (root level)                                     */
/* ------------------------------------------------------------------ */

interface TypeDistributionChartProps {
  items: { type: PokemonTypeName; label: string; count: number }[];
  onSelect: (type: PokemonTypeName) => void;
}

export const TypeDistributionChart: FunctionComponent<
  TypeDistributionChartProps
> = ({ items, onSelect }) => {
  const prefersReducedMotion = useReducedMotion();
  const max = Math.max(...items.map((item) => item.count), 1);

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
      {items.map((item, idx) => (
        <li key={item.type}>
          <button
            type="button"
            onClick={() => onSelect(item.type)}
            className="w-full text-left group flex flex-col gap-1"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/80 group-hover:text-white transition-colors">
                {item.label}
              </span>
              <span className="font-mono text-white/55">{item.count}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-primary overflow-hidden border border-white/5">
              <motion.div
                initial={prefersReducedMotion ? false : { width: 0 }}
                animate={{ width: `${Math.max((item.count / max) * 100, 2)}%` }}
                transition={{ duration: 0.5, ease: "easeOut", delay: idx * 0.02 }}
                className="h-full rounded-full group-hover:brightness-125 transition-[filter]"
                style={{ backgroundColor: TYPE_COLORS[item.type] }}
              />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};

/* ------------------------------------------------------------------ */
/*  Type effectiveness grid                                            */
/* ------------------------------------------------------------------ */

const MULTIPLIER_STYLES: Record<string, string> = {
  "0": "bg-black/60 text-white/40 border-white/10",
  "0.25": "bg-rose-900/40 text-rose-300/80 border-rose-500/20",
  "0.5": "bg-rose-500/15 text-rose-300 border-rose-500/30",
  "1": "bg-primary text-white/35 border-white/5",
  "2": "bg-accent/15 text-accent border-accent/40",
  "4": "bg-accent/30 text-accent border-accent font-bold",
};

interface EffectivenessGridProps {
  title: string;
  multipliers: Record<PokemonTypeName, number>;
  typeLabel: (type: PokemonTypeName) => string;
  /** When true, values > 1 are bad (incoming damage) and get rose colors. */
  invertColors?: boolean;
}

export const EffectivenessGrid: FunctionComponent<EffectivenessGridProps> = ({
  title,
  multipliers,
  typeLabel,
  invertColors = false,
}) => {
  const getStyle = (value: number) => {
    if (!invertColors) return MULTIPLIER_STYLES[String(value)];
    // Defensive view: weaknesses (≥2×) are bad → rose; resistances good → accent
    if (value >= 2) {
      return value === 4
        ? "bg-rose-500/30 text-rose-200 border-rose-400 font-bold"
        : "bg-rose-500/15 text-rose-300 border-rose-500/30";
    }
    if (value === 0) return "bg-accent/20 text-accent border-accent/50";
    if (value < 1) return "bg-accent/10 text-accent/85 border-accent/25";
    return MULTIPLIER_STYLES["1"];
  };

  const formatValue = (value: number) =>
    value === 0.25 ? "¼×" : formatMultiplier(value as Multiplier);

  return (
    <div className="flex flex-col gap-2">
      <h5 className="text-xs uppercase tracking-wider text-white/50 font-semibold">
        {title}
      </h5>
      <ul className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {POKEMON_TYPES.map((type) => {
          const value = multipliers[type];
          return (
            <li
              key={type}
              title={`${typeLabel(type)}: ${formatValue(value)}`}
              className={`rounded-md border px-1.5 py-1 flex flex-col items-center gap-0.5 ${getStyle(value)}`}
            >
              <span
                className="w-full h-1 rounded-full"
                style={{ backgroundColor: TYPE_COLORS[type] }}
              />
              <span className="text-[10px] truncate max-w-full">
                {typeLabel(type)}
              </span>
              <span className="text-xs font-mono">{formatValue(value)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Stat radar chart                                                   */
/* ------------------------------------------------------------------ */

type RadarSeries = {
  id: string;
  label: string;
  color: string;
  stats: Record<StatKey, number>;
};

interface StatRadarChartProps {
  series: RadarSeries[];
  statLabel: (stat: StatKey) => string;
}

const RADAR_SIZE = 260;
const RADAR_CENTER = RADAR_SIZE / 2;
const RADAR_RADIUS = 92;

const radarPoint = (index: number, ratio: number) => {
  const angle = (Math.PI * 2 * index) / STAT_KEYS.length - Math.PI / 2;
  return {
    x: RADAR_CENTER + Math.cos(angle) * RADAR_RADIUS * ratio,
    y: RADAR_CENTER + Math.sin(angle) * RADAR_RADIUS * ratio,
  };
};

const toPolygonPoints = (stats: Record<StatKey, number>) =>
  STAT_KEYS.map((key, idx) => {
    const { x, y } = radarPoint(idx, Math.min(stats[key] / MAX_BASE_STAT, 1));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

export const StatRadarChart: FunctionComponent<StatRadarChartProps> = ({
  series,
  statLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const collapsedPoints = toPolygonPoints(
    Object.fromEntries(STAT_KEYS.map((key) => [key, 0])) as Record<
      StatKey,
      number
    >
  );

  return (
    <svg
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      className="w-full max-w-[300px] h-auto overflow-visible"
      role="img"
      aria-label={series
        .map(
          (s) =>
            `${s.label}: ${STAT_KEYS.map((k) => `${statLabel(k)} ${s.stats[k]}`).join(", ")}`
        )
        .join("; ")}
    >
      {/* grid rings */}
      {[0.25, 0.5, 0.75, 1].map((ratio) => (
        <polygon
          key={ratio}
          points={STAT_KEYS.map((_, idx) => {
            const { x, y } = radarPoint(idx, ratio);
            return `${x},${y}`;
          }).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={1}
        />
      ))}

      {/* axes + labels */}
      {STAT_KEYS.map((key, idx) => {
        const end = radarPoint(idx, 1);
        const label = radarPoint(idx, 1.24);
        return (
          <g key={key}>
            <line
              x1={RADAR_CENTER}
              y1={RADAR_CENTER}
              x2={end.x}
              y2={end.y}
              stroke="rgba(255,255,255,0.08)"
            />
            <text
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-white/60"
              style={{ fontSize: 10 }}
            >
              {statLabel(key)}
            </text>
          </g>
        );
      })}

      {/* data polygons */}
      {series.map((s) => (
        <motion.polygon
          key={s.id}
          initial={prefersReducedMotion ? false : { points: collapsedPoints }}
          animate={{ points: toPolygonPoints(s.stats) }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          fill={s.color}
          fillOpacity={0.22}
          stroke={s.color}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  Stat bars                                                          */
/* ------------------------------------------------------------------ */

interface StatBarsProps {
  stats: Record<StatKey, number>;
  compareStats?: Record<StatKey, number>;
  color: string;
  compareColor?: string;
  statLabel: (stat: StatKey) => string;
  totalLabel: string;
}

export const StatBars: FunctionComponent<StatBarsProps> = ({
  stats,
  compareStats,
  color,
  compareColor,
  statLabel,
  totalLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const total = STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
  const compareTotal = compareStats
    ? STAT_KEYS.reduce((sum, key) => sum + compareStats[key], 0)
    : null;

  const renderDiff = (a: number, b: number) => {
    const diff = a - b;
    if (diff === 0) return <span className="text-white/35">±0</span>;
    return (
      <span className={diff > 0 ? "text-accent" : "text-rose-400"}>
        {diff > 0 ? `+${diff}` : diff}
      </span>
    );
  };

  return (
    <ul className="flex flex-col gap-2 w-full">
      {STAT_KEYS.map((key, idx) => (
        <li
          key={key}
          className="grid grid-cols-[88px_36px_1fr_40px] items-center gap-2 text-xs"
        >
          <span className="text-white/60 truncate">{statLabel(key)}</span>
          <span className="font-mono text-white text-right">{stats[key]}</span>
          <div className="flex flex-col gap-0.5">
            <div className="h-2 rounded-full bg-primary overflow-hidden">
              <motion.div
                initial={prefersReducedMotion ? false : { width: 0 }}
                animate={{ width: `${(stats[key] / MAX_BASE_STAT) * 100}%` }}
                transition={{ duration: 0.45, ease: "easeOut", delay: idx * 0.04 }}
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
              />
            </div>
            {compareStats && (
              <div className="h-1.5 rounded-full bg-primary overflow-hidden">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{
                    width: `${(compareStats[key] / MAX_BASE_STAT) * 100}%`,
                  }}
                  transition={{ duration: 0.45, ease: "easeOut", delay: idx * 0.04 }}
                  className="h-full rounded-full opacity-80"
                  style={{ backgroundColor: compareColor }}
                />
              </div>
            )}
          </div>
          <span className="font-mono text-right">
            {compareStats ? renderDiff(stats[key], compareStats[key]) : null}
          </span>
        </li>
      ))}
      <li className="grid grid-cols-[88px_36px_1fr_40px] items-center gap-2 text-xs border-t border-white/10 pt-2">
        <span className="text-white/80 font-semibold">{totalLabel}</span>
        <span className="font-mono text-accent font-bold text-right">{total}</span>
        <span />
        <span className="font-mono text-right">
          {compareTotal !== null ? renderDiff(total, compareTotal) : null}
        </span>
      </li>
    </ul>
  );
};
