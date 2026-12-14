export type DecisionType = "Allowed" | "Flagged" | "Blocked";
export type RiskLevel = "Low" | "Medium" | "High";
export type ShadowAIStatus = "Approved" | "Unapproved" | "Under Review";
export type ReviewStatus = "Pending" | "Approved" | "Escalated" | "Remediated";
export type EnforcementMode = "Enforce" | "Audit Only";
export type AuditEventCategory =
  | "AI Request"
  | "Policy Change"
  | "Shadow AI"
  | "Review Disposition"
  | "Settings Change"
  | "Vendor Review"
  | "Data Deletion";

export interface AIEvent {
  event_id: string;
  timestamp: string;
  team: string;
  app: string;
  model: string;
  data_type: string;
  decision: DecisionType;
  risk_level: RiskLevel;
  policy_triggered?: string;
  policy_version?: string;
  triggered_policies?: string[];
  regulation_mapping?: string;
  explanation?: string;
  user?: string;
  detected_entities?: string[];
  review_status?: ReviewStatus;
  reviewer?: string;
  reviewed_at?: string;
  reviewer_notes?: string;
  sequence_number?: number;
  previous_hash?: string;
  integrity_hash?: string;
}

export interface Policy {
  policy_id: string;
  name: string;
  risk_level: RiskLevel;
  status: "Active" | "Disabled";
  regulation: string;
  violation_count: number;
  description: string;
  version?: string;
  owner?: string;
  enforcement_mode?: EnforcementMode;
  last_reviewed?: string;
}

export interface ShadowAIDetection {
  detection_id: string;
  tool_name: string;
  source_app: string;
  user: string;
  risk_level: RiskLevel;
  first_seen: string;
  last_seen: string;
  status: ShadowAIStatus;
  is_new: boolean;
  request_count: number;
}

export interface ControlAuditEntry {
  audit_id: string;
  timestamp: string;
  category: Exclude<AuditEventCategory, "AI Request">;
  actor: string;
  target_id: string;
  target_name: string;
  action: string;
  previous_state?: string;
  new_state?: string;
  rationale?: string;
  previous_hash: string;
  integrity_hash: string;
}

export interface GovernanceSettings {
  organization_name: string;
  compliance_email: string;
  default_risk_threshold: "low" | "medium" | "high";
  high_risk_alerts: boolean;
  shadow_ai_alerts: boolean;
  policy_violation_alerts: boolean;
  daily_summary_report: boolean;
  retention_period: "1year" | "3years" | "5years" | "7years" | "indefinite";
}

export interface DashboardMetrics {
  total_requests: number;
  total_requests_change: number;
  allowed_count: number;
  flagged_count: number;
  blocked_count: number;
  active_policies: number;
  active_policies_change: number;
  shadow_ai_incidents: number;
  shadow_ai_incidents_change: number;
  overall_risk: RiskLevel;
  governance_score: number;
}
