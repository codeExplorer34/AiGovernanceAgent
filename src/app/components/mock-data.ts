/**
 * SURO AI Governance Platform - Mock Data
 *
 * Reconciled sample dataset for the SURO governance console.
 * Summary metrics, time-series usage trends, events, policies, and control-plane
 * audit entries are aligned for consistent audit reporting.
 */

import type {
  AIEvent,
  Policy,
  ShadowAIDetection,
  DashboardMetrics,
  ControlAuditEntry,
  GovernanceSettings
} from "./types";

export const mockMetrics: DashboardMetrics = {
  total_requests: 24567,
  total_requests_change: 12.5,
  allowed_count: 18234,
  flagged_count: 4128,
  blocked_count: 2205,
  active_policies: 8,
  active_policies_change: 5.2,
  shadow_ai_incidents: 4,
  shadow_ai_incidents_change: -23.4,
  overall_risk: "Medium",
  governance_score: 78
};

export const mockEvents: AIEvent[] = [
  {
    event_id: "evt_2026_001",
    timestamp: "2026-02-04T14:32:18Z",
    team: "Customer Success",
    app: "CRM Integration",
    model: "GPT-4",
    data_type: "Customer PII",
    decision: "Blocked",
    risk_level: "High",
    policy_triggered: "P-102",
    policy_version: "v2.4.0",
    triggered_policies: ["P-102"],
    regulation_mapping: "GDPR Article 25",
    explanation:
      "This request was blocked because customer PII was detected and the model used is not approved under Policy P-102 (GDPR Data Handling). The request attempted to process personally identifiable information including email addresses and phone numbers through an external LLM without proper data protection safeguards.",
    user: "sarah.chen@company.com",
    detected_entities: ["EMAIL_ADDRESS", "PHONE_NUMBER"],
    sequence_number: 1008,
    previous_hash: "8f4a21c9e0b3d712",
    integrity_hash: "c31e9a44b20f19d8"
  },
  {
    event_id: "evt_2026_002",
    timestamp: "2026-02-04T14:28:45Z",
    team: "Marketing",
    app: "Content Generator",
    model: "Claude 3",
    data_type: "Public Marketing Copy",
    decision: "Allowed",
    risk_level: "Low",
    policy_triggered: "P-205",
    policy_version: "v1.2.0",
    triggered_policies: ["P-205"],
    regulation_mapping: "Internal Content Policy",
    explanation:
      "Request was allowed as it processes only public marketing content with approved AI model Claude 3 under Policy P-205.",
    user: "james.wilson@company.com",
    detected_entities: [],
    sequence_number: 1007,
    previous_hash: "4b7c12d8a9e50311",
    integrity_hash: "8f4a21c9e0b3d712"
  },
  {
    event_id: "evt_2026_003",
    timestamp: "2026-02-04T14:15:22Z",
    team: "Finance",
    app: "Invoice Processor",
    model: "External LLM",
    data_type: "Financial Records",
    decision: "Flagged",
    risk_level: "High",
    policy_triggered: "P-301",
    policy_version: "v3.0.1",
    triggered_policies: ["P-301", "P-110"],
    regulation_mapping: "SOX Compliance",
    explanation:
      "This request was flagged for manual review because it attempts to process financial records using an unapproved external LLM. Policy P-301 requires all financial data processing to use certified, audited AI models. Compliance review is required before proceeding.",
    user: "michael.roberts@company.com",
    detected_entities: ["IBAN_ACCOUNT", "INVOICE_AMOUNT"],
    review_status: "Pending",
    sequence_number: 1006,
    previous_hash: "7d9e33a1c5b48209",
    integrity_hash: "4b7c12d8a9e50311"
  },
  {
    event_id: "evt_2026_004",
    timestamp: "2026-02-04T13:58:11Z",
    team: "Product",
    app: "User Feedback Analyzer",
    model: "Internal Model v2.1",
    data_type: "Product Feedback",
    decision: "Allowed",
    risk_level: "Low",
    policy_triggered: "P-110",
    policy_version: "v2.0.0",
    triggered_policies: ["P-110"],
    regulation_mapping: "Internal AI Usage Policy",
    explanation:
      "Request approved under Policy P-110 for internal model processing of non-sensitive product feedback data.",
    user: "emma.davis@company.com",
    detected_entities: [],
    sequence_number: 1005,
    previous_hash: "2a5f88b0d1e96432",
    integrity_hash: "7d9e33a1c5b48209"
  },
  {
    event_id: "evt_2026_005",
    timestamp: "2026-02-04T13:42:33Z",
    team: "HR",
    app: "Resume Screener",
    model: "GPT-4",
    data_type: "Candidate PII",
    decision: "Blocked",
    risk_level: "High",
    policy_triggered: "P-102",
    policy_version: "v2.4.0",
    triggered_policies: ["P-102"],
    regulation_mapping: "GDPR Article 22, Equal Employment Opportunity",
    explanation:
      "Blocked due to processing of candidate personally identifiable information through external AI without proper consent mechanisms and bias auditing as required by Policy P-102 and employment regulations.",
    user: "david.nguyen@company.com",
    detected_entities: ["FULL_NAME", "EMAIL_ADDRESS", "NATIONAL_ID"],
    sequence_number: 1004,
    previous_hash: "9c1b47e2f8a30567",
    integrity_hash: "2a5f88b0d1e96432"
  },
  {
    event_id: "evt_2026_006",
    timestamp: "2026-02-04T13:21:07Z",
    team: "Engineering",
    app: "Code Assistant",
    model: "GitHub Copilot",
    data_type: "Source Code",
    decision: "Flagged",
    risk_level: "Medium",
    policy_triggered: "P-405",
    policy_version: "v1.5.0",
    triggered_policies: ["P-405"],
    regulation_mapping: "IP Protection Policy",
    explanation:
      "Flagged for review as proprietary source code is being processed by external AI. Policy P-405 requires legal review for any code containing trade secrets sent to third-party AI services.",
    user: "alex.kim@company.com",
    detected_entities: ["PROPRIETARY_ALGORITHM", "API_ENDPOINT"],
    review_status: "Pending",
    sequence_number: 1003,
    previous_hash: "5e8d20c4b7f19384",
    integrity_hash: "9c1b47e2f8a30567"
  },
  {
    event_id: "evt_2026_007",
    timestamp: "2026-02-04T12:55:19Z",
    team: "Legal",
    app: "Contract Analyzer",
    model: "Internal Legal LLM",
    data_type: "Legal Documents",
    decision: "Allowed",
    risk_level: "Low",
    policy_triggered: "P-501",
    policy_version: "v2.1.0",
    triggered_policies: ["P-501"],
    regulation_mapping: "Attorney-Client Privilege",
    explanation:
      "Approved under Policy P-501 using certified internal legal AI model with appropriate privilege protections and audit logging.",
    user: "sophia.martinez@company.com",
    detected_entities: [],
    sequence_number: 1002,
    previous_hash: "1f6a94d3c8e27150",
    integrity_hash: "5e8d20c4b7f19384"
  },
  {
    event_id: "evt_2026_008",
    timestamp: "2026-02-04T12:33:42Z",
    team: "Sales",
    app: "Proposal Generator",
    model: "Unauthorized ChatGPT",
    data_type: "Client Information",
    decision: "Blocked",
    risk_level: "High",
    policy_triggered: "P-999",
    policy_version: "v1.8.0",
    triggered_policies: ["P-999", "P-102"],
    regulation_mapping: "Shadow AI Detection",
    explanation:
      "Blocked as unauthorized AI tool (ChatGPT) was detected processing client information. This is a Shadow AI incident under Policy P-999. All AI tools must be approved before use with company or client data.",
    user: "ryan.taylor@company.com",
    detected_entities: ["CLIENT_NAME", "CONTRACT_VALUE"],
    sequence_number: 1001,
    previous_hash: "0000000000000000",
    integrity_hash: "1f6a94d3c8e27150"
  }
];

