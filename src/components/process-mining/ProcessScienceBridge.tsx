"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  ShoppingCart, Plane, MessageCircle, Workflow, Users, Database, Shield,
  Brain, BarChart3, Network, Eye, Cpu, FlaskConical, Settings2, GitBranch,
  TrendingUp, Timer, BadgeCheck, type LucideIcon
} from "lucide-react";
import { PROCESS_VARIANTS, TOTAL_CASES } from "../../data/process-mining-data";
import { formatPct } from "../../lib/dfg";

type Domain = "process" | "data" | "bridge";

type Petal = {
  id: string;
  label: string;
  domain: Domain;
  icon: LucideIcon;
  color: string;
  short: string;
  role: string;
  example: string;
};

const DATA_PETALS: Petal[] = [
  { id: "statistics", label: "statistics", domain: "data", icon: BarChart3, color: "#0ea5a5", short: "Measures variation, uncertainty, and relationships in data.", role: "Provides significance tests, distributions, and estimates for process metrics.", example: "Did cycle time really drop after the release, or is it random noise?" },
  { id: "ml", label: "machine learning", domain: "data", icon: Brain, color: "#14b8a6", short: "Learns patterns from historical data.", role: "Predicts next steps, durations, or dropout risk in running cases.", example: "Which orders are likely to be cancelled?" },
  { id: "dm", label: "data mining", domain: "data", icon: Database, color: "#06b6d4", short: "Discovers structure in large datasets.", role: "Finds recurring variants and outliers in event logs.", example: "Which three variants cover 90% of all cases?" },
  { id: "pred", label: "predictive analytics", domain: "data", icon: TrendingUp, color: "#0891b2", short: "Uses data to forecast future outcomes.", role: "Estimates remaining time and SLA violations early.", example: "Which delivery will likely miss tomorrow's deadline?" },
  { id: "db", label: "databases", domain: "data", icon: Database, color: "#0284c7", short: "Stores and serves structured data reliably.", role: "Provides the event logs extracted from ERP/CRM/ticketing systems.", example: "Extract an event log from SAP order and invoice tables." },
  { id: "dist", label: "distributed systems", domain: "data", icon: Network, color: "#2563eb", short: "Coordinates computation across many machines.", role: "Makes analysis of millions of events from multiple systems feasible.", example: "Combine logs from webshop, ERP, and logistics systems." },
  { id: "viz", label: "visualization", domain: "data", icon: Eye, color: "#4f46e5", short: "Makes complex data legible for humans.", role: "Turns variants and bottlenecks into process maps people can reason about.", example: "A graph shows at a glance where 80% of cases get stuck." },
  { id: "behavior", label: "behavioral / social science", domain: "data", icon: Users, color: "#7c3aed", short: "Explains human behavior and decisions.", role: "Helps explain why people deviate from the designed process.", example: "Staff skip a step because the system makes the official path slow." },
  { id: "biz", label: "business models & marketing", domain: "data", icon: ShoppingCart, color: "#a855f7", short: "Connects data to value and customers.", role: "Evaluates process changes by cost, revenue, and customer impact.", example: "Faster delivery reduces cancellations in the purchase process." },
  { id: "privacy", label: "privacy, security, law & ethics", domain: "data", icon: Shield, color: "#64748b", short: "Protects people, data, and rights.", role: "Sets boundaries: anonymization, purpose limitation, GDPR/works council.", example: "Analyze cases, not hidden employee rankings." },
  { id: "algo", label: "algorithms", domain: "data", icon: Cpu, color: "#0f766e", short: "Defines precise, efficient computation steps.", role: "Makes discovery/conformance computable on large logs.", example: "Build a directly-follows graph in seconds, not hours." },
];

