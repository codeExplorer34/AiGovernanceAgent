# SURO security overview

SURO is an MVP. The governance console, Policy Playground and risk calculator work today on sample data. The gateway that enforces policy on real model traffic is being built next. This document describes the MVP as it is.

## Data handling today

- **Sample data only.** Every request, team, person and AI tool in the demo is sample data. SURO holds no customer data.
- **Runs in your browser.** The console, Playground and calculator run client-side. There is no SURO backend, so nothing typed into them is sent anywhere. State resets on reload.
- **Hash-chained audit log.** Each audit entry stores the hash of the previous entry, and the Audit log view recomputes the chain, so edits or removals break it. The demo uses a lightweight hash to show the idea; it is not a cryptographic guarantee.
- **Contact by your own email.** The contact form drafts an email in your mail app. No form service receives or stores it.

## Third parties

| Party | Role | Data |
| --- | --- | --- |
| Vercel | Hosts the site; Vercel Web Analytics counts page views | Page visits only |
| Your email provider | Only if you send the drafted contact email | The message you send |

## Certification status

| Item | Status | Note |
| --- | --- | --- |
| SOC 2 | Not started | After the gateway handles real data |
| ISO 27001 | Not started | No production system to certify yet |
| Penetration test | Not yet | Planned before a design partner sends real traffic |
| Data processing agreement | Not needed yet | No customer data is processed |

## Reporting a security issue

Email suhaybshaik@outlook.com with "Security report" in the subject. We'll reply as soon as we can.

See also: https://suro-governance.vercel.app/.well-known/security.txt