export const mockPolicies: Policy[] = [
  {
    policy_id: "P-102",
    name: "GDPR Data Handling",
    risk_level: "High",
    status: "Active",
    regulation: "GDPR Article 25, Article 32",
    violation_count: 143,
    description:
      "Ensures all AI processing of EU citizen PII complies with GDPR requirements including data minimization, purpose limitation, and appropriate technical safeguards.",
    version: "v2.4.0",
    owner: "Data Protection Officer",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-01-15"
  },
  {
    policy_id: "P-110",
    name: "Internal AI Usage Policy",
    risk_level: "Low",
    status: "Active",
    regulation: "Internal Policy",
    violation_count: 12,
    description: "Governs use of approved internal AI models for non-sensitive business operations.",
    version: "v2.0.0",
    owner: "AI Governance Lead",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-01-20"
  },
  {
    policy_id: "P-205",
    name: "Marketing Content Generation",
    risk_level: "Low",
    status: "Active",
    regulation: "FTC Advertising Guidelines",
    violation_count: 8,
    description:
      "Controls AI-generated marketing content to ensure compliance with advertising regulations and brand guidelines.",
    version: "v1.2.0",
    owner: "Marketing Compliance",
    enforcement_mode: "Audit Only",
    last_reviewed: "2026-01-10"
  },
  {
    policy_id: "P-301",
    name: "Financial Data Processing",
    risk_level: "High",
    status: "Active",
    regulation: "SOX, GLBA",
    violation_count: 67,
    description:
      "Mandates certified, audited AI models for processing financial records and ensures SOX compliance.",
    version: "v3.0.1",
    owner: "Chief Risk Officer",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-02-01"
  },
  {
    policy_id: "P-405",
    name: "Intellectual Property Protection",
    risk_level: "Medium",
    status: "Active",
    regulation: "Trade Secret Law, Patent Law",
    violation_count: 34,
    description:
      "Prevents exposure of proprietary code, algorithms, and trade secrets to external AI services.",
    version: "v1.5.0",
    owner: "VP Engineering & Legal",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-01-25"
  },
  {
    policy_id: "P-501",
    name: "Legal Privilege Protection",
    risk_level: "High",
    status: "Active",
    regulation: "Attorney-Client Privilege",
    violation_count: 3,
    description:
      "Ensures AI processing of legal documents maintains attorney-client privilege and confidentiality.",
    version: "v2.1.0",
    owner: "General Counsel",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-01-18"
  },
  {
    policy_id: "P-601",
    name: "Healthcare Data AI Processing",
    risk_level: "High",
    status: "Active",
    regulation: "HIPAA",
    violation_count: 89,
    description: "Governs AI use with protected health information ensuring HIPAA compliance.",
    version: "v2.0.2",
    owner: "Healthcare Compliance Lead",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-01-28"
  },
  {
    policy_id: "P-999",
    name: "Shadow AI Detection & Prevention",
    risk_level: "High",
    status: "Active",
    regulation: "Enterprise AI Governance",
    violation_count: 156,
    description: "Detects and prevents use of unauthorized AI tools that bypass governance controls.",
    version: "v1.8.0",
    owner: "CISO Office",
    enforcement_mode: "Enforce",
    last_reviewed: "2026-02-02"
  }
];

