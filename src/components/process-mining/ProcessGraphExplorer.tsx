"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  BaseEdge,
  getSmoothStepPath,
  type Node,
  type Edge,
  type NodeProps,
  type EdgeProps,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { Play, Pause, RotateCcw, Route, Timer, ShieldAlert, Info } from "lucide-react";
import { PROCESS_VARIANTS, TOTAL_CASES, DEMO_DURATIONS } from "../../data/process-mining-data";
import { buildDfg, getPathEdges, getPathNodes, formatCount, formatPct, START, END } from "../../lib/dfg";

type Mode = "discovery" | "performance" | "compliance";

type NodeData = {
  label: string;
  count: number;
  total: number;
  kind: "start" | "end" | "activity";
  mode: Mode;
  maxCount: number;
  isOnPath: boolean;
  hasPath: boolean;
  waitHours: number | null; // illustrative max incoming wait
};

type EdgeData = {
  count: number;
  total: number;
  mode: Mode;
  maxCount: number;
  isOnPath: boolean;
  hasPath: boolean;
  isDeviation: boolean;
  isCancel: boolean;
  duration: { medianHours: number; p90Hours: number; note: string } | null;
};

const ACTIVITY_LABELS: Record<string, string> = {
  [START]: "Start",
  [END]: "End",
  "place order": "Place\norder",
  "send invoice": "Send\ninvoice",
  "pay": "Pay",
  "cancel order": "Cancel\norder",
  "prepare delivery": "Prepare\ndelivery",
  "make delivery": "Make\ndelivery",
  "confirm payment": "Confirm\npayment",
};

function nodeSize(count: number, max: number) {
  const r = Math.sqrt(count / Math.max(1, max));
  const w = 118 + r * 34;
  const h = 44 + r * 10;
  return { w, h };
}

function layoutDfg(nodes: Node<NodeData>[], edges: Edge<EdgeData>[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "LR", nodesep: 28, ranksep: 58, marginx: 20, marginy: 20 });
  nodes.forEach((n) => {
    const { w, h } = nodeSize(n.data.count, n.data.maxCount || 1);
    g.setNode(n.id, { width: w, height: h });
  });
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);
  return nodes.map((n) => {
    const p = g.node(n.id);
    const { w, h } = nodeSize(n.data.count, n.data.maxCount || 1);
    return { ...n, position: { x: p.x - w / 2, y: p.y - h / 2 }, width: w, height: h };
  });
}

function waitForNode(nodeId: string): number | null {
  // illustrative: max median wait of incoming edges
  const incoming = DEMO_DURATIONS.filter((d) => d.to === nodeId);
  if (!incoming.length) return null;
  return Math.max(...incoming.map((d) => d.medianHours));
}

function perfColor(hours: number | null): { bg: string; border: string; text: string } {
  if (hours == null) return { bg: "rgba(148,163,184,0.10)", border: "rgba(148,163,184,0.45)", text: "#64748b" };
  if (hours >= 72) return { bg: "rgba(244,63,94,0.12)", border: "rgba(244,63,94,0.70)", text: "#e11d48" }; // bottleneck
  if (hours >= 24) return { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.70)", text: "#b45309" };
  return { bg: "rgba(16,185,129,0.10)", border: "rgba(16,185,129,0.55)", text: "#059669" };
}

