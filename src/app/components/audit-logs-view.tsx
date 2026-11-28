import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Search, Download } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { useGovernance, downloadTextFile } from "./governance-context";
import type { AIEvent, AuditEventCategory, ControlAuditEntry } from "./types";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface AuditLogsViewProps {
  searchQuery?: string;
  onEventClick?: (event: AIEvent) => void;
}

interface UnifiedAuditRow {
  id: string;
  timestamp: string;
  category: AuditEventCategory;
  actor: string;
  subActor?: string;
  summary: string;
  status: string;
  hash: string;
  rawEvent?: AIEvent;
  rawControl?: ControlAuditEntry;
}

const RETENTION_LABELS: Record<string, string> = {
  "1year": "1 Year",
  "3years": "3 Years",
  "5years": "5 Years",
  "7years": "7 Years",
  "indefinite": "Indefinite"
};

export function AuditLogsView({ searchQuery = "", onEventClick }: AuditLogsViewProps) {
  const { events, controlAuditLogs, policies, settings } = useGovernance();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>(searchQuery);
  const [page, setPage] = useState<number>(1);
  const pageSize = 8;

  useEffect(() => {
    setSearch(searchQuery);
    setPage(1);
  }, [searchQuery]);

  const unifiedRows = useMemo<UnifiedAuditRow[]>(() => {
    const aiRows: UnifiedAuditRow[] = events.map(evt => ({
      id: evt.event_id,
      timestamp: evt.timestamp,
      category: "AI Request",
      actor: evt.team,
      subActor: evt.user,
      summary: `${evt.model} - ${evt.data_type}`,
      status: evt.decision,
      hash: evt.integrity_hash ?? "unverified",
      rawEvent: evt
    }));

    const ctlRows: UnifiedAuditRow[] = controlAuditLogs.map(ctl => ({
      id: ctl.audit_id,
      timestamp: ctl.timestamp,
      category: ctl.category,
      actor: ctl.actor,
      subActor: ctl.target_id,
      summary: ctl.action,
      status: ctl.new_state ?? "Recorded",
      hash: ctl.integrity_hash,
      rawControl: ctl
    }));

    return [...aiRows, ...ctlRows].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [events, controlAuditLogs]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return unifiedRows.filter(row => {
      if (categoryFilter !== "all" && row.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.actor.toLowerCase().includes(q) ||
        (row.subActor?.toLowerCase().includes(q) ?? false) ||
        row.summary.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
      );
    });
  }, [unifiedRows, categoryFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExportCSV = () => {
    const headers = ["ID", "Timestamp", "Category", "Actor", "SubActor", "Summary", "Status", "IntegrityHash"];
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csvLines = [
      headers.join(","),
      ...filteredRows.map(r =>
        [r.id, r.timestamp, r.category, r.actor, r.subActor ?? "", r.summary, r.status, r.hash]
          .map(escape)
          .join(",")
      )
    ];
    downloadTextFile(
      `suro-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`,
      csvLines.join("\n"),
      "text/csv;charset=utf-8;"
    );
    toast.success(`Exported ${filteredRows.length} audit entries as CSV.`);
  };

  const handleComplianceReport = (framework: "GDPR" | "SOX" | "HIPAA") => {
    const matchingPolicies = policies.filter(p => p.regulation.toUpperCase().includes(framework));
    const matchingEvents = events.filter(
      e => e.regulation_mapping?.toUpperCase().includes(framework)
    );
    const report = {
      generated_at: new Date().toISOString(),
      organization: settings.organization_name,
      framework,
      retention_policy: RETENTION_LABELS[settings.retention_period] ?? settings.retention_period,
      policies_mapped: matchingPolicies,
      events_captured: matchingEvents,
      control_plane_changes: controlAuditLogs
    };
    downloadTextFile(
      `suro-${framework.toLowerCase()}-compliance-report.json`,
      JSON.stringify(report, null, 2),
      "application/json"
    );
    toast.success(`${framework} Compliance Report downloaded.`);
  };

  const getStatusBadgeClass = (status: string) => {
    if (status === "Allowed" || status === "Active" || status === "Approved" || status === "Remediated") {
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    }
    if (status === "Flagged" || status === "Under Review" || status === "Escalated" || status === "Audit Only") {
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
    }
    if (status === "Blocked" || status === "Disabled" || status === "Unapproved") {
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    }
    return "bg-secondary text-secondary-foreground";
  };

  const startIndex = filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredRows.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Audit Logs</h2>
        <div className="flex items-center gap-2">
          <Select
            value={categoryFilter}
            onValueChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="AI Request">AI Request</SelectItem>
              <SelectItem value="Policy Change">Policy Change</SelectItem>
              <SelectItem value="Shadow AI">Shadow AI</SelectItem>
              <SelectItem value="Review Disposition">Review Disposition</SelectItem>
              <SelectItem value="Settings Change">Settings Change</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Governance Audit Trail</CardTitle>
          <CardDescription>
            Unified, tamper-evident audit trail of AI requests and control-plane governance changes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search audit logs by ID, actor, model, category, or status..."
              className="pl-10"
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event ID</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>User / Actor</TableHead>
                <TableHead>Action / Model</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Integrity</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    No audit entries match your search or category filter
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-xs">{row.id}</TableCell>
                    <TableCell className="text-sm">
                      {formatDistanceToNow(new Date(row.timestamp), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{row.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm font-medium">{row.actor}</div>
                        {row.subActor && (
                          <div className="text-xs text-muted-foreground">{row.subActor}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{row.summary}</TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(row.status)}>
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-muted-foreground">
                      {row.hash.slice(0, 8)}...
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (row.rawEvent && onEventClick) {
                            onEventClick(row.rawEvent);
                          } else if (row.rawControl) {
                            toast.info(`${row.rawControl.action}`, {
                              description: `Hash: ${row.rawControl.integrity_hash}${
                                row.rawControl.rationale ? ` | ${row.rawControl.rationale}` : ""
                              }`
                            });
                          }
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex}–{endIndex} of {filteredRows.length} audit entries
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-foreground px-2">
                Page {safePage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Audit Retention</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Configured Retention Period</span>
              <span className="font-medium">
                {RETENTION_LABELS[settings.retention_period] ?? settings.retention_period}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">AI Request Events</span>
              <span className="font-medium">{events.length} Events</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Control-Plane Entries</span>
              <span className="font-medium">{controlAuditLogs.length} Entries</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compliance Reporting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => handleComplianceReport("GDPR")}>
              Generate GDPR Report
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => handleComplianceReport("SOX")}>
              Generate SOX Report
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => handleComplianceReport("HIPAA")}>
              Generate HIPAA Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