export const mockShadowAI: ShadowAIDetection[] = [
  {
    detection_id: "sha_001",
    tool_name: "ChatGPT (Unauthorized)",
    source_app: "Browser Extension",
    user: "ryan.taylor@company.com",
    risk_level: "High",
    first_seen: "2026-02-01T09:15:00Z",
    last_seen: "2026-02-04T12:33:42Z",
    status: "Unapproved",
    is_new: true,
    request_count: 47
  },
  {
    detection_id: "sha_002",
    tool_name: "Midjourney",
    source_app: "Design Team Slack",
    user: "multiple.users@company.com",
    risk_level: "Medium",
    first_seen: "2026-01-28T14:22:00Z",
    last_seen: "2026-02-04T11:18:30Z",
    status: "Under Review",
    is_new: false,
    request_count: 234
  },
  {
    detection_id: "sha_003",
    tool_name: "Jasper.ai",
    source_app: "Marketing Desktop",
    user: "marketing.team@company.com",
    risk_level: "Medium",
    first_seen: "2026-01-15T08:45:00Z",
    last_seen: "2026-02-04T10:05:12Z",
    status: "Approved",
    is_new: false,
    request_count: 1823
  },
  {
    detection_id: "sha_004",
    tool_name: "Perplexity AI",
    source_app: "Research Browser",
    user: "research.dept@company.com",
    risk_level: "Low",
    first_seen: "2026-02-03T16:30:00Z",
    last_seen: "2026-02-04T09:45:22Z",
    status: "Under Review",
    is_new: true,
    request_count: 12
  },
  {
    detection_id: "sha_005",
    tool_name: "Anthropic Claude (Direct API)",
    source_app: "Engineering Scripts",
    user: "dev.team@company.com",
    risk_level: "High",
    first_seen: "2026-01-20T11:00:00Z",
    last_seen: "2026-02-04T08:22:15Z",
    status: "Unapproved",
    is_new: false,
    request_count: 567
  }
];

