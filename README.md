# SURO

> The Unified AI Governance Brain — behavioral oversight, policy enforcement, and audit-ready explainability for enterprise AI ecosystems.

SURO is an AI governance platform built for regulated enterprises that need real-time visibility, deterministic policy enforcement, and regulator-ready audit narratives across internal applications and external LLM usage.

Live deployment: [https://suro-governance.vercel.app/](https://suro-governance.vercel.app/)

---

## Table of Contents

- [Overview](#overview)
- [Core Capabilities](#core-capabilities)
- [Target Personas](#target-personas)
- [Application Routes](#application-routes)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Available Scripts](#available-scripts)
- [Architecture Overview](#architecture-overview)
- [Documentation](#documentation)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

Organizations adopting generative AI face a widening gap between static governance policies and actual model usage across teams. SURO bridges that gap by providing a centralized control plane for AI activity monitoring, Shadow AI discovery, policy-as-code configuration, and human-readable audit trails.

Every screen in the governance dashboard is structured around a single operational requirement: enabling compliance, risk, and security teams to answer a regulator's "why" in under 30 seconds.

---

## Core Capabilities

- **Executive Governance Dashboard**
  Tracks total AI requests, allowed/flagged/blocked decision breakdowns, active policies, Shadow AI incidents, overall risk posture, and a composite AI Governance Score with time-series usage trends.

- **AI Activity & Audit Narrative Panel**
  Filterable and searchable event stream by decision (`Allowed`, `Flagged`, `Blocked`), risk level (`Low`, `Medium`, `High`), team, application, model, and data type. Selecting any event opens a slide-over Audit Narrative panel detailing the triggered policy, regulatory mapping, and plain-language rationale.

- **Policy Enforcement**
  Centralized management of governance policies mapped to regulatory frameworks (including GDPR, SOX, HIPAA, GLBA, and internal IP/privilege controls) with violation tracking and status toggles.

- **Shadow AI Detection**
  Surfaces unauthorized AI tools, browser extensions, and direct API usage outside approved workflows, complete with source application, user attribution, request counts, and approval/blocking controls.

- **Audit Logs & Compliance Reporting**
  Consolidated audit trail with retention metadata and framework-specific compliance report triggers (GDPR, SOX, HIPAA).

- **Interactive Governance Utilities**
  Includes an operational Policy Playground (`/sandbox`), an executive AI Risk Calculator (`/calculator`), protocol specifications (`/standards`), and a Trust Center (`/trust`).

---

## Target Personas

- **Chief Risk Officers & Heads of Compliance** — Require continuous oversight, regulatory mapping, and explainable decision records.
- **CISOs & Security Teams** — Need real-time detection of Shadow AI and prevention of sensitive data (PII, financial, IP) egress.
- **Internal Auditors & Regulators** — Require traceable, non-technical audit narratives and immutable event trails.
- **Engineering & Product Teams** — Need clear guardrails and predictable policy enforcement without workflow friction.

---

## Application Routes

| Route | View | Description |
| --- | --- | --- |
| `/` | Landing Page | Product overview, narrative walkthrough, and interactive governance preview |
| `/dashboard` | SURO Dashboard | Executive overview, AI activity, policy enforcement, Shadow AI, audit logs, and settings |
| `/sandbox` | Policy Playground | Interactive prompt interception simulator for PII, safety, credentials, and intent scoring |
| `/calculator` | Risk Calculator | Industry-weighted financial liability and risk reduction estimator |
| `/standards` | SURO Protocol | Policy YAML schema and behavioral risk scoring specifications |
| `/trust` | Trust Center | Security pillars, encryption, sovereign deployment, and compliance posture |
| `/about` | About | Mission and product background |
| `/pricing` | Pricing | Tier structure and enterprise plans |
| `/contact` | Contact | Enterprise inquiries and pilot requests |

---

## Tech Stack

- **Framework:** React 18, TypeScript, Vite 6
- **Routing:** React Router v7
- **Styling & UI:** Tailwind CSS v4, Radix UI, shadcn/ui, Lucide Icons, Material UI Icons
- **Data Visualization:** Recharts
- **Animation & Scroll:** Framer Motion, GSAP, Lenis, OGL
- **Notifications & Telemetry:** Sonner, Vercel Analytics

---

## Getting Started

### Prerequisites

- Node.js 20+ (or 22+ recommended)
- npm or pnpm

### Installation

```bash
git clone https://github.com/your-org/suro.git
cd suro
npm install
```

### Available Scripts

```bash
# Start the local development server
npm run dev

# Build for production
npm run build
```

Once the development server is running, open `http://localhost:5173` (or the port printed by Vite) in your browser.

---

## Architecture Overview

```text
src/
├── main.tsx                        # Application entry point
├── styles/                         # Tailwind v4, theme tokens, typography, and motion styles
└── app/
    ├── App.tsx                     # Router, boot loader, Atmosphere, and GovernanceLens wrappers
    ├── pages/                      # Public marketing, sandbox, calculator, standards, trust, and dashboard pages
    ├── components/
    │   ├── suro-dashboard.tsx      # Main governance console container
    │   ├── dashboard-view.tsx      # Executive KPIs, Governance Score gauge, and usage trend charts
    │   ├── ai-activity-view.tsx    # Filterable AI governance event table
    │   ├── event-detail-panel.tsx  # Slide-over Audit Narrative and policy metadata panel
    │   ├── policy-enforcement-view.tsx
    │   ├── shadow-ai-view.tsx
    │   ├── audit-logs-view.tsx
    │   ├── settings-view.tsx
    │   ├── types.ts                # Core TypeScript domain interfaces
    │   └── mock-data.ts            # Sample governance dataset and expected backend API contract
    ├── hooks/                      # Scroll, intersection, media query, and RAF hooks
    └── lib/                        # Event bus, GSAP setup, and utility helpers
```

> **Note:** The current frontend ships with structured mock data in `src/app/components/mock-data.ts` and simulated interception in `/sandbox`. See `docs/PRD.md` and `SURO_DASHBOARD_OVERVIEW.md` for the target Python/FastAPI backend and YAML policy engine architecture.

---

## Documentation

- [Product Requirements Document](docs/PRD.md)
- [Project Proposal](docs/Project%20Proposal.md)
- [Dashboard Overview](SURO_DASHBOARD_OVERVIEW.md)
- [UX Playbook](SURO_UX_PLAYBOOK.md)
- [Motion & Rendering Masterclass](SURO_AWWWARDS_MASTERCLASS.md)

---

## Roadmap

- **Phase 1 (Current):** Interactive governance dashboard, Audit Narrative panel, Policy Playground, Risk Calculator, and Protocol documentation.
- **Phase 2:** Live FastAPI governance gateway integration, deterministic YAML policy-as-code engine, and persistent immutable audit storage.
- **Phase 3:** Automated regulatory report exports (PDF/CSV), SIEM/Slack webhook integrations, RBAC, and policy impact simulation.

---

## License

Copyright 2026 SURO. All rights reserved.

This codebase is proprietary. No part of it may be reproduced, distributed, or used without explicit permission.

- **Location:** Dubai, UAE