function ProcessNode({ data, selected }: NodeProps<Node<NodeData>>) {
  const { label, count, total, kind, mode, maxCount, isOnPath, hasPath, waitHours } = data;
  const pct = formatPct(count, total);
  const isTerminal = kind === "start" || kind === "end";
  const baseBorder = isTerminal ? "rgba(100,116,139,0.45)" : "rgba(20,184,166,0.45)";
  const baseBg = isTerminal ? "rgba(148,163,184,0.08)" : "rgba(20,184,166,0.07)";
  const perf = perfColor(waitHours);
  const border = mode === "performance" && !isTerminal ? perf.border : baseBorder;
  const bg = mode === "performance" && !isTerminal ? perf.bg : baseBg;
  const dim = hasPath && !isOnPath;
  const glow = isOnPath ? "0 0 0 2px rgba(16,185,129,0.25), 0 8px 24px rgba(16,185,129,0.10)" : "0 1px 0 rgba(0,0,0,0.03)";
  const lines = (ACTIVITY_LABELS[label] || label).split("\n");

  return (
    <motion.div
      initial={false}
      animate={{ opacity: dim ? 0.3 : 1, scale: isOnPath ? 1.02 : 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className="rounded-xl border px-3 py-2 relative"
      style={{
        minWidth: nodeSize(count, maxCount || 1).w,
        minHeight: nodeSize(count, maxCount || 1).h,
        borderColor: border,
        background: bg,
        boxShadow: glow,
      }}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0, width: 8, height: 8, border: 0, background: "transparent" }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0, width: 8, height: 8, border: 0, background: "transparent" }} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] leading-tight font-semibold text-neutral-800 dark:text-neutral-100 whitespace-pre-line">
            {lines.map((l, i) => <span key={i} className="block">{l}</span>)}
          </p>
          {mode === "discovery" && !isTerminal && (
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 font-mono tabular-nums">{formatCount(count)} <span className="opacity-70">({pct})</span></p>
          )}
          {mode === "performance" && !isTerminal && (
            <p className="text-[10px] mt-0.5 font-mono tabular-nums" style={{ color: perf.text }}>
              {waitHours == null ? "—" : `~${waitHours} h Waiting time`}
            </p>
          )}
          {mode === "compliance" && !isTerminal && (
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 font-mono tabular-nums">{formatCount(count)}</p>
          )}
          {isTerminal && <p className="text-[10px] text-neutral-500 mt-0.5 font-mono tabular-nums">{formatCount(count)}</p>}
        </div>
        {mode === "discovery" && !isTerminal && (
          <span className="shrink-0 mt-0.5 inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "rgba(20,184,166,0.8)" }} />
        )}
        {mode === "performance" && !isTerminal && waitHours != null && waitHours >= 72 && (
          <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(244,63,94,0.12)", color: "#e11d48" }}>Hotspot</span>
        )}
      </div>
    </motion.div>
  );
}

