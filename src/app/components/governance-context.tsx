import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from "react";
import type {
  AIEvent,
  Policy,
  ShadowAIDetection,
  ShadowAIStatus,
  ControlAuditEntry,
  GovernanceSettings,
  DashboardMetrics,
  ReviewStatus,
  EnforcementMode
} from "./types";
import {
  mockEvents,
  mockPolicies,
  mockShadowAI,
  mockControlAuditLogs,
  mockMetrics,
  mockUsageTrends,
  defaultGovernanceSettings
} from "./mock-data";
import { anchorToNow, trendLabels } from "./dashboard/sampleTime";

export type LoadStatus = "loading" | "ready" | "error";

export interface DayVolume {
  date: string;
  allowed: number;
  flagged: number;
  blocked: number;
}

/** Simulated network latency, so loading states are seen as they would be against a real API */
const LOAD_MS = 400;
/** A new sample request arrives this often while live mode is on */
const LIVE_INTERVAL_MS = 8000;
/** Live events kept on top of the sample set, so a long session doesn't grow without end */
const MAX_LIVE_EVENTS = 40;

const SAMPLE_EVENTS = anchorToNow(mockEvents);

/** `?demo=error` makes the first load fail, to show the error state and retry */
const failFirstLoad = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("demo") === "error";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A fresh request modelled on one of the samples, stamped now and chained onto the log */
function liveEventFrom(template: AIEvent, count: number, previous: AIEvent | undefined): AIEvent {
  const timestamp = new Date().toISOString();
  const event_id = `evt_live_${String(count).padStart(3, "0")}`;
  const sequence_number = (previous?.sequence_number ?? 1000) + 1;
  const previous_hash = previous?.integrity_hash ?? "0000000000000000";
  return {
    ...template,
    event_id,
    timestamp,
    sequence_number,
    previous_hash,
    integrity_hash: computeIntegrityHash(JSON.stringify({ event_id, timestamp, sequence_number, previous_hash })),
    review_status: template.decision === "Flagged" ? "Pending" : undefined,
    reviewer: undefined,
    reviewed_at: undefined,
    reviewer_notes: undefined
  };
}

interface GovernanceContextValue {
  events: AIEvent[];
  policies: Policy[];
  shadowAI: ShadowAIDetection[];
  controlAuditLogs: ControlAuditEntry[];
  settings: GovernanceSettings;
  metrics: DashboardMetrics;
  togglePolicy: (policyId: string, rationale?: string) => void;
  updatePolicyMode: (policyId: string, mode: EnforcementMode, rationale?: string) => void;
  updateShadowAIStatus: (detectionId: string, status: ShadowAIStatus, rationale?: string) => void;
  reviewFlaggedEvent: (eventId: string, reviewStatus: ReviewStatus, notes: string) => void;
  updateSettings: (nextSettings: GovernanceSettings) => { ok: boolean; warning?: string };
  status: LoadStatus;
  retry: () => void;
  /** Requests per day for the last seven days, today last */
  usageTrends: DayVolume[];
  live: boolean;
  setLive: (live: boolean) => void;
  /** Events that arrived in this session, for a brief highlight */
  freshEventIds: ReadonlySet<string>;
  /** Adds a hash-chained entry to the control audit log; used by the security views */
  recordControlChange: (entry: Omit<ControlAuditEntry, "audit_id" | "timestamp" | "actor" | "previous_hash" | "integrity_hash">) => void;
}

const GovernanceContext = createContext<GovernanceContextValue | null>(null);

const DEFAULT_ACTOR = "Compliance Officer (admin@company.com)";

