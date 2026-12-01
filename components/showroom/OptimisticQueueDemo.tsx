"use client";

import {
  FormEvent,
  FunctionComponent,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Terminal,
  Trash2,
  Undo2,
  Zap,
} from "lucide-react";

type ShipmentStatus = "queued" | "transit" | "customs" | "delivered";

type Shipment = {
  id: string;
  route: string;
  carrier: string;
  weightKg: number;
  status: ShipmentStatus;
  priority: "normal" | "high";
  pending?: boolean;
  error?: string;
};

type LogType = "OPTIMISTIC" | "CONFIRMED" | "ROLLBACK" | "UNDO" | "REDO" | "ABORTED";

type LogEntry = {
  id: string;
  time: string;
  type: LogType;
  message: string;
  latencyMs?: number;
};

type HistoryState = {
  past: Shipment[][];
  present: Shipment[];
  future: Shipment[][];
};

type HistoryAction =
  | { type: "APPLY"; next: Shipment[]; recordHistory: boolean }
  | { type: "SETTLE"; updater: (items: Shipment[]) => Shipment[] }
  | { type: "UNDO" }
  | { type: "REDO" };

const STATUS_FLOW: ShipmentStatus[] = ["queued", "transit", "customs", "delivered"];

const INITIAL_SHIPMENTS: Shipment[] = [
  {
    id: "SHP-401",
    route: "Gdańsk → Rotterdam",
    carrier: "EuroFreight",
    weightKg: 12400,
    status: "transit",
    priority: "high",
  },
  {
    id: "SHP-402",
    route: "Warszawa → Hamburg",
    carrier: "NordicLine",
    weightKg: 8200,
    status: "queued",
    priority: "normal",
  },
  {
    id: "SHP-403",
    route: "Kraków → Antwerp",
    carrier: "VeloCargo",
    weightKg: 5600,
    status: "customs",
    priority: "high",
  },
  {
    id: "SHP-404",
    route: "Wrocław → Milan",
    carrier: "AlpineTrans",
    weightKg: 14800,
    status: "delivered",
    priority: "normal",
  },
];

function stripTransient(items: Shipment[]): Shipment[] {
  return items.map((item) => ({
    id: item.id,
    route: item.route,
    carrier: item.carrier,
    weightKg: item.weightKg,
    status: item.status,
    priority: item.priority,
  }));
}

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case "APPLY":
      return {
        past: action.recordHistory
          ? [...state.past.slice(-19), stripTransient(state.present)]
          : state.past,
        present: action.next,
        future: action.recordHistory ? [] : state.future,
      };
    case "SETTLE":
      return {
        ...state,
        present: action.updater(state.present),
      };
    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [stripTransient(state.present), ...state.future],
      };
    }
    case "REDO": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, stripTransient(state.present)],
        present: next,
        future: state.future.slice(1),
      };
    }
    default:
      return state;
  }
}