// Reconciled 7-day trend:
// Allowed = 18,234 | Flagged = 4,128 | Blocked = 2,205 | Total = 24,567
export const mockUsageTrends = [
  { date: "Jan 29", allowed: 2450, flagged: 520, blocked: 280 },
  { date: "Jan 30", allowed: 2680, flagged: 540, blocked: 310 },
  { date: "Jan 31", allowed: 2520, flagged: 580, blocked: 295 },
  { date: "Feb 1", allowed: 2740, flagged: 610, blocked: 325 },
  { date: "Feb 2", allowed: 2650, flagged: 620, blocked: 340 },
  { date: "Feb 3", allowed: 2620, flagged: 615, blocked: 315 },
  { date: "Feb 4", allowed: 2574, flagged: 643, blocked: 340 }
];

export const mockControlAuditLogs: ControlAuditEntry[] = [
  {
    audit_id: "ctl_2026_002",
    timestamp: "2026-02-04T10:15:00Z",
    category: "Shadow AI",
    actor: "Compliance Officer (admin@company.com)",
    target_id: "sha_003",
    target_name: "Jasper.ai",
    action: "Approved Shadow AI tool for Marketing Desktop",
    previous_state: "Under Review",
    new_state: "Approved",
    rationale: "Verified DPA and zero-retention enterprise contract.",
    previous_hash: "a91d3f44c0e21877",
    integrity_hash: "e42b81f7d904c312"
  },
  {
    audit_id: "ctl_2026_001",
    timestamp: "2026-02-03T16:40:00Z",
    category: "Policy Change",
    actor: "Chief Risk Officer (cro@company.com)",
    target_id: "P-301",
    target_name: "Financial Data Processing",
    action: "Updated policy version to v3.0.1",
    previous_state: "v3.0.0",
    new_state: "v3.0.1",
    rationale: "Added GLBA control mapping and mandatory SOX review flag.",
    previous_hash: "0000000000000000",
    integrity_hash: "a91d3f44c0e21877"
  }
];

export const defaultGovernanceSettings: GovernanceSettings = {
  organization_name: "Acme Corporation",
  compliance_email: "compliance@acme.com",
  default_risk_threshold: "medium",
  high_risk_alerts: true,
  shadow_ai_alerts: true,
  policy_violation_alerts: true,
  daily_summary_report: false,
  retention_period: "7years"
};