/** Deterministic lightweight integrity hash for client-side tamper-evidence demo */
export function computeIntegrityHash(payload: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function GovernanceProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<AIEvent[]>(SAMPLE_EVENTS);
  const [policies, setPolicies] = useState<Policy[]>(() => anchorToNow(mockPolicies));
  const [shadowAI, setShadowAI] = useState<ShadowAIDetection[]>(() => anchorToNow(mockShadowAI));
  const [controlAuditLogs, setControlAuditLogs] = useState<ControlAuditEntry[]>(() => anchorToNow(mockControlAuditLogs));
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const [live, setLive] = useState(() => !prefersReducedMotion());
  const [liveCount, setLiveCount] = useState(0);
  const [liveTally, setLiveTally] = useState({ Allowed: 0, Flagged: 0, Blocked: 0 });
  const [freshEventIds, setFreshEventIds] = useState<ReadonlySet<string>>(() => new Set());
  const shouldFail = useRef(failFirstLoad());

  // Stand-in for the API call: a short wait, then the data or an error
  useEffect(() => {
    setStatus("loading");
    const timer = window.setTimeout(() => {
      if (shouldFail.current) {
        shouldFail.current = false;
        setStatus("error");
        return;
      }
      setStatus("ready");
    }, LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  const retry = useCallback(() => setAttempt(value => value + 1), []);

  // Live mode: one new sample request every few seconds while the data is on screen
  useEffect(() => {
    if (!live || status !== "ready") return;
    const timer = window.setInterval(() => setLiveCount(count => count + 1), LIVE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [live, status]);

  useEffect(() => {
    if (liveCount === 0) return;
    const template = SAMPLE_EVENTS[(liveCount - 1) % SAMPLE_EVENTS.length];
    setEvents(prev => {
      const next = liveEventFrom(template, liveCount, prev[0]);
      const liveSoFar = prev.filter(e => e.event_id.startsWith("evt_live_"));
      const trimmed = liveSoFar.length >= MAX_LIVE_EVENTS ? prev.filter(e => e.event_id !== liveSoFar[liveSoFar.length - 1].event_id) : prev;
      return [next, ...trimmed];
    });
    setFreshEventIds(new Set([`evt_live_${String(liveCount).padStart(3, "0")}`]));
    setLiveTally(tally => ({ ...tally, [template.decision]: tally[template.decision] + 1 }));
  }, [liveCount]);
  const [settings, setSettings] = useState<GovernanceSettings>(defaultGovernanceSettings);

  const appendControlAudit = useCallback(
    (entry: Omit<ControlAuditEntry, "audit_id" | "timestamp" | "actor" | "previous_hash" | "integrity_hash">) => {
      setControlAuditLogs(prev => {
        const previousHash = prev[0]?.integrity_hash ?? "0000000000000000";
        const timestamp = new Date().toISOString();
        const audit_id = `ctl_${Date.now().toString(36)}`;
        const integrity_hash = computeIntegrityHash(
          JSON.stringify({ ...entry, audit_id, timestamp, actor: DEFAULT_ACTOR, previous_hash: previousHash })
        );
        const fullEntry: ControlAuditEntry = {
          ...entry,
          audit_id,
          timestamp,
          actor: DEFAULT_ACTOR,
          previous_hash: previousHash,
          integrity_hash
        };
        return [fullEntry, ...prev];
      });
    },
    []
  );

  const togglePolicy = useCallback(
    (policyId: string, rationale?: string) => {
      setPolicies(prev =>
        prev.map(p => {
          if (p.policy_id !== policyId) return p;
          const nextStatus = p.status === "Active" ? "Disabled" : "Active";
          appendControlAudit({
            category: "Policy Change",
            target_id: p.policy_id,
            target_name: p.name,
            action: `${nextStatus === "Active" ? "Enabled" : "Disabled"} policy ${p.policy_id}`,
            previous_state: p.status,
            new_state: nextStatus,
            rationale: rationale ?? `Policy ${p.policy_id} (${p.version ?? "v1.0"}) status changed via Policy Enforcement console.`
          });
          return { ...p, status: nextStatus };
        })
      );
    },
    [appendControlAudit]
  );

  const updatePolicyMode = useCallback(
    (policyId: string, mode: EnforcementMode, rationale?: string) => {
      setPolicies(prev =>
        prev.map(p => {
          if (p.policy_id !== policyId || p.enforcement_mode === mode) return p;
          appendControlAudit({
            category: "Policy Change",
            target_id: p.policy_id,
            target_name: p.name,
            action: `Changed enforcement mode for ${p.policy_id}`,
            previous_state: p.enforcement_mode ?? "Enforce",
            new_state: mode,
            rationale
          });
          return { ...p, enforcement_mode: mode };
        })
      );
    },
    [appendControlAudit]
  );

  const updateShadowAIStatus = useCallback(
    (detectionId: string, status: ShadowAIStatus, rationale?: string) => {
      setShadowAI(prev =>
        prev.map(item => {
          if (item.detection_id !== detectionId) return item;
          appendControlAudit({
            category: "Shadow AI",
            target_id: item.detection_id,
            target_name: item.tool_name,
            action: `Marked ${item.tool_name} as ${status}`,
            previous_state: item.status,
            new_state: status,
            rationale: rationale ?? `Shadow AI disposition updated for ${item.source_app} (${item.user}).`
          });
          return { ...item, status, is_new: false };
        })
      );
    },
    [appendControlAudit]
  );

  const reviewFlaggedEvent = useCallback(
    (eventId: string, reviewStatus: ReviewStatus, notes: string) => {
      const reviewedAt = new Date().toISOString();
      setEvents(prev =>
        prev.map(evt => {
          if (evt.event_id !== eventId) return evt;
          const prevStatus = evt.review_status ?? "Pending";
          appendControlAudit({
            category: "Review Disposition",
            target_id: evt.event_id,
            target_name: `${evt.team} / ${evt.app}`,
            action: `Flagged event ${evt.event_id} disposition set to ${reviewStatus}`,
            previous_state: prevStatus,
            new_state: reviewStatus,
            rationale: notes || "Reviewed in Event Detail Panel."
          });
          return {
            ...evt,
            review_status: reviewStatus,
            reviewer: DEFAULT_ACTOR,
            reviewed_at: reviewedAt,
            reviewer_notes: notes
          };
        })
      );
    },
    [appendControlAudit]
  );

  const updateSettings = useCallback(
    (nextSettings: GovernanceSettings): { ok: boolean; warning?: string } => {
      const hasSevenYearReg = policies.some(
        p => p.status === "Active" && (p.regulation.includes("SOX") || p.regulation.includes("HIPAA"))
      );
      const shortRetention = ["1year", "3years", "5years"].includes(nextSettings.retention_period);

      if (hasSevenYearReg && shortRetention) {
        return {
          ok: false,
          warning:
            "Retention cannot be set below 7 years while SOX or HIPAA policies are active."
        };
      }

      appendControlAudit({
        category: "Settings Change",
        target_id: "org_settings",
        target_name: nextSettings.organization_name,
        action: "Updated global governance configuration",
        previous_state: `threshold=${settings.default_risk_threshold}, retention=${settings.retention_period}`,
        new_state: `threshold=${nextSettings.default_risk_threshold}, retention=${nextSettings.retention_period}`
      });
      setSettings(nextSettings);
      return { ok: true };
    },
    [appendControlAudit, policies, settings]
  );

  const metrics = useMemo<DashboardMetrics>(() => {
    const activePoliciesCount = policies.filter(p => p.status === "Active").length;
    const unapprovedShadowCount = shadowAI.filter(s => s.status !== "Approved").length;
    return {
      ...mockMetrics,
      total_requests: mockMetrics.total_requests + liveTally.Allowed + liveTally.Flagged + liveTally.Blocked,
      allowed_count: mockMetrics.allowed_count + liveTally.Allowed,
      flagged_count: mockMetrics.flagged_count + liveTally.Flagged,
      blocked_count: mockMetrics.blocked_count + liveTally.Blocked,
      active_policies: activePoliciesCount,
      shadow_ai_incidents: unapprovedShadowCount
    };
  }, [policies, shadowAI, liveTally]);

  const usageTrends = useMemo<DayVolume[]>(() => {
    const labels = trendLabels(mockUsageTrends.length);
    const last = mockUsageTrends.length - 1;
    return mockUsageTrends.map((day, index) => ({
      date: labels[index],
      allowed: day.allowed + (index === last ? liveTally.Allowed : 0),
      flagged: day.flagged + (index === last ? liveTally.Flagged : 0),
      blocked: day.blocked + (index === last ? liveTally.Blocked : 0)
    }));
  }, [liveTally]);

  const value = useMemo<GovernanceContextValue>(
    () => ({
      events,
      policies,
      shadowAI,
      controlAuditLogs,
      settings,
      metrics,
      togglePolicy,
      updatePolicyMode,
      updateShadowAIStatus,
      reviewFlaggedEvent,
      updateSettings,
      status,
      retry,
      usageTrends,
      live,
      setLive,
      freshEventIds,
      recordControlChange: appendControlAudit
    }),
    [
      appendControlAudit,
      status,
      retry,
      usageTrends,
      live,
      freshEventIds,
      events,
      policies,
      shadowAI,
      controlAuditLogs,
      settings,
      metrics,
      togglePolicy,
      updatePolicyMode,
      updateShadowAIStatus,
      reviewFlaggedEvent,
      updateSettings
    ]
  );

  return <GovernanceContext.Provider value={value}>{children}</GovernanceContext.Provider>;
}

export function useGovernance(): GovernanceContextValue {
  const ctx = useContext(GovernanceContext);
  if (!ctx) {
    throw new Error("useGovernance must be used within a GovernanceProvider");
  }
  return ctx;
}
