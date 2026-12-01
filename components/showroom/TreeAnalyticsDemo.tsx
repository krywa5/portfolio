"use client";

import {
  FunctionComponent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  GitCompareArrows,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  Wifi,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildPokedexTree,
  filterTree,
  formatDexNumber,
  formatPokemonName,
  getDefenseMultipliers,
  getAttackMultipliers,
  getSpriteUrl,
  POKEMON_TYPES,
  PokemonTypeName,
  StatKey,
  TreeNode,
  TYPE_COLORS,
} from "./pokemonData";
import {
  pokemonDetailsQueryOptions,
  pokemonQueryKeys,
  pokemonTypesQueryOptions,
} from "./pokemonQueries";
import {
  EffectivenessGrid,
  StatBars,
  StatRadarChart,
  TypeBadge,
  TypeDistributionChart,
} from "./PokedexCharts";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const ROW_HEIGHT = 36;
const VIEWPORT_HEIGHT = 468;
const OVERSCAN_ROWS = 6;
const DETAILS_DEBOUNCE_MS = 150;
const SELECTED_COLOR = "#00ff99";
const COMPARE_COLOR = "#38bdf8";

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

/**
 * Debounces uncached Pokémon IDs during fast keyboard navigation while
 * resolving already-cached entries from TanStack Query immediately (0ms).
 */