function formatNow(): string {
  return new Date().toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const STATUS_BADGE_STYLES: Record<ShipmentStatus, string> = {
  queued: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  transit: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  customs: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  delivered: "bg-accent/15 text-accent border-accent/40",
};

const LOG_BADGE_STYLES: Record<LogType, string> = {
  OPTIMISTIC: "text-sky-300",
  CONFIRMED: "text-accent",
  ROLLBACK: "text-rose-400",
  UNDO: "text-amber-300",
  REDO: "text-violet-300",
  ABORTED: "text-white/50",
};

const OptimisticQueueDemo: FunctionComponent = () => {
  const t = useTranslations("Showroom");

  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: INITIAL_SHIPMENTS,
    future: [],
  });

  const [latencyMs, setLatencyMs] = useState<number>(650);
  const [failureRate, setFailureRate] = useState<number>(20);
  const [forceNextFail, setForceNextFail] = useState<boolean>(false);

  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "all">("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const [newRoute, setNewRoute] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const seqRef = useRef(405);
  const forceFailRef = useRef(forceNextFail);
  forceFailRef.current = forceNextFail;

  const pushLog = useCallback((type: LogType, message: string, ms?: number) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: formatNow(),
        type,
        message,
        latencyMs: ms,
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  // Simulated async API call with deterministic/probabilistic chaos
  const simulateServerMutation = useCallback(async (): Promise<{ duration: number }> => {
    const start = performance.now();
    const shouldFail =
      forceFailRef.current || Math.random() * 100 < failureRate;

    if (forceFailRef.current) {
      setForceNextFail(false);
    }

    await new Promise((resolve) => setTimeout(resolve, latencyMs));
    const duration = Math.round(performance.now() - start);

    if (shouldFail) {
      throw new Error(`503 Service Unavailable (${duration}ms)`);
    }
    return { duration };
  }, [failureRate, latencyMs]);

  // Debounced search + AbortController race condition guard
  useEffect(() => {
    const controller = new AbortController();
    const query = searchInput.trim();

    if (!query) {
      setAppliedSearch("");
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      if (controller.signal.aborted) return;
      setAppliedSearch(query);
      setIsSearching(false);
    }, 280);

    return () => {
      clearTimeout(timer);
      if (!controller.signal.aborted) {
        controller.abort();
        if (query.length > 1) {
          pushLog("ABORTED", `Cancelled stale query "${query}"`);
        }
      }
    };
  }, [searchInput, pushLog]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y
  const handleUndo = useCallback(() => {
    if (history.past.length === 0) return;
    dispatch({ type: "UNDO" });
    pushLog("UNDO", "Reverted to previous state snapshot");
  }, [history.past.length, pushLog]);

  const handleRedo = useCallback(() => {
    if (history.future.length === 0) return;
    dispatch({ type: "REDO" });
    pushLog("REDO", "Restored next state snapshot");
  }, [history.future.length, pushLog]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (history.past.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "y" ||
          (e.shiftKey && e.key.toLowerCase() === "z"))
      ) {
        if (history.future.length > 0) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, history.past.length, history.future.length]);

  const handleAdvanceStatus = async (shipment: Shipment) => {
    const currentIdx = STATUS_FLOW.indexOf(shipment.status);
    const nextStatus = STATUS_FLOW[(currentIdx + 1) % STATUS_FLOW.length];
    const previousStatus = shipment.status;

    pushLog(
      "OPTIMISTIC",
      `${shipment.id}: ${previousStatus} → ${nextStatus}`
    );

    dispatch({
      type: "APPLY",
      recordHistory: true,
      next: history.present.map((item) =>
        item.id === shipment.id
          ? { ...item, status: nextStatus, pending: true, error: undefined }
          : item
      ),
    });

    try {
      const { duration } = await simulateServerMutation();
      dispatch({
        type: "SETTLE",
        updater: (items) =>
          items.map((item) =>
            item.id === shipment.id
              ? { ...item, pending: false, error: undefined }
              : item
          ),
      });
      pushLog("CONFIRMED", `${shipment.id} synced as ${nextStatus}`, duration);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      dispatch({
        type: "SETTLE",
        updater: (items) =>
          items.map((item) =>
            item.id === shipment.id
              ? { ...item, status: previousStatus, pending: false, error: msg }
              : item
          ),
      });
      pushLog(
        "ROLLBACK",
        `${shipment.id} reverted to ${previousStatus} (${msg})`
      );
    }
  };

  const handleTogglePriority = async (shipment: Shipment) => {
    const prevPriority = shipment.priority;
    const nextPriority = prevPriority === "high" ? "normal" : "high";

    pushLog("OPTIMISTIC", `${shipment.id}: priority → ${nextPriority}`);

    dispatch({
      type: "APPLY",
      recordHistory: true,
      next: history.present.map((item) =>
        item.id === shipment.id
          ? { ...item, priority: nextPriority, pending: true, error: undefined }
          : item
      ),
    });

    try {
      const { duration } = await simulateServerMutation();
      dispatch({
        type: "SETTLE",
        updater: (items) =>
          items.map((item) =>
            item.id === shipment.id ? { ...item, pending: false } : item
          ),
      });
      pushLog(
        "CONFIRMED",
        `${shipment.id} priority saved (${nextPriority})`,
        duration
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      dispatch({
        type: "SETTLE",
        updater: (items) =>
          items.map((item) =>
            item.id === shipment.id
              ? { ...item, priority: prevPriority, pending: false, error: msg }
              : item
          ),
      });
      pushLog(
        "ROLLBACK",
        `${shipment.id} priority rolled back to ${prevPriority}`
      );
    }
  };

  const handleAddShipment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newRoute.trim();
    if (!trimmed) return;

    const tempId = `TMP-${Math.floor(100 + Math.random() * 899)}`;
    const optimisticItem: Shipment = {
      id: tempId,
      route: trimmed,
      carrier: "DirectExpress",
      weightKg: 4500 + Math.floor(Math.random() * 9000),
      status: "queued",
      priority: "normal",
      pending: true,
    };

    setNewRoute("");
    pushLog("OPTIMISTIC", `Create ${tempId} (${trimmed})`);

    dispatch({
      type: "APPLY",
      recordHistory: true,
      next: [optimisticItem, ...history.present],
    });

    try {
      const { duration } = await simulateServerMutation();
      const confirmedId = `SHP-${seqRef.current++}`;
      dispatch({
        type: "SETTLE",
        updater: (items) =>
          items.map((item) =>
            item.id === tempId
              ? { ...item, id: confirmedId, pending: false }
              : item
          ),
      });
      pushLog("CONFIRMED", `Assigned server ID ${confirmedId}`, duration);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      dispatch({
        type: "SETTLE",
        updater: (items) => items.filter((item) => item.id !== tempId),
      });
      pushLog("ROLLBACK", `Removed ${tempId} after failed POST (${msg})`);
    }
  };

  const visibleShipments = useMemo(() => {
    const q = appliedSearch.toLowerCase();
    return history.present.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.route.toLowerCase().includes(q) ||
        item.carrier.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [history.present, statusFilter, appliedSearch]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-2">
        <h2 className="text-xl xl:text-2xl font-bold text-white flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
          {t("optimistic-title")}
        </h2>
        <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-3xl">
          {t("optimistic-desc")}
        </p>
      </div>

      {/* Chaos & Time-Travel Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#232329] border border-white/10 rounded-2xl p-5">
        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="latency-slider" className="text-white/70">
              {t("optimistic-latency")}
            </label>
            <span className="font-mono text-accent">{latencyMs} ms</span>
          </div>
          <input
            id="latency-slider"
            type="range"
            min={150}
            max={2000}
            step={50}
            value={latencyMs}
            onChange={(e) => setLatencyMs(Number(e.target.value))}
            className="accent-[#00ff99] cursor-pointer"
          />
        </div>

        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="failure-slider" className="text-white/70">
              {t("optimistic-failure-rate")}
            </label>
            <span className="font-mono text-rose-400">{failureRate}%</span>
          </div>
          <input
            id="failure-slider"
            type="range"
            min={0}
            max={80}
            step={10}
            value={failureRate}
            onChange={(e) => setFailureRate(Number(e.target.value))}
            className="accent-rose-400 cursor-pointer"
          />
        </div>

        <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => setForceNextFail((prev) => !prev)}
            className={`text-xs px-3 py-2 rounded-lg border transition-all inline-flex items-center gap-1.5 ${
              forceNextFail
                ? "bg-rose-500/20 border-rose-400 text-rose-300 font-semibold"
                : "bg-primary border-white/15 text-white/80 hover:border-rose-400/60"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            {t("optimistic-force-fail")}
          </button>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.past.length === 0}
              aria-label={t("optimistic-undo")}
              className="px-2.5 py-2 rounded-lg bg-primary border border-white/15 hover:border-accent/60 text-white/85 disabled:opacity-35 transition-colors inline-flex items-center gap-1 text-xs"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t("optimistic-undo")}</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={history.future.length === 0}
              aria-label={t("optimistic-redo")}
              className="px-2.5 py-2 rounded-lg bg-primary border border-white/15 hover:border-accent/60 text-white/85 disabled:opacity-35 transition-colors inline-flex items-center gap-1 text-xs"
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t("optimistic-redo")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Board + Live Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Interactive Dispatch Queue */}
        <div className="xl:col-span-7 bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
          {/* Add shipment form */}
          <form onSubmit={handleAddShipment} className="flex gap-2">
            <input
              type="text"
              value={newRoute}
              onChange={(e) => setNewRoute(e.target.value)}
              placeholder={t("optimistic-add-placeholder")}
              aria-label={t("optimistic-add-placeholder")}
              className="flex-1 h-10 px-3.5 rounded-lg bg-primary border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/45"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-primary font-semibold text-sm inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t("optimistic-add-btn")}
            </button>
          </form>

          {/* Search & Status filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t("optimistic-search-placeholder")}
                aria-label={t("optimistic-search-placeholder")}
                className="w-full h-9 pl-9 pr-8 rounded-lg bg-primary border border-white/10 focus:border-accent outline-none text-xs text-white placeholder:text-white/45"
              />
              {isSearching && (
                <Loader2 className="w-3.5 h-3.5 text-accent animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            <div className="flex flex-wrap gap-1">
              {(["all", ...STATUS_FLOW] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors ${
                    statusFilter === status
                      ? "bg-accent text-primary border-accent font-bold"
                      : "bg-primary text-white/70 border-white/10 hover:text-white"
                  }`}
                >
                  {status === "all"
                    ? t("optimistic-filter-all")
                    : t(`optimistic-status-${status}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Shipment rows */}
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {visibleShipments.map((shipment) => (
                <motion.div
                  key={shipment.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl border p-4 bg-primary flex flex-col gap-3 transition-colors ${
                    shipment.error
                      ? "border-rose-500/60"
                      : shipment.pending
                      ? "border-accent/50"
                      : "border-white/10"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono text-accent">
                        {shipment.id}
                      </span>
                      <span className="text-sm font-semibold text-white truncate">
                        {shipment.route}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {shipment.pending && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-accent">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {t("optimistic-syncing")}
                        </span>
                      )}
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE_STYLES[shipment.status]
                        }`}
                      >
                        {t(`optimistic-status-${shipment.status}`)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-white/50">
                      {shipment.carrier} ·{" "}
                      {(shipment.weightKg / 1000).toFixed(1)} t
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={shipment.pending}
                        onClick={() => handleTogglePriority(shipment)}
                        className={`px-2.5 py-1 rounded-md border inline-flex items-center gap-1 transition-colors disabled:opacity-40 ${
                          shipment.priority === "high"
                            ? "bg-amber-500/15 border-amber-400/50 text-amber-300"
                            : "bg-[#232329] border-white/10 text-white/65 hover:text-white"
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        {t("optimistic-priority")}
                      </button>

                      <button
                        type="button"
                        disabled={shipment.pending}
                        onClick={() => handleAdvanceStatus(shipment)}
                        className="px-2.5 py-1 rounded-md bg-[#232329] border border-white/15 hover:border-accent/60 text-white/90 inline-flex items-center gap-1 transition-colors disabled:opacity-40"
                      >
                        <span>{t("optimistic-advance")}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-accent" />
                      </button>
                    </div>
                  </div>

                  {shipment.error && (
                    <div className="flex items-center justify-between gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                      <span className="flex items-center gap-1.5">
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        Rollback: {shipment.error}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(shipment)}
                        className="underline font-semibold hover:text-white shrink-0"
                      >
                        {t("optimistic-retry")}
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <p className="text-[11px] text-white/45">{t("optimistic-kb-hint")}</p>
        </div>

        {/* Right: Live Mutation & State Inspector */}
        <div className="xl:col-span-5 bg-[#16161b] border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-accent" aria-hidden="true" />
              {t("optimistic-log-title")}
            </h3>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="text-xs text-white/50 hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t("optimistic-log-clear")}
            </button>
          </div>

          <div className="h-[420px] overflow-y-auto flex flex-col gap-2 font-mono text-xs pr-1">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-white/45 px-4 gap-2">
                <CheckCircle2 className="w-6 h-6 text-accent/40" />
                <p className="font-sans text-xs leading-relaxed">
                  {t("optimistic-log-empty")}
                </p>
              </div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg bg-[#232329]/80 border border-white/5 px-3 py-2 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${LOG_BADGE_STYLES[entry.type]}`}>
                      [{entry.type}]
                    </span>
                    <span className="text-[10px] text-white/40">
                      {entry.time}
                      {entry.latencyMs !== undefined
                        ? ` · ${entry.latencyMs}ms`
                        : ""}
                    </span>
                  </div>
                  <span className="text-white/80 break-words">
                    {entry.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OptimisticQueueDemo;
