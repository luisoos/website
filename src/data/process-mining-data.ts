export type EventRow = {
  id: string;
  caseId: "7421" | "7422" | "7423";
  activity:
    | "place order"
    | "send invoice"
    | "pay"
    | "cancel order"
    | "prepare delivery"
    | "make delivery"
    | "confirm payment";
  timestamp: string;
  resource: string;
  amountEur: number;
};

export const SAMPLE_EVENTS: EventRow[] = [
  { id: "e1",  caseId: "7421", activity: "place order",      timestamp: "2024-05-06T09:15:00.000Z", resource: "Web shop",    amountEur: 186.4 },
  { id: "e2",  caseId: "7422", activity: "place order",      timestamp: "2024-05-06T11:40:00.000Z", resource: "Web shop",    amountEur: 92.75 },
  { id: "e3",  caseId: "7423", activity: "place order",      timestamp: "2024-05-07T08:00:00.000Z", resource: "Web shop",    amountEur: 314.2 },
  { id: "e4",  caseId: "7423", activity: "send invoice",     timestamp: "2024-05-10T08:15:00.000Z", resource: "Accounting",  amountEur: 314.2 },
  { id: "e5",  caseId: "7422", activity: "send invoice",     timestamp: "2024-05-09T09:05:00.000Z", resource: "Accounting",  amountEur: 92.75 },
  { id: "e6",  caseId: "7421", activity: "send invoice",     timestamp: "2024-05-08T10:20:00.000Z", resource: "Accounting",  amountEur: 186.4 },
  { id: "e7",  caseId: "7421", activity: "pay",              timestamp: "2024-05-13T12:45:00.000Z", resource: "Customer",    amountEur: 186.4 },
  { id: "e8",  caseId: "7423", activity: "pay",              timestamp: "2024-05-15T16:30:00.000Z", resource: "Customer",    amountEur: 314.2 },
  { id: "e9",  caseId: "7422", activity: "cancel order",     timestamp: "2024-05-20T15:30:00.000Z", resource: "Support",     amountEur: 92.75 },
  { id: "e10", caseId: "7421", activity: "prepare delivery", timestamp: "2024-05-15T08:20:00.000Z", resource: "Warehouse",   amountEur: 186.4 },
  { id: "e11", caseId: "7421", activity: "make delivery",    timestamp: "2024-05-15T11:05:00.000Z", resource: "Logistics",   amountEur: 186.4 },
  { id: "e12", caseId: "7421", activity: "confirm payment",  timestamp: "2024-05-15T13:20:00.000Z", resource: "Accounting",  amountEur: 186.4 },
  { id: "e13", caseId: "7423", activity: "prepare delivery", timestamp: "2024-05-16T11:45:00.000Z", resource: "Warehouse",   amountEur: 314.2 },
  { id: "e14", caseId: "7423", activity: "confirm payment",  timestamp: "2024-05-16T14:15:00.000Z", resource: "Accounting",  amountEur: 314.2 },
  { id: "e15", caseId: "7423", activity: "make delivery",    timestamp: "2024-05-17T09:40:00.000Z", resource: "Logistics",   amountEur: 314.2 },
];

export type Variant = {
  id: string;
  count: number;
  steps: string[];
  label: string;
};

export const PROCESS_VARIANTS: Variant[] = [
  { id: "v1", count: 9240, steps: ["place order", "send invoice", "pay", "prepare delivery", "make delivery", "confirm payment"], label: "Happy path" },
  { id: "v2", count: 3180, steps: ["place order", "send invoice", "pay", "prepare delivery", "confirm payment", "make delivery"], label: "Payment confirmed before delivery" },
  { id: "v3", count: 1760, steps: ["place order", "send invoice", "cancel order"], label: "Cancelled" },
  { id: "v4", count: 64,   steps: ["place order", "pay", "send invoice", "prepare delivery", "make delivery", "confirm payment"], label: "Prepayment before invoice" },
  { id: "v5", count: 18,   steps: ["place order", "pay", "send invoice", "prepare delivery", "confirm payment", "make delivery"], label: "Prepayment + early confirmation" },
];

export const TOTAL_CASES = PROCESS_VARIANTS.reduce((s, v) => s + v.count, 0);

export type StepDuration = { from: string; to: string; medianHours: number; p90Hours: number; note: string };

// Illustrative demo durations anchored to the sample trace spans; clearly marked as demo in UI.
export const DEMO_DURATIONS: StepDuration[] = [
  { from: "place order", to: "send invoice", medianHours: 60, p90Hours: 144, note: "Invoice batch run" },
  { from: "send invoice", to: "pay", medianHours: 120, p90Hours: 264, note: "Payment term / waiting time" },
  { from: "send invoice", to: "cancel order", medianHours: 270, p90Hours: 360, note: "Payment never arrives" },
  { from: "pay", to: "prepare delivery", medianHours: 31, p90Hours: 72, note: "Release & picking" },
  { from: "prepare delivery", to: "make delivery", medianHours: 12, p90Hours: 30, note: "Shipping" },
  { from: "make delivery", to: "confirm payment", medianHours: 2, p90Hours: 8, note: "Payment posting" },
  { from: "prepare delivery", to: "confirm payment", medianHours: 3, p90Hours: 8, note: "Posted before shipping completes" },
  { from: "confirm payment", to: "make delivery", medianHours: 19, p90Hours: 48, note: "Shipment after posting" },
  // deviation edges
  { from: "place order", to: "pay", medianHours: 0.5, p90Hours: 2, note: "Immediate prepayment" },
  { from: "pay", to: "send invoice", medianHours: 4, p90Hours: 12, note: "Invoice issued after the fact" },
];