function useDebouncedPokemonId(id: number | null): number | null {
  const queryClient = useQueryClient();
  const [debouncedId, setDebouncedId] = useState<number | null>(id);

  useEffect(() => {
    if (id === null) {
      setDebouncedId(null);
      return;
    }

    if (queryClient.getQueryData(pokemonQueryKeys.detail(id))) {
      setDebouncedId(id);
      return;
    }

    const timer = setTimeout(() => setDebouncedId(id), DETAILS_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [id, queryClient]);

  return debouncedId;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const TreeAnalyticsDemo: FunctionComponent = () => {
  const t = useTranslations("Showroom");

  const typeLabel = useCallback(
    (type: PokemonTypeName) => t(`type-${type}`),
    [t]
  );
  const statLabel = useCallback((stat: StatKey) => t(`stat-${stat}`), [t]);

  /* ---------- Types loading (TanStack Query) ---------- */

  const typesQuery = useQuery(pokemonTypesQueryOptions);
  const types = typesQuery.data?.types ?? null;
  const latencyMs = typesQuery.data?.latencyMs ?? null;

  const typesByName = useMemo(
    () => new Map((types ?? []).map((summary) => [summary.name, summary])),
    [types]
  );

  /* ---------- Tree ---------- */

  const { root, nodeMap } = useMemo(
    () =>
      buildPokedexTree(types ?? [], {
        root: t("tree-root-label"),
        type: typeLabel,
      }),
    [types, t, typeLabel]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState("root");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(["root"])
  );

  const { node: filteredRoot, matchedIds } = useMemo(
    () => filterTree(root, searchQuery),
    [root, searchQuery]
  );

  const effectiveExpanded = useMemo(() => {
    if (!searchQuery.trim()) return expandedIds;
    const merged = new Set(expandedIds);
    matchedIds.forEach((id) => merged.add(id));
    return merged;
  }, [expandedIds, matchedIds, searchQuery]);

  const selectedNode = nodeMap.get(selectedId) ?? root;

  /** Flattened list of rows currently visible in the tree (pre-virtualization). */
  const visibleNodes = useMemo(() => {
    const rows: { node: TreeNode; depth: number }[] = [];
    if (!filteredRoot || filteredRoot.children.length === 0) return rows;

    const visit = (node: TreeNode, depth: number) => {
      rows.push({ node, depth });
      if (node.children.length > 0 && effectiveExpanded.has(node.id)) {
        node.children.forEach((child) => visit(child, depth + 1));
      }
    };
    visit(filteredRoot, 0);
    return rows;
  }, [filteredRoot, effectiveExpanded]);

  /* ---------- Virtualization ---------- */

  const viewportRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef(false);
  const [scrollTop, setScrollTop] = useState(0);

  const firstRow = Math.max(Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN_ROWS, 0);
  const lastRow = Math.min(
    Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN_ROWS,
    visibleNodes.length
  );
  const renderedRows = visibleNodes.slice(firstRow, lastRow);

  // Scroll the selected row into view after keyboard / chart-driven selection.
  useEffect(() => {
    if (!pendingScrollRef.current) return;
    pendingScrollRef.current = false;

    const viewport = viewportRef.current;
    const index = visibleNodes.findIndex((row) => row.node.id === selectedId);
    if (!viewport || index === -1) return;

    const rowTop = index * ROW_HEIGHT;
    if (rowTop < viewport.scrollTop) {
      viewport.scrollTop = rowTop;
    } else if (rowTop + ROW_HEIGHT > viewport.scrollTop + VIEWPORT_HEIGHT) {
      viewport.scrollTop = rowTop + ROW_HEIGHT - VIEWPORT_HEIGHT;
    }
  }, [selectedId, visibleNodes]);

  /* ---------- Tree actions ---------- */

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /** Selects a node, expands all of its ancestors and scrolls it into view. */
  const revealNode = useCallback(
    (id: string) => {
      setSelectedId(id);
      pendingScrollRef.current = true;
      setExpandedIds((prev) => {
        const next = new Set(prev);
        let parentId = nodeMap.get(id)?.parentId;
        while (parentId) {
          next.add(parentId);
          parentId = nodeMap.get(parentId)?.parentId;
        }
        return next;
      });
    },
    [nodeMap]
  );

  const expandAll = () =>
    setExpandedIds(new Set(["root", ...POKEMON_TYPES.map((type) => `type:${type}`)]));

  const collapseAll = () => {
    setExpandedIds(new Set(["root"]));
    setSelectedId("root");
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
  };

  const handleTreeKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = visibleNodes.findIndex((row) => row.node.id === selectedNode.id);
    if (index === -1) return;
    const current = visibleNodes[index].node;
    const isExpanded = effectiveExpanded.has(current.id);

    const select = (id: string) => {
      pendingScrollRef.current = true;
      setSelectedId(id);
    };

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        select(visibleNodes[Math.min(index + 1, visibleNodes.length - 1)].node.id);
        break;
      case "ArrowUp":
        e.preventDefault();
        select(visibleNodes[Math.max(index - 1, 0)].node.id);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (current.children.length === 0) break;
        if (!isExpanded) toggleExpand(current.id);
        else select(current.children[0].id);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (current.children.length > 0 && isExpanded) toggleExpand(current.id);
        else if (current.parentId) select(current.parentId);
        break;
      case "Home":
        e.preventDefault();
        select(visibleNodes[0].node.id);
        break;
      case "End":
        e.preventDefault();
        select(visibleNodes[visibleNodes.length - 1].node.id);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (current.children.length > 0) toggleExpand(current.id);
        break;
    }
  };

  /* ---------- Details & comparison (TanStack Query) ---------- */

  const selectedPokemonId =
    selectedNode.level === "pokemon" ? selectedNode.pokemonId ?? null : null;
  const debouncedPokemonId = useDebouncedPokemonId(selectedPokemonId);
  const [compareId, setCompareId] = useState<number | null>(null);

  const selectedDetailsQuery = useQuery({
    ...pokemonDetailsQueryOptions(debouncedPokemonId ?? 0),
    enabled: debouncedPokemonId !== null,
  });

  const compareDetailsQuery = useQuery({
    ...pokemonDetailsQueryOptions(compareId ?? 0),
    enabled: compareId !== null,
  });

  const isSelectedDetailsReady =
    selectedDetailsQuery.isSuccess &&
    selectedDetailsQuery.data.id === selectedPokemonId;

  const activeCompare =
    compareDetailsQuery.isSuccess &&
    compareDetailsQuery.data.id !== selectedPokemonId
      ? compareDetailsQuery.data
      : null;

  /* ---------- Derived analytics ---------- */

  const rootStats = useMemo(() => {
    const typeNodes = root.children;
    const sumOfTypeCounts = typeNodes.reduce((sum, node) => sum + node.count, 0);
    const topType = [...typeNodes].sort((a, b) => b.count - a.count)[0];
    return {
      // Every dual-type Pokémon is listed under exactly two types.
      dualTypeCount: sumOfTypeCounts - root.count,
      topType,
      distribution: [...typeNodes]
        .filter((node) => node.typeName)
        .sort((a, b) => b.count - a.count)
        .map((node) => ({
          type: node.typeName as PokemonTypeName,
          label: node.label,
          count: node.count,
        })),
    };
  }, [root]);

  const pokemonDefense = useMemo(() => {
    if (!isSelectedDetailsReady || !selectedDetailsQuery.data) return null;
    const combined = Object.fromEntries(
      POKEMON_TYPES.map((type) => [type, 1])
    ) as Record<PokemonTypeName, number>;

    for (const ownType of selectedDetailsQuery.data.types) {
      const summary = typesByName.get(ownType);
      if (!summary) continue;
      const multipliers = getDefenseMultipliers(summary.damage);
      for (const attacker of POKEMON_TYPES) {
        combined[attacker] *= multipliers[attacker];
      }
    }
    return combined;
  }, [isSelectedDetailsReady, selectedDetailsQuery.data, typesByName]);

  /* ---------- Render helpers ---------- */

  const renderKpi = (label: string, value: string | number, accent = false) => (
    <div className="bg-primary rounded-xl p-3 border border-white/5 min-w-0">
      <span className="text-[11px] text-white/50 block truncate">{label}</span>
      <span
        className={`text-base font-bold truncate block ${accent ? "text-accent" : "text-white"}`}
      >
        {value}
      </span>
    </div>
  );

  const renderRootPanel = () => (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {renderKpi(t("tree-kpi-unique"), root.count, true)}
        {renderKpi(t("tree-kpi-types"), root.children.length)}
        {renderKpi(t("tree-kpi-dual"), rootStats.dualTypeCount)}
        {renderKpi(t("tree-kpi-top-type"), rootStats.topType?.label ?? "—")}
      </div>
      <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
        <h4 className="text-sm font-semibold text-white/90">{t("tree-dist-title")}</h4>
        <TypeDistributionChart
          items={rootStats.distribution}
          onSelect={(type) => revealNode(`type:${type}`)}
        />
      </div>
    </>
  );

  const renderTypePanel = (node: TreeNode) => {
    const summary = node.typeName ? typesByName.get(node.typeName) : undefined;
    if (!summary || !node.typeName) return null;

    const share = root.count > 0 ? ((node.count / root.count) * 100).toFixed(1) : "0";

    return (
      <>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {renderKpi(t("tree-kpi-count"), node.count, true)}
          {renderKpi(t("tree-kpi-share"), `${share}%`)}
          {renderKpi(t("tree-strong-against"), summary.damage.doubleTo.length)}
          {renderKpi(t("tree-weak-to"), summary.damage.doubleFrom.length)}
        </div>

        <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-5">
          <EffectivenessGrid
            title={t("tree-attack-title")}
            multipliers={getAttackMultipliers(summary.damage)}
            typeLabel={typeLabel}
          />
          <EffectivenessGrid
            title={t("tree-defense-title")}
            multipliers={getDefenseMultipliers(summary.damage)}
            typeLabel={typeLabel}
            invertColors
          />
        </div>

        <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-white/90">
            {t("tree-members-title")}
          </h4>
          <ul className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
            {node.children.slice(0, 32).map((child) => (
              <li key={child.id}>
                <button
                  type="button"
                  onClick={() => revealNode(child.id)}
                  title={child.label}
                  className="w-full aspect-square rounded-lg bg-primary border border-white/5 hover:border-accent/50 transition-colors flex items-center justify-center"
                >
                  <Image
                    src={getSpriteUrl(child.pokemonId ?? 0)}
                    alt={child.label}
                    width={56}
                    height={56}
                    unoptimized
                    className="[image-rendering:pixelated]"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  };

  const renderPokemonPanel = () => {
    if (
      selectedDetailsQuery.isError &&
      debouncedPokemonId === selectedPokemonId
    ) {
      return (
        <div className="bg-[#232329] border border-rose-500/30 rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
          <AlertTriangle className="w-6 h-6 text-rose-400" aria-hidden="true" />
          <p className="text-sm text-white/75">{t("tree-details-error")}</p>
          <button
            type="button"
            onClick={() => selectedDetailsQuery.refetch()}
            className="text-xs px-3 py-1.5 rounded-full bg-primary border border-white/15 hover:border-accent/60 text-white/85"
          >
            {t("tree-retry")}
          </button>
        </div>
      );
    }

    if (!isSelectedDetailsReady || !selectedDetailsQuery.data) {
      return (
        <div className="bg-[#232329] border border-white/10 rounded-2xl p-6 h-[420px] flex items-center justify-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-accent" aria-hidden="true" />
          {t("tree-details-loading")}
        </div>
      );
    }

    const pokemon = selectedDetailsQuery.data;
    const isPinned = compareId === pokemon.id;

    return (
      <>
        <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row gap-5">
          <div
            className="relative w-full sm:w-[160px] h-[160px] shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: `radial-gradient(circle, ${TYPE_COLORS[pokemon.types[0] ?? "normal"]}40 0%, transparent 70%)`,
            }}
          >
            <Image
              src={pokemon.artwork}
              alt={pokemon.name}
              width={150}
              height={150}
              unoptimized
              className="object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
            />
          </div>

          <div className="flex flex-col gap-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} label={typeLabel(type)} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <span className="text-[11px] text-white/50 block">{t("tree-height")}</span>
                <span className="text-white">{pokemon.heightM.toFixed(1)} m</span>
              </div>
              <div>
                <span className="text-[11px] text-white/50 block">{t("tree-weight")}</span>
                <span className="text-white">{pokemon.weightKg.toFixed(1)} kg</span>
              </div>
              <div>
                <span className="text-[11px] text-white/50 block">{t("tree-base-exp")}</span>
                <span className="text-white">{pokemon.baseExperience ?? "—"}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-white/50 block">{t("tree-abilities")}</span>
                <span className="text-white truncate block">
                  {pokemon.abilities.join(", ") || "—"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-auto">
              <button
                type="button"
                onClick={() => setCompareId(isPinned ? null : pokemon.id)}
                className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  isPinned
                    ? "bg-sky-500/15 border-sky-400/60 text-sky-300"
                    : "bg-primary border-white/15 hover:border-sky-400/60 text-white/85"
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                {isPinned ? t("tree-compare-pinned") : t("tree-compare")}
              </button>
              {compareId !== null && !isPinned && (
                <span className="text-[11px] text-white/50">
                  {t("tree-compare-hint")}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white/90">{t("tree-stats-title")}</h4>
            {activeCompare && (
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5 text-white/80">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SELECTED_COLOR }} />
                  {selectedNode.label}
                </span>
                <span className="flex items-center gap-1.5 text-white/80">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COMPARE_COLOR }} />
                  {formatPokemonName(activeCompare.name)}
                </span>
                <button
                  type="button"
                  onClick={() => setCompareId(null)}
                  aria-label={t("tree-compare-clear")}
                  className="p-1 rounded hover:bg-white/10 text-white/60"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="flex justify-center">
              <StatRadarChart
                statLabel={statLabel}
                series={[
                  ...(activeCompare
                    ? [{ id: "compare", label: activeCompare.name, color: COMPARE_COLOR, stats: activeCompare.stats }]
                    : []),
                  { id: "selected", label: pokemon.name, color: SELECTED_COLOR, stats: pokemon.stats },
                ]}
              />
            </div>
            <StatBars
              stats={pokemon.stats}
              compareStats={activeCompare?.stats}
              color={SELECTED_COLOR}
              compareColor={COMPARE_COLOR}
              statLabel={statLabel}
              totalLabel={t("tree-total")}
            />
          </div>
        </div>

        {pokemonDefense && (
          <div className="bg-[#232329] border border-white/10 rounded-2xl p-5">
            <EffectivenessGrid
              title={t("tree-pokemon-defense")}
              multipliers={pokemonDefense}
              typeLabel={typeLabel}
              invertColors
            />
          </div>
        )}
      </>
    );
  };

  /* ---------- Render ---------- */

  return (
    <div className="flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#232329] border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h2 className="text-xl xl:text-2xl font-bold text-white flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
            {t("tree-title")}
          </h2>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {t("tree-desc")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {typesQuery.isSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border bg-accent/10 border-accent/30 text-accent">
              <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
              {t("tree-source-live")}
              {latencyMs !== null ? ` · ${latencyMs}ms` : ""}
            </span>
          )}
          <button
            type="button"
            onClick={() => typesQuery.refetch()}
            disabled={typesQuery.isFetching}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-primary border border-white/15 hover:border-accent/60 text-white/85 transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${typesQuery.isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {t("tree-refresh")}
          </button>
        </div>
      </div>

      {typesQuery.isError && !types ? (
        <div className="bg-[#232329] border border-rose-500/30 rounded-2xl p-8 flex flex-col items-center gap-3 text-center">
          <AlertTriangle className="w-7 h-7 text-rose-400" aria-hidden="true" />
          <p className="text-sm text-white/75 max-w-md">{t("tree-error")}</p>
          <button
            type="button"
            onClick={() => typesQuery.refetch()}
            className="text-xs px-4 py-2 rounded-full bg-accent text-primary font-semibold"
          >
            {t("tree-retry")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left: virtualized tree */}
          <div className="xl:col-span-5 bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-4 self-start w-full">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (viewportRef.current) viewportRef.current.scrollTop = 0;
                  }}
                  placeholder={t("tree-search-placeholder")}
                  aria-label={t("tree-search-placeholder")}
                  className="w-full h-10 pl-10 pr-4 rounded-lg bg-primary border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/45"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={expandAll}
                    className="px-2.5 py-1 rounded-md bg-primary border border-white/10 hover:border-accent/50 text-white/80 transition-colors"
                  >
                    {t("tree-expand-all")}
                  </button>
                  <button
                    type="button"
                    onClick={collapseAll}
                    className="px-2.5 py-1 rounded-md bg-primary border border-white/10 hover:border-accent/50 text-white/80 transition-colors"
                  >
                    {t("tree-collapse-all")}
                  </button>
                </div>
                <span className="text-white/45 font-mono" title={t("tree-virtual-hint")}>
                  {t("tree-virtual-rows", {
                    rendered: renderedRows.length,
                    total: visibleNodes.length,
                  })}
                </span>
              </div>
            </div>

            <div
              ref={viewportRef}
              role="tree"
              aria-label={t("tree-title")}
              aria-activedescendant={`tree-row-${selectedNode.id}`}
              tabIndex={0}
              onKeyDown={handleTreeKeyDown}
              onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
              style={{ height: VIEWPORT_HEIGHT }}
              className="overflow-y-auto pr-1 rounded-lg focus:outline-none focus-visible:ring-1 focus-visible:ring-accent/50"
            >
              {typesQuery.isPending && !types ? (
                <div className="flex flex-col gap-1.5" aria-busy="true">
                  {Array.from({ length: 12 }, (_, i) => (
                    <div
                      key={i}
                      className="h-8 rounded-lg bg-white/5 animate-pulse"
                      style={{ marginLeft: i === 0 ? 0 : 18, width: `${90 - (i % 4) * 8}%` }}
                    />
                  ))}
                  <span className="sr-only">{t("tree-loading")}</span>
                </div>
              ) : visibleNodes.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-white/50">
                  {t("tree-no-results")}
                </div>
              ) : (
                <div
                  role="presentation"
                  className="relative"
                  style={{ height: visibleNodes.length * ROW_HEIGHT }}
                >
                  {renderedRows.map(({ node, depth }, i) => {
                    const hasChildren = node.children.length > 0;
                    const isExpanded = effectiveExpanded.has(node.id);
                    const isSelected = selectedNode.id === node.id;
                    const isCompared =
                      node.level === "pokemon" && node.pokemonId === compareId;

                    return (
                      <div
                        key={node.id}
                        id={`tree-row-${node.id}`}
                        role="treeitem"
                        aria-level={depth + 1}
                        aria-expanded={hasChildren ? isExpanded : undefined}
                        aria-selected={isSelected}
                        onClick={() => setSelectedId(node.id)}
                        onDoubleClick={() => hasChildren && toggleExpand(node.id)}
                        style={{
                          top: (firstRow + i) * ROW_HEIGHT,
                          height: ROW_HEIGHT - 2,
                          paddingLeft: depth * 18 + 6,
                        }}
                        className={`absolute left-0 right-0 flex items-center justify-between gap-2 pr-3 rounded-lg cursor-pointer text-sm select-none border transition-colors ${
                          isSelected
                            ? "bg-accent/15 text-accent border-accent/40"
                            : "hover:bg-white/5 text-white/85 border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {hasChildren ? (
                            <button
                              type="button"
                              tabIndex={-1}
                              aria-label={isExpanded ? t("tree-collapse") : t("tree-expand")}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpand(node.id);
                              }}
                              className="w-5 h-5 flex items-center justify-center rounded hover:bg-white/10 shrink-0"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </button>
                          ) : null}

                          {node.level === "type" && node.typeName && (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: TYPE_COLORS[node.typeName] }}
                            />
                          )}

                          {node.level === "pokemon" && node.pokemonId && (
                            <Image
                              src={getSpriteUrl(node.pokemonId)}
                              alt=""
                              width={28}
                              height={28}
                              unoptimized
                              className="shrink-0 -my-1"
                            />
                          )}

                          <span className="truncate font-medium">{node.label}</span>

                          {isCompared && (
                            <GitCompareArrows
                              className="w-3.5 h-3.5 text-sky-300 shrink-0"
                              aria-label={t("tree-compare-pinned")}
                            />
                          )}
                        </div>

                        <span className="text-xs font-mono text-white/50 shrink-0">
                          {node.level === "pokemon" && node.pokemonId
                            ? formatDexNumber(node.pokemonId)
                            : node.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="text-[11px] text-white/45">{t("tree-kb-hint")}</p>
          </div>

          {/* Right: level-aware analytics panel */}
          <div className="xl:col-span-7 flex flex-col gap-6 min-w-0">
            <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-white/45">
                  {t("tree-selected-node")} · {t(`tree-level-${selectedNode.level}`)}
                </span>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2 truncate">
                  {selectedNode.label}
                  {selectedNode.level === "pokemon" && selectedNode.pokemonId && (
                    <span className="text-sm font-mono font-normal text-white/45">
                      {formatDexNumber(selectedNode.pokemonId)}
                    </span>
                  )}
                </h3>
              </div>
              {selectedNode.level === "type" && selectedNode.typeName && (
                <TypeBadge type={selectedNode.typeName} label={selectedNode.label} />
              )}
            </div>

            {selectedNode.level === "root" && types && renderRootPanel()}
            {selectedNode.level === "type" && renderTypePanel(selectedNode)}
            {selectedNode.level === "pokemon" && renderPokemonPanel()}
          </div>
        </div>
      )}
    </div>
  );
};

export default TreeAnalyticsDemo;
