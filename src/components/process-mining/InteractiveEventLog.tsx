"use client";

import { Fragment, useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { SAMPLE_EVENTS, type EventRow } from "../../data/process-mining-data";
import { computeTraceDurations, formatDurationMs, totalTraceDurationMs } from "../../lib/dfg";
import { Filter, EyeOff, Clock, ArrowRightLeft } from "lucide-react";

const helper = createColumnHelper<EventRow>();

const CASE_COLORS: Record<string, { bg: string; text: string; soft: string; border: string; dot: string }> = {
  "7421": { bg: "bg-teal-500", text: "text-teal-700 dark:text-teal-300", soft: "bg-teal-50 dark:bg-teal-950/40", border: "border-teal-200 dark:border-teal-800", dot: "#14b8a6" },
  "7422": { bg: "bg-amber-500", text: "text-amber-700 dark:text-amber-300", soft: "bg-amber-50 dark:bg-amber-950/40", border: "border-amber-200 dark:border-amber-800", dot: "#f59e0b" },
  "7423": { bg: "bg-violet-500", text: "text-violet-700 dark:text-violet-300", soft: "bg-violet-50 dark:bg-violet-950/40", border: "border-violet-200 dark:border-violet-800", dot: "#8b5cf6" },
};

function fmtTs(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

function fmtShort(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

const activityLabel: Record<string, string> = {
  "place order": "Place order",
  "send invoice": "Send invoice",
  "pay": "Pay",
  "cancel order": "Cancel order",
  "prepare delivery": "Prepare delivery",
  "make delivery": "Make delivery",
  "confirm payment": "Confirm payment",
};

export function InteractiveEventLog() {
  const [caseFilter, setCaseFilter] = useState<"all" | "7421" | "7422" | "7423">("all");
  const [showCaseId, setShowCaseId] = useState(true);
  const [showAttrs, setShowAttrs] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([{ id: "timestamp", desc: false }]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const columns = useMemo(() => {
    const cols = [
      helper.accessor("caseId", {
        header: "Case ID",
        cell: (info) => {
          const v = info.getValue();
          const c = CASE_COLORS[v];
          return <span className={`inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold ${c.text}`}><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />{v}</span>;
        },
        filterFn: "equals",
      }),
      helper.accessor("activity", {
        header: "Activity",
        cell: (info) => (
          <span className="text-neutral-800 dark:text-neutral-200">
            <span className="font-medium">{info.getValue()}</span>
            <span className="hidden sm:inline text-neutral-400 dark:text-neutral-500"> · {activityLabel[info.getValue()] ?? ""}</span>
          </span>
        ),
      }),
      helper.accessor("timestamp", {
        header: "Timestamp (UTC)",
        cell: (info) => <span className="font-mono text-[12px] tabular-nums text-neutral-700 dark:text-neutral-300 whitespace-nowrap">{fmtTs(info.getValue())}</span>,
        sortingFn: "datetime",
      }),
    ];
    if (showAttrs) {
      cols.push(
        helper.accessor("resource", { header: "Resource (demo)", cell: (info) => <span className="text-[12px] text-neutral-500">{info.getValue()}</span> }) as any,
        helper.accessor("amountEur", { header: "Amount (demo)", cell: (info) => <span className="font-mono text-[12px] tabular-nums text-neutral-500">{info.getValue().toLocaleString("en-US", { style: "currency", currency: "EUR" })}</span> }) as any,
      );
    }
    return cols;
  }, [showAttrs]);

  const data = useMemo(() => SAMPLE_EVENTS, []);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, columnVisibility: { caseId: showCaseId } },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const filteredEvents = useMemo(() => {
    const base = caseFilter === "all" ? SAMPLE_EVENTS : SAMPLE_EVENTS.filter(e => e.caseId === caseFilter);
    return [...base].sort((a,b) => +new Date(a.timestamp) - +new Date(b.timestamp));
  }, [caseFilter]);

  const traces = useMemo(() => {
    const ids: Array<"7421"|"7422"|"7423"> = caseFilter === "all" ? ["7421","7422","7423"] : [caseFilter];
    return ids.map((id) => {
      const events = SAMPLE_EVENTS.filter(e => e.caseId === id).sort((a,b)=>+new Date(a.timestamp)-+new Date(b.timestamp));
      return { caseId: id, events: computeTraceDurations(events), totalMs: totalTraceDurationMs(events) };
    });
  }, [caseFilter]);

  const rows = table.getRowModel().rows;
  const isIsolated = !showCaseId;

  return (
    <MotionConfig reducedMotion="user">
      <div className="process-mining-wide not-prose my-10 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/70 dark:bg-neutral-950/60 overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-neutral-200/70 dark:border-neutral-800/80">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-emerald-700/80 dark:text-emerald-400/80 mb-1">Interactive event log</p>
          <h3 className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-neutral-50 m-0" style={{ fontFamily: "var(--font-serif, Georgia, serif)" }}>Without a case ID, it is just noise</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">The same 15 events — once as a flat list, once grouped into cases. Filter by case and hide the case ID to see the difference.</p>
        </div>

        <div className="px-5 py-3 border-b border-neutral-200/70 dark:border-neutral-800/80 flex flex-wrap gap-2 items-center justify-between bg-neutral-50/60 dark:bg-neutral-900/30">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 mr-1"><Filter size={13} /> Case</span>
            {(["all","7421","7422","7423"] as const).map((id) => {
              const active = caseFilter === id;
              const c = id === "all" ? null : CASE_COLORS[id];
              return (
                <button key={id} onClick={() => { setCaseFilter(id); setColumnFilters(id === "all" ? [] : [{ id: "caseId", value: id }]); }} aria-pressed={active}
                  className={`cursor-pointer px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${active ? "bg-neutral-900 !text-white border-neutral-900 dark:bg-neutral-100 dark:!text-neutral-900 dark:border-neutral-100" : "bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"}`}>
                  {id === "all" ? "All" : <span className={`inline-flex items-center gap-1.5 ${active ? "!text-white dark:!text-neutral-900" : ""}`}><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c!.dot }} />{id}</span>}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer select-none">
              <input type="checkbox" checked={showCaseId} onChange={(e) => setShowCaseId(e.target.checked)} className="accent-emerald-600" />
              Show case ID
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer select-none">
              <input type="checkbox" checked={showAttrs} onChange={(e) => setShowAttrs(e.target.checked)} className="accent-emerald-600" />
              Demo attributes
            </label>
          </div>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-0">
          {/* Table */}
          <div className="min-w-0 border-b xl:border-b-0 xl:border-r border-neutral-200/70 dark:border-neutral-800/80">
            <div className="px-5 py-2.5 flex items-center justify-between">
              <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Event list <span className="text-neutral-400 font-normal">(sample, 15 events)</span></p>
              <p className="text-[11px] font-mono tabular-nums text-neutral-400">{rows.length} rows</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  {table.getHeaderGroups().map(hg => (
                    <tr key={hg.id} className="border-y border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/80 dark:bg-neutral-900/40">
                      {hg.headers.map(header => (
                        <th key={header.id} className="text-left px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
                          {header.isPlaceholder ? null : (
                            <button className={`inline-flex items-center gap-1 ${header.column.getCanSort() ? "hover:text-neutral-800 dark:hover:text-neutral-200" : ""}`} onClick={header.column.getToggleSortingHandler()}>
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? ""}
                            </button>
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {rows.map((row) => {
                      const c = CASE_COLORS[row.original.caseId];
                      const dim = caseFilter !== "all" && row.original.caseId !== caseFilter;
                      return (
                        <motion.tr key={row.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: dim ? 0.35 : 1, backgroundColor: "rgba(0,0,0,0)" }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className={`border-b border-neutral-100 dark:border-neutral-800/60 ${!isIsolated ? c.soft : ""}`}
                        >
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id} className="px-4 py-2.5 align-middle whitespace-nowrap">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </td>
                          ))}
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
            <AnimatePresence>
              {isIsolated && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="px-5 py-3 bg-amber-50/80 dark:bg-amber-950/20 border-t border-amber-200/60 dark:border-amber-900/40">
                  <p className="text-xs text-amber-800 dark:text-amber-300 flex gap-2 items-start">
                    <EyeOff size={14} className="mt-0.5 shrink-0" />
                    <span><span className="font-semibold">Case ID hidden:</span> You can still see <em>what</em> happened and <em>when</em> — but not which events belong together. This list alone is not enough to reliably reconstruct a process.</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Trace view */}
          <div className="min-w-0 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Reconstructed traces (per case)</p>
              <span className="text-[11px] text-neutral-400 inline-flex items-center gap-1"><Clock size={12} /> Duration = time gap in the log</span>
            </div>

            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {traces.map((trace) => {
                  const c = CASE_COLORS[trace.caseId];
                  const dim = caseFilter !== "all" && caseFilter !== trace.caseId;
                  return (
                    <motion.div key={trace.caseId} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: dim ? 0.25 : 1, y: 0 }} exit={{ opacity: 0 }} className={`rounded-xl border ${c.border} ${c.soft} p-3`}>
                      <div className="flex items-center justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.dot }} />
                          <span className={`text-xs font-semibold font-mono ${c.text}`}>Case {trace.caseId}</span>
                          <span className="text-[11px] text-neutral-500">{trace.events.length} events</span>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-neutral-500">Total: {formatDurationMs(trace.totalMs ?? 0)}</span>
                      </div>

                      {isIsolated ? (
                        <div className="h-10 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-[11px] text-neutral-400">
                          Trace collapsed — case assignment is missing
                        </div>
                      ) : (
                        <div className="overflow-x-auto pb-1">
                          <div className="flex items-start gap-0 min-w-max">
                            {trace.events.map((ev, i) => (
                              <Fragment key={ev.id}>
                                {i > 0 && (
                                  <div className="flex flex-col items-center justify-center px-1 pt-3 min-w-[54px]">
                                    <span className="text-[9px] font-mono tabular-nums text-neutral-400 mb-0.5 whitespace-nowrap">{formatDurationMs(ev.waitFromPrevMs ?? 0)}</span>
                                    <div className="w-full h-px bg-neutral-300 dark:bg-neutral-700 relative">
                                      <span className="absolute right-0 -top-[3px] w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[5px] border-l-neutral-400 dark:border-l-neutral-600" />
                                    </div>
                                  </div>
                                )}
                                <motion.div layoutId={`evt-${ev.id}`} className="min-w-[96px] max-w-[120px]">
                                  <div className="rounded-lg border border-neutral-200/80 dark:border-neutral-700/80 bg-white/90 dark:bg-neutral-950/80 px-2 py-1.5 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
                                    <p className="text-[10px] font-medium text-neutral-800 dark:text-neutral-200 leading-tight mb-1">{ev.activity}</p>
                                    <p className="text-[9px] font-mono tabular-nums text-neutral-400">{fmtShort(ev.timestamp)}</p>
                                  </div>
                                </motion.div>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="mt-4 rounded-lg border border-neutral-200/70 dark:border-neutral-800/80 bg-white/60 dark:bg-neutral-950/40 p-3">
              <p className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1.5"><ArrowRightLeft size={12} /> What becomes visible here</p>
              <ul className="text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1 leading-relaxed list-none pl-0 m-0">
                <li><span className="font-medium text-neutral-700 dark:text-neutral-300">Order variant:</span> 7421 does <span className="font-mono">make delivery → confirm payment</span>, while 7423 confirms payment first and delivers afterward.</li>
                <li><span className="font-medium text-neutral-700 dark:text-neutral-300">Bottleneck hint:</span> between <span className="font-mono">send invoice</span> and <span className="font-mono">pay</span>, case 7421 waits about 5 days. In the log, “pay” looks like a small step, but waiting time dominates.</li>
                <li><span className="font-medium text-neutral-700 dark:text-neutral-300">Cancellation:</span> 7422 ends at <span className="font-mono">cancel order</span> — a valid trace, not a data error.</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="px-5 py-2.5 border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/40 dark:bg-neutral-900/20">
          <p className="text-[10px] text-neutral-500 leading-relaxed">Data basis: 15 sample events (inspired by van der Aalst / Peters &amp; Nauroth). The “Resource” and “Amount” attributes are fictional demo extensions showing optional context fields.</p>
        </div>
      </div>
    </MotionConfig>
  );
}

export default InteractiveEventLog;