const PROCESS_PETALS: Petal[] = [
  { id: "ops", label: "operations mgmt. & research", domain: "process", icon: Settings2, color: "#d97706", short: "Optimizes operations, capacity, and resources.", role: "Provides the question: where do we lose time, money, or quality?", example: "How many orders can we handle per day without overtime?" },
  { id: "bpm", label: "business process management", domain: "process", icon: Workflow, color: "#ea580c", short: "Models, runs, and improves business processes.", role: "Provides the lifecycle into which mining insights feed.", example: "Turn an as-is finding into a new approval rule." },
  { id: "bpi", label: "business process improvement", domain: "process", icon: TrendingUp, color: "#f59e0b", short: "Systematically searches for better ways of working.", role: "Translates mining findings into concrete improvements.", example: "Create the invoice automatically when payment arrives." },
  { id: "workflow", label: "process automation & workflow mgmt.", domain: "process", icon: GitBranch, color: "#ca8a04", short: "Automates and orchestrates work steps.", role: "Implements discovered target processes in systems.", example: "Auto-approve low-risk cases." },
  { id: "formal", label: "formal methods & concurrency theory", domain: "process", icon: FlaskConical, color: "#b45309", short: "Describes systems with precise models.", role: "Enables correct models (e.g. Petri nets) and conformance checks.", example: "May 'deliver' happen in parallel with 'confirm payment'?" },
  { id: "stoch", label: "stochastics", domain: "process", icon: Timer, color: "#eab308", short: "Models randomness and waiting times.", role: "Explains variable cycle times and variant probabilities.", example: "How likely is cancellation after 14 days without payment?" },
  { id: "opt", label: "optimization", domain: "process", icon: BadgeCheck, color: "#a16207", short: "Finds the best decision under constraints.", role: "Turns findings into concrete target decisions.", example: "Which check rule saves cost without compliance risk?" },
];

const PM_PETAL: Petal = {
  id: "process-mining", label: "process mining", domain: "bridge", icon: Workflow, color: "#10b981",
  short: "Connects real event data with process thinking.",
  role: "Reconstructs how work actually happens from event logs — and where it deviates from the plan.",
  example: "From 14,262 orders we see: 1,760 end in cancellation, 82 pay before the invoice."
};
const cancellationShare = formatPct(PROCESS_VARIANTS[2].count, TOTAL_CASES);

const ALL_DATA = [...DATA_PETALS, PM_PETAL];
const BRIDGE_DATA = DATA_PETALS; // 11, no PM petal (it becomes the bridge)
const BRIDGE_PROCESS = PROCESS_PETALS;

function polar(cx: number, cy: number, r: number, a: number) {
  return {
    x: Number((cx + r * Math.cos(a)).toFixed(3)),
    y: Number((cy + r * Math.sin(a)).toFixed(3)),
  };
}

function petalPath(cx: number, cy: number, innerR: number, outerR: number, startA: number, endA: number) {
  const midA = (startA + endA) / 2;
  const spread = (endA - startA) * 0.38;
  const tip = polar(cx, cy, outerR, midA);
  const leftOuter = polar(cx, cy, outerR * 0.72, midA - spread);
  const rightOuter = polar(cx, cy, outerR * 0.72, midA + spread);
  const leftInner = polar(cx, cy, innerR, startA + (endA - startA) * 0.12);
  const rightInner = polar(cx, cy, innerR, endA - (endA - startA) * 0.12);
  return [
    `M ${leftInner.x} ${leftInner.y}`,
    `Q ${polar(cx, cy, innerR + (outerR - innerR) * 0.25, midA - spread * 1.15).x} ${polar(cx, cy, innerR + (outerR - innerR) * 0.25, midA - spread * 1.15).y} ${leftOuter.x} ${leftOuter.y}`,
    `Q ${polar(cx, cy, outerR * 1.02, midA - spread * 0.45).x} ${polar(cx, cy, outerR * 1.02, midA - spread * 0.45).y} ${tip.x} ${tip.y}`,
    `Q ${polar(cx, cy, outerR * 1.02, midA + spread * 0.45).x} ${polar(cx, cy, outerR * 1.02, midA + spread * 0.45).y} ${rightOuter.x} ${rightOuter.y}`,
    `Q ${polar(cx, cy, innerR + (outerR - innerR) * 0.25, midA + spread * 1.15).x} ${polar(cx, cy, innerR + (outerR - innerR) * 0.25, midA + spread * 1.15).y} ${rightInner.x} ${rightInner.y}`,
    `A ${innerR} ${innerR} 0 0 0 ${leftInner.x} ${leftInner.y}`,
    "Z",
  ].join(" ");
}