function FlowEdge(props: EdgeProps<Edge<EdgeData>>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, markerEnd } = props;
  const [edgePath] = getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, borderRadius: 16 });
  if (!data) return null;
  const { count, total, mode, maxCount, isOnPath, hasPath, isDeviation, isCancel, duration } = data;
  const ratio = count / Math.max(1, maxCount);
  const width = 1.2 + Math.sqrt(ratio) * 9;
  const dim = hasPath && !isOnPath;
  let stroke = "rgba(100,116,139,0.35)";
  if (mode === "discovery") stroke = "rgba(20,184,166,0.55)";
  if (mode === "performance") {
    const h = duration?.medianHours ?? 0;
    stroke = h >= 72 ? "rgba(244,63,94,0.75)" : h >= 24 ? "rgba(245,158,11,0.75)" : "rgba(16,185,129,0.6)";
  }
  if (mode === "compliance") {
    stroke = isDeviation ? "rgba(244,63,94,0.8)" : isCancel ? "rgba(245,158,11,0.75)" : "rgba(100,116,139,0.35)";
  }
  if (isOnPath) stroke = mode === "compliance" && isDeviation ? "rgba(244,63,94,0.95)" : mode === "compliance" && isCancel ? "rgba(245,158,11,0.95)" : "rgba(16,185,129,0.95)";

  const dash = (mode === "compliance" && (isDeviation || isCancel)) ? "6 4" : undefined;
  const label = formatCount(count);
  const pct = formatPct(count, total);

  return (
    <g style={{ opacity: dim ? 0.12 : 1 }}>
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={{ stroke, strokeWidth: width, strokeDasharray: dash, strokeLinecap: "round" }} />
      {/* animated flow pulse for path / discovery highlight */}
      {isOnPath && (
        <circle r="3" fill={stroke}>
          <animateMotion dur="1.8s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
      {/* label */}
      <EdgeLabelRendererLike x={(sourceX + targetX) / 2} y={(sourceY + targetY) / 2} label={label} sub={mode === "discovery" ? pct : mode === "performance" && duration ? `~${duration.medianHours} h` : mode === "compliance" && isDeviation ? "Deviation" : mode === "compliance" && isCancel ? "Cancellation" : pct} highlight={isOnPath} danger={mode === "compliance" && isDeviation} warn={mode === "compliance" && isCancel} />
    </g>
  );
}

function EdgeLabelRendererLike({ x, y, label, sub, highlight, danger, warn }: { x: number; y: number; label: string; sub: string; highlight: boolean; danger: boolean; warn: boolean }) {
  const fg = danger ? "#be123c" : warn ? "#b45309" : highlight ? "#047857" : "#64748b";
  const bg = danger ? "rgba(255,241,242,0.95)" : warn ? "rgba(255,251,235,0.95)" : "rgba(255,255,255,0.94)";
  const border = danger ? "rgba(244,63,94,0.3)" : warn ? "rgba(245,158,11,0.3)" : "rgba(148,163,184,0.25)";
  return (
    <foreignObject x={x - 34} y={y - 16} width={68} height={34} style={{ overflow: "visible", pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, padding: "2px 6px", fontSize: 9, lineHeight: 1.2, textAlign: "center", boxShadow: "0 1px 2px rgba(0,0,0,0.04)", color: fg, fontFamily: "ui-sans-serif, system-ui" }}>
          <div style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{label}</div>
          <div style={{ opacity: 0.85, whiteSpace: "nowrap" }}>{sub}</div>
        </div>
      </div>
    </foreignObject>
  );
}

const nodeTypes = { process: ProcessNode };
const edgeTypes = { process: FlowEdge };
function getDuration(source: string, target: string) {
  return DEMO_DURATIONS.find((d) => d.from === source && d.to === target) ?? null;
}

function isDeviationEdge(source: string, target: string) {
  // expected: place order -> send invoice -> pay. Deviations: place order->pay, pay->send invoice
  return (source === "place order" && target === "pay") || (source === "pay" && target === "send invoice");
}
function isCancelEdge(source: string, target: string) {
  return target === "cancel order" || source === "cancel order";
}

function Inner() {
  const [mode, setMode] = useState<Mode>("discovery");
  const [activeVariant, setActiveVariant] = useState<string | null>("v1");
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ v1: true, v2: true, v3: true, v4: true, v5: true });
  const [minCount, setMinCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buildStep, setBuildStep] = useState<number | null>(null); // how many variants included in build animation
  const timerRef = useRef<number | null>(null);

  const activeVariants = useMemo(() => {
    const base = PROCESS_VARIANTS.filter((v) => enabled[v.id] && v.count >= minCount);
    if (buildStep === null) return base;
    // progressive build: add variants in descending frequency order
    const ordered = [...PROCESS_VARIANTS].sort((a, b) => b.count - a.count);
    const allowed = new Set(ordered.slice(0, buildStep).map((v) => v.id));
    return base.filter((v) => allowed.has(v.id));
  }, [enabled, minCount, buildStep]);

  const dfg = useMemo(() => buildDfg(activeVariants), [activeVariants]);
  const maxNode = useMemo(() => Math.max(1, ...dfg.nodes.map((n) => n.count)), [dfg]);
  const maxEdge = useMemo(() => Math.max(1, ...dfg.edges.map((e) => e.count)), [dfg]);

  const pathEdges = useMemo(() => {
    if (!activeVariant) return new Set<string>();
    const v = PROCESS_VARIANTS.find((x) => x.id === activeVariant);
    if (!v || !enabled[v.id]) return new Set<string>();
    return new Set(getPathEdges(v.steps));
  }, [activeVariant, enabled]);
  const pathNodes = useMemo(() => {
    if (!activeVariant) return new Set<string>();
    const v = PROCESS_VARIANTS.find((x) => x.id === activeVariant);
    if (!v || !enabled[v.id]) return new Set<string>();
    return new Set(getPathNodes(v.steps));
  }, [activeVariant, enabled]);
  const hasPath = pathEdges.size > 0;

  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node<NodeData>[] = dfg.nodes.map((n) => ({
      id: n.id,
      type: "process",
      position: { x: 0, y: 0 },
      data: {
        label: n.id,
        count: n.count,
        total: dfg.totalCases || TOTAL_CASES,
        kind: n.kind,
        mode,
        maxCount: maxNode,
        isOnPath: pathNodes.has(n.id),
        hasPath,
        waitHours: waitForNode(n.id),
      },
      draggable: false,
      selectable: false,
    }));
    const edges: Edge<EdgeData>[] = dfg.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: "process",
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: "rgba(100,116,139,0.5)" },
      data: {
        count: e.count,
        total: dfg.totalCases || TOTAL_CASES,
        mode,
        maxCount: maxEdge,
        isOnPath: pathEdges.has(e.id),
        hasPath,
        isDeviation: isDeviationEdge(e.source, e.target),
        isCancel: isCancelEdge(e.source, e.target),
        duration: getDuration(e.source, e.target),
      },
    }));
    const laid = layoutDfg(nodes, edges);
    return { initialNodes: laid, initialEdges: edges };
  }, [dfg, mode, maxNode, maxEdge, pathEdges, pathNodes, hasPath]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => { setNodes(initialNodes); setEdges(initialEdges); }, [initialNodes, initialEdges, setNodes, setEdges]);

  // build animation
  useEffect(() => {
    if (!playing) { if (timerRef.current) window.clearTimeout(timerRef.current); return; }
    if (buildStep === null) setBuildStep(0);
    const current = buildStep ?? 0;
    if (current >= PROCESS_VARIANTS.length) { setPlaying(false); return; }
    timerRef.current = window.setTimeout(() => setBuildStep(current + 1), 1200);
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, [playing, buildStep]);

  const startBuild = () => { setBuildStep(0); setPlaying(true); setActiveVariant(null); };
  const resetBuild = () => { setPlaying(false); setBuildStep(null); setActiveVariant("v1"); setEnabled({ v1: true, v2: true, v3: true, v4: true, v5: true }); setMinCount(0); };

  const visibleCases = dfg.totalCases;
  const visibleShare = (visibleCases / TOTAL_CASES) * 100;
  const deviationCount = (enabled.v4 && PROCESS_VARIANTS[3].count >= minCount ? PROCESS_VARIANTS[3].count : 0) + (enabled.v5 && PROCESS_VARIANTS[4].count >= minCount ? PROCESS_VARIANTS[4].count : 0);

  return (
    <div className="process-mining-wide not-prose my-10 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/70 dark:bg-neutral-950/60 overflow-hidden">
      <div className="px-5 pt-5 pb-4 border-b border-neutral-200/70 dark:border-neutral-800/80">
        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-emerald-700/80 dark:text-emerald-400/80 mb-1">Interactive process explorer</p>
        <h3 className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-neutral-50 m-0" style={{ fontFamily: "var(--font-serif, Georgia, serif)" }}>From event log to process model</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-3xl">This aggregated demo model highlights common paths, waiting times, and deviations. Its graph is calculated from the variant data — not drawn by hand.</p>
      </div>

      <div className="px-5 py-3 border-b border-neutral-200/70 dark:border-neutral-800/80 flex flex-wrap gap-2 items-center justify-between bg-neutral-50/60 dark:bg-neutral-900/30">
        <div className="inline-flex rounded-lg border border-neutral-200 dark:border-neutral-800 p-0.5 bg-neutral-100/70 dark:bg-neutral-900/70">
          {([{ id: "discovery", label: "Discovery", icon: Route }, { id: "performance", label: "Performance", icon: Timer }, { id: "compliance", label: "Conformance", icon: ShieldAlert }] as const).map((t) => {
            const Icon = t.icon;
            const active = mode === t.id;
            return (
              <button key={t.id} onClick={() => setMode(t.id)} aria-pressed={active}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 ${active ? "text-neutral-900 dark:text-neutral-50" : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"}`}>
                {active && <motion.span layoutId="pm-mode" className="absolute inset-0 rounded-md bg-white dark:bg-neutral-800 shadow-sm border border-neutral-200/70 dark:border-neutral-700/70" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                <span className="relative z-10 inline-flex items-center gap-1.5"><Icon size={13} />{t.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={playing ? () => setPlaying(false) : startBuild} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700">
            {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Pause" : "Build model"}
          </button>
          <button onClick={resetBuild} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700">
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[320px_minmax(0,1fr)] gap-0">
        {/* Left panel */}
        <div className="border-b xl:border-b-0 xl:border-r border-neutral-200/70 dark:border-neutral-800/80 p-4 bg-neutral-50/40 dark:bg-neutral-900/20 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Variants ({PROCESS_VARIANTS.length})</p>
            <p className="text-[11px] font-mono tabular-nums text-neutral-500">{formatCount(visibleCases)} / {formatCount(TOTAL_CASES)}</p>
          </div>
          <div className="mb-3">
            <div className="h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
              <motion.div className="h-full rounded-full bg-emerald-500" initial={false} animate={{ width: `${visibleShare}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }} />
            </div>
            <p className="text-[10px] text-neutral-500 mt-1">{visibleShare.toLocaleString("en-US", { maximumFractionDigits: 1 })}% of cases visible</p>
          </div>

          <div className="space-y-1.5">
            {PROCESS_VARIANTS.map((v, idx) => {
              const on = enabled[v.id] && v.count >= minCount;
              const inBuild = buildStep === null || idx < buildStep;
              const active = activeVariant === v.id;
              return (
                <div key={v.id}
                  className={`w-full rounded-lg border px-2.5 py-2 transition-all ${active ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20" : "border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/50 hover:border-neutral-300 dark:hover:border-neutral-700"} ${!inBuild && buildStep !== null ? "opacity-30" : ""}`}>
                  <div className="flex items-start gap-2">
                    <input type="checkbox" checked={enabled[v.id]} onChange={(e) => setEnabled((s) => ({ ...s, [v.id]: e.target.checked }))}
                      className="accent-emerald-600 mt-0.5" aria-label={`Show variant ${v.label}`} />
                    <button type="button" onClick={() => setActiveVariant(active ? null : v.id)} aria-pressed={active} className="min-w-0 flex-1 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200 truncate">{v.label}</span>
                        <span className="text-[10px] font-mono tabular-nums text-neutral-500 shrink-0">{formatCount(v.count)}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(v.count / TOTAL_CASES) * 100}%`, backgroundColor: v.id === "v3" ? "#f59e0b" : v.id === "v4" || v.id === "v5" ? "#f43f5e" : "#10b981" }} />
                        </div>
                        <span className="text-[10px] font-mono tabular-nums text-neutral-400 w-10 text-right">{formatPct(v.count, TOTAL_CASES)}</span>
                      </div>
                    </button>
                  </div>
                  {active && (
                    <p className="mt-2 text-[10px] text-neutral-500 leading-relaxed pl-5">
                      {v.steps.join(" → ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-neutral-200/70 dark:border-neutral-800/80">
            <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Hide infrequent variants (minimum count)</label>
            <input type="range" min={0} max={2000} step={10} value={minCount} onChange={(e) => setMinCount(Number(e.target.value))} className="w-full accent-emerald-600" />
            <div className="flex justify-between text-[10px] font-mono tabular-nums text-neutral-400 mt-1"><span>0</span><span>{formatCount(minCount)}</span><span>2,000</span></div>
            <p className="text-[10px] text-neutral-500 mt-2 leading-relaxed">Increase the threshold to hide rare variants and quickly reveal the happy path from the “spaghetti model.”</p>
          </div>
        </div>

        {/* Graph */}
        <div className="min-w-0">
          <div className="px-4 py-2.5 border-b border-neutral-200/70 dark:border-neutral-800/80 flex flex-wrap items-center gap-x-4 gap-y-1.5 justify-between">
            <div className="flex items-center gap-3 text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Normal</span>
              {mode === "performance" && <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" />Bottleneck (long wait)</span>}
              {mode === "compliance" && (
                <>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" />Deviation (rule break)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />Cancellation path</span>
                </>
              )}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-neutral-500">
              {dfg.nodes.filter(n=>n.kind==="activity").length} activities · {dfg.edges.length} edges · {formatCount(visibleCases)} cases
            </div>
          </div>
          <div style={{ height: 480 }} className="bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.04)_1px,transparent_0)] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.04)_1px,transparent_0)] [background-size:20px_20px]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              minZoom={0.35}
              maxZoom={1.6}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag
              zoomOnScroll={false}
              zoomOnPinch
              preventScrolling={false}
            >
              <Background color="transparent" />
              <Controls showInteractive={false} className="!bg-white/90 dark:!bg-neutral-900/90 !border-neutral-200 dark:!border-neutral-800 !shadow-none [&>button]:!border-neutral-200 dark:[&>button]:!border-neutral-800 [&>button]:!bg-transparent" />
            </ReactFlow>
          </div>

          <div className="px-4 py-3 border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/40 dark:bg-neutral-900/20">
            <AnimatePresence mode="wait">
              {mode === "discovery" && (
                <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">Discovery (What happens?):</span> The happy path covers {formatPct(PROCESS_VARIANTS[0].count, TOTAL_CASES)} of all cases. Click variants on the left to trace their path through the graph. Hide rare variants to make the spaghetti disappear.
                </motion.div>
              )}
              {mode === "performance" && (
                <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed flex gap-2 items-start">
                  <Info size={13} className="mt-0.5 shrink-0 text-amber-600" />
                  <span><span className="font-semibold text-neutral-800 dark:text-neutral-200">Performance (Where are the bottlenecks?):</span> Nodes and edges are colored by waiting time. <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-medium">Illustrative demo timings</span> — real aggregate waiting times are not fully available in this sample; values are anchored to the sample trace spans (e.g. invoice → payment: several days).</span>
                </motion.div>
              )}
              {mode === "compliance" && (
                <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">Conformance (Where do we deviate?):</span> {formatCount(deviationCount)} cases ({formatPct(deviationCount, TOTAL_CASES)}) pay <em>before</em> the invoice (<span className="font-mono">pay → send invoice</span>) — a clear rule break against the to-be process, but possibly legitimate prepayment. {formatCount(enabled.v3 ? PROCESS_VARIANTS[2].count : 0)} cases end in cancellation — not an error, but a path that still consumes capacity.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProcessGraphExplorer() {
  return (
    <MotionConfig reducedMotion="user">
      <ReactFlowProvider>
        <Inner />
      </ReactFlowProvider>
    </MotionConfig>
  );
}

export default ProcessGraphExplorer;
