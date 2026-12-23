export type VariantInput = { id: string; count: number; steps: string[] };

export type DfgNode = {
  id: string;
  label: string;
  count: number;
  kind: "start" | "end" | "activity";
};

export type DfgEdge = {
  id: string;
  source: string;
  target: string;
  count: number;
};

export type Dfg = {
  nodes: DfgNode[];
  edges: DfgEdge[];
  totalCases: number;
};

const START = "__start__";
const END = "__end__";

export function buildDfg(variants: VariantInput[]): Dfg {
  const nodeCounts = new Map<string, number>();
  const edgeCounts = new Map<string, number>();
  let totalCases = 0;

  for (const v of variants) {
    if (v.count <= 0 || v.steps.length === 0) {
      totalCases += Math.max(0, v.count);
      continue;
    }
    totalCases += v.count;
    const seq = [START, ...v.steps, END];
    for (let i = 0; i < seq.length; i++) {
      const id = seq[i];
      nodeCounts.set(id, (nodeCounts.get(id) ?? 0) + v.count);
      if (i < seq.length - 1) {
        const key = `${seq[i]}-->${seq[i + 1]}`;
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + v.count);
      }
    }
  }

  const nodes: DfgNode[] = [...nodeCounts.entries()].map(([id, count]) => ({
    id,
    label: id === START ? "Start" : id === END ? "End" : id,
    count,
    kind: id === START ? "start" : id === END ? "end" : "activity",
  }));

  // stable ordering: start, activities by first-seen-in-path order approximation via count desc not reliable; keep deterministic by name but put start/end ends
  const activityOrder = [
    "place order",
    "send invoice",
    "pay",
    "cancel order",
    "prepare delivery",
    "make delivery",
    "confirm payment",
  ];
  nodes.sort((a, b) => {
    const rank = (n: DfgNode) =>
      n.kind === "start" ? -2 : n.kind === "end" ? 999 : activityOrder.indexOf(n.id);
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return a.id.localeCompare(b.id);
  });

  const edges: DfgEdge[] = [...edgeCounts.entries()]
    .map(([key, count]) => {
      const [source, target] = key.split("-->");
      return { id: key, source, target, count };
    })
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));

  return { nodes, edges, totalCases };
}

export function edgeKey(source: string, target: string) {
  return `${source}-->${target}`;
}

export function getPathEdges(steps: string[]): string[] {
  const seq = [START, ...steps, END];
  const out: string[] = [];
  for (let i = 0; i < seq.length - 1; i++) out.push(edgeKey(seq[i], seq[i + 1]));
  return out;
}

export function getPathNodes(steps: string[]): string[] {
  return [START, ...steps, END];
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatPct(part: number, total: number): string {
  if (total <= 0) return "0%";
  const v = (part / total) * 100;
  const digits = v >= 10 ? 1 : v >= 1 ? 1 : 2;
  return `${v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
}

export function formatDurationMs(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "–";
  const totalMinutes = Math.round(ms / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} d`);
  if (hours > 0 || days > 0) parts.push(`${hours} h`);
  parts.push(`${minutes} min`);
  return parts.join(" ");
}

export type TraceStep = { activity: string; timestamp: string; caseId: string; id: string };

export function computeTraceDurations<T extends { timestamp: string }>(events: T[]) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  return sorted.map((e, i) => {
    const t = new Date(e.timestamp).getTime();
    const prev = i > 0 ? new Date(sorted[i - 1].timestamp).getTime() : null;
    const next = i < sorted.length - 1 ? new Date(sorted[i + 1].timestamp).getTime() : null;
    return {
      ...e,
      startMs: t,
      waitFromPrevMs: prev === null ? null : t - prev,
      waitToNextMs: next === null ? null : next - t,
    };
  });
}

export function totalTraceDurationMs<T extends { timestamp: string }>(events: T[]): number | null {
  if (events.length < 2) return null;
  const times = events.map((e) => new Date(e.timestamp).getTime());
  return Math.max(...times) - Math.min(...times);
}

export { START, END };