function Flower({
  cx, cy, petals, innerR, outerR, activeId, onActive, label, centerLabel, centerColor, reduced,
}: {
  cx: number; cy: number; petals: Petal[]; innerR: number; outerR: number;
  activeId: string | null; onActive: (id: string | null) => void;
  label: string; centerLabel: string; centerColor: string; reduced: boolean;
}) {
  const n = petals.length;
  const step = (Math.PI * 2) / n;
  const offset = -Math.PI / 2;
  return (
    <g aria-label={label} role="group">
      {petals.map((p, i) => {
        const startA = offset + i * step;
        const endA = startA + step;
        const midA = (startA + endA) / 2;
        const isActive = activeId === p.id;
        const dimmed = activeId !== null && !isActive;
        const labelPos = polar(cx, cy, innerR + (outerR - innerR) * 0.58, midA);
        const iconPos = polar(cx, cy, innerR + (outerR - innerR) * 0.38, midA);
        const d = petalPath(cx, cy, innerR + 2, outerR, startA + 0.04, endA - 0.04);
        return (
          <motion.g
            key={p.id}
            initial={false}
            animate={{ opacity: dimmed ? 0.28 : 1, scale: isActive ? 1.03 : 1 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
            style={{ transformOrigin: `${cx}px ${cy}px`, cursor: "pointer" }}
            onMouseEnter={() => onActive(p.id)}
            onMouseLeave={(e) => { if (!e.currentTarget.matches(":focus")) onActive(null); }}
            onFocus={() => onActive(p.id)}
            onBlur={() => onActive(null)}
            onClick={() => onActive(p.id)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onActive(p.id); } }}
            tabIndex={0}
            role="button"
            aria-pressed={isActive}
            aria-label={p.label}
          >
            <path d={d} fill={p.color} fillOpacity={isActive ? 0.28 : 0.16} stroke={p.color} strokeOpacity={isActive ? 0.9 : 0.45} strokeWidth={isActive ? 1.6 : 1} />
            <foreignObject x={iconPos.x - 9} y={iconPos.y - 9} width={18} height={18} style={{ pointerEvents: "none" }}>
              <div style={{ color: p.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <p.icon size={16} strokeWidth={1.8} />
              </div>
            </foreignObject>
            <text
              x={labelPos.x}
              y={labelPos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={n > 10 ? 8 : 9}
              fill="currentColor"
              opacity={0.82}
              style={{ pointerEvents: "none", userSelect: "none", fontFamily: "var(--font-sans, ui-sans-serif, system-ui)" }}
            >
              {p.label.length > 22 ? p.label.slice(0, 20) + "…" : p.label}
            </text>
          </motion.g>
        );
      })}
      <circle cx={cx} cy={cy} r={innerR - 2} fill={centerColor} fillOpacity={0.08} stroke={centerColor} strokeOpacity={0.35} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight={600} fill="currentColor" opacity={0.85} style={{ pointerEvents: "none", fontFamily: "var(--font-sans, ui-sans-serif, system-ui)" }}>{centerLabel}</text>
    </g>
  );
}
export function ProcessScienceBridge() {
  const [mode, setMode] = useState<"loop" | "bridge">("loop");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  const activePetal = useMemo(() => {
    const all = [...ALL_DATA, ...BRIDGE_PROCESS];
    return all.find((p) => p.id === activeId) ?? (mode === "loop" ? PM_PETAL : null);
  }, [activeId, mode]);

  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 220, damping: 28 };

  return (
    <MotionConfig reducedMotion="user">
      <div className="process-mining-wide not-prose my-10 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/70 dark:bg-neutral-950/60 backdrop-blur-sm overflow-hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between px-5 pt-5 pb-3 border-b border-neutral-200/70 dark:border-neutral-800/80">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-emerald-700/80 dark:text-emerald-400/80 mb-1">Interactive map</p>
            <h3 className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-neutral-50 m-0" style={{ fontFamily: "var(--font-serif, Georgia, serif)" }}>Process mining as the bridge</h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">Two perspectives, one blind spot: data science sees numbers without flow. Process science thinks in flows, but often without evidence. Process mining connects both.</p>
          </div>
          <div className="inline-flex rounded-lg border border-neutral-200 dark:border-neutral-800 p-0.5 bg-neutral-100/70 dark:bg-neutral-900/70 shrink-0 self-start">
            {(["loop", "bridge"] as const).map((m) => (
              <button key={m} onClick={() => { setMode(m); setActiveId(null); }}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${mode === m ? "text-neutral-900 dark:text-neutral-50" : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"}`}
                aria-pressed={mode === m}>
                {mode === m && <motion.span layoutId="bridge-mode-pill" className="absolute inset-0 rounded-md bg-white dark:bg-neutral-800 shadow-sm border border-neutral-200/70 dark:border-neutral-700/70" transition={spring} />}
                <span className="relative z-10">{m === "loop" ? "Data science loop" : "The bridge"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-0">
          <div className="p-3 sm:p-5 min-w-0">
            <svg viewBox={mode === "loop" ? "0 0 700 420" : "0 0 800 420"} className="w-full h-auto" role="img" aria-label={mode === "loop" ? "Data science loop with process mining in the discipline flower" : "Process mining as a bridge between process science and data science"}>
              <defs>
                <marker id="pm-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,4 L0,8 z" fill="currentColor" opacity="0.45" /></marker>
                <linearGradient id="bridge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#d97706" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
                  <stop offset="100%" stopColor="#0ea5a5" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <AnimatePresence mode="wait">
                {mode === "loop" ? (
                  <motion.g key="loop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.25 }}>
                    <g transform="translate(30,120)">
                      <rect x="0" y="0" width="120" height="180" rx="16" className="fill-neutral-100 dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700" />
                      <text x="60" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="currentColor" opacity="0.8">Reality</text>
                      {[{I:ShoppingCart,l:"Purchase"},{I:Plane,l:"Travel"},{I:MessageCircle,l:"Comms"},{I:Workflow,l:"Processes"},{I:Users,l:"Users"}].map((it, idx) => (
                        <g key={it.l} transform={`translate(16,${48 + idx * 26})`}>
                          <it.I size={14} strokeWidth={1.6} className="text-neutral-500" />
                          <text x="22" y="11" fontSize="10" fill="currentColor" opacity="0.8">{it.l}</text>
                        </g>
                      ))}
                    </g>
                    <g>
                      {[0,1,2,3,4].map((i) => (
                        <motion.g key={i} initial={{ x: 155, opacity: 0 }} animate={{ x: [155, 340], opacity: [0, 0.85, 0.85, 0] }} transition={reduced ? { duration: 0 } : { duration: 3.2, repeat: Infinity, delay: i * 0.6, ease: "linear" }}>
                          <rect x="0" y={195 + (i % 2) * 10} width="42" height="18" rx="9" fill="#10b981" fillOpacity="0.12" stroke="#10b981" strokeOpacity="0.35" />
                          <text x="21" y={207 + (i % 2) * 10} textAnchor="middle" fontSize="9.5" fill="#059669">data</text>
                        </motion.g>
                      ))}
                      <text x="245" y="188" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.55" fontStyle="italic">data, data, data …</text>
                    </g>
                    <Flower cx={540} cy={210} petals={ALL_DATA} innerR={46} outerR={150} activeId={activeId} onActive={setActiveId} label="Data science disciplines" centerLabel="data science" centerColor="#0ea5a5" reduced={!!reduced} />
                    <path d="M 520 365 C 420 405, 260 405, 150 330" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" markerEnd="url(#pm-arrow)" strokeDasharray="5 4" />
                    {[{ t: "models", x: 250, y: 392 },{ t: "insights", x: 325, y: 402 },{ t: "predictions", x: 405, y: 398 },{ t: "decisions", x: 478, y: 384 }].map((o) => (
                      <g key={o.t}>
                        <rect x={o.x - 28} y={o.y - 10} width={56} height={18} rx={9} className="fill-neutral-100 dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700" />
                        <text x={o.x} y={o.y + 2} textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.8">{o.t}</text>
                      </g>
                    ))}
                    <text x="330" y="365" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.55">Feedback into reality</text>
                  </motion.g>
                ) : (
                  <motion.g key="bridge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.25 }}>
                    <Flower cx={195} cy={210} petals={BRIDGE_PROCESS} innerR={40} outerR={130} activeId={activeId} onActive={setActiveId} label="Process science" centerLabel="process science" centerColor="#d97706" reduced={!!reduced} />
                    <Flower cx={605} cy={210} petals={BRIDGE_DATA} innerR={40} outerR={130} activeId={activeId} onActive={setActiveId} label="Data science" centerLabel="data science" centerColor="#0ea5a5" reduced={!!reduced} />
                    <motion.g initial={reduced ? false : { scaleX: 0.6, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={spring} style={{ transformOrigin: "400px 210px" }}>
                      <path d="M 305 225 C 340 265, 460 265, 495 225" fill="none" stroke="url(#bridge-grad)" strokeWidth="3" opacity="0.35" />
                      <rect x="320" y="188" width="160" height="44" rx="12" fill="url(#bridge-grad)" fillOpacity="0.12" stroke="url(#bridge-grad)" strokeWidth="1.5" />
                      <text x="400" y="207" textAnchor="middle" fontSize="13" fontWeight="700" fill="#059669">process mining</text>
                      <text x="400" y="222" textAnchor="middle" fontSize="7.5" fill="currentColor" opacity="0.6">the bridge</text>
                      <line x1="340" y1="232" x2="340" y2="265" stroke="#d97706" strokeWidth="1.5" opacity="0.5" />
                      <line x1="460" y1="232" x2="460" y2="265" stroke="#0ea5a5" strokeWidth="1.5" opacity="0.5" />
                      {!reduced && <motion.circle r="4" fill="#10b981" animate={{ cx: [325, 400, 475, 400, 325], cy: [210, 198, 210, 198, 210], opacity: [0, 1, 1, 1, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />}
                    </motion.g>
                    <text x="195" y="385" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.5">Models how work <tspan fontStyle="italic">should</tspan> flow</text>
                    <text x="605" y="385" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.5">Learns patterns from what <tspan fontStyle="italic">actually happened</tspan></text>
                    <text x="400" y="395" textAnchor="middle" fontSize="9" fill="#059669" opacity="0.85" fontWeight="500">Shows how work actually flows</text>
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-2 px-1">Tip: hover over a petal, or tab to one and press Enter or Space to explore its contribution to process mining.</p>
          </div>

          <div className="border-t lg:border-t-0 lg:border-l border-neutral-200/70 dark:border-neutral-800/80 p-5 bg-neutral-50/50 dark:bg-neutral-900/20 min-h-[180px]">
            <AnimatePresence mode="wait">
              {activePetal ? (
                <motion.div key={activePetal.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg" style={{ backgroundColor: `${activePetal.color}1f`, color: activePetal.color }}>
                      <activePetal.icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 m-0 leading-tight">{activePetal.label}</p>
                      <p className="text-[10px] uppercase tracking-wider m-0" style={{ color: activePetal.color }}>{activePetal.domain === "bridge" ? "Bridge" : activePetal.domain === "process" ? "Process science" : "Data science"}</p>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-3 leading-relaxed">{activePetal.short}</p>
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 mb-0.5">Contribution to process mining</p>
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">{activePetal.role}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 mb-0.5">Example</p>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{activePetal.example}</p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col justify-center">
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-2">Why the bridge matters</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-3">
                    A pure data-science view finds patterns in columns — but not that a case was paid <em>before</em> the invoice. A pure process-science view draws the to-be process — but not that {cancellationShare} of cases end in cancellation.
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">Process mining</span> builds the bridge: it takes real event data and reconstructs the actual process from it.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default ProcessScienceBridge;
