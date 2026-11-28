import { useState, useEffect } from "react";
import { X, Clock, Users, Bot, Database, Shield, FileText, AlertCircle, Lock, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Separator } from "./ui/separator";
import type { AIEvent, DecisionType, RiskLevel, ReviewStatus } from "./types";
import { useGovernance, downloadTextFile } from "./governance-context";
import { format } from "date-fns";
import { toast } from "sonner";

interface EventDetailPanelProps {
  event: AIEvent;
  onClose: () => void;
  onViewPolicy?: (policyId: string) => void;
}

export function EventDetailPanel({ event, onClose, onViewPolicy }: EventDetailPanelProps) {
  const { reviewFlaggedEvent } = useGovernance();
  const [reviewNotes, setReviewNotes] = useState(event.reviewer_notes ?? "");

  useEffect(() => {
    setReviewNotes(event.reviewer_notes ?? "");
  }, [event.event_id, event.reviewer_notes]);

  const getDecisionColor = (decision: DecisionType) => {
    switch (decision) {
      case "Allowed": return "text-green-600";
      case "Flagged": return "text-amber-600";
      case "Blocked": return "text-red-600";
    }
  };

  const getDecisionBadge = (decision: DecisionType) => {
    const variants = {
      Allowed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Flagged: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
      Blocked: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
    };
    return <Badge className={variants[decision]}>{decision}</Badge>;
  };

  const getRiskBadge = (risk: RiskLevel) => {
    const variants = {
      Low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Medium: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
      High: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
    };
    return <Badge className={variants[risk]}>{risk}</Badge>;
  };

  const handleDisposition = (status: ReviewStatus) => {
    reviewFlaggedEvent(event.event_id, status, reviewNotes);
    toast.success(`Event ${event.event_id} marked as ${status} and logged to audit trail.`);
  };

  const handleExportEvent = () => {
    const evidencePacket = {
      exported_at: new Date().toISOString(),
      platform: "SURO AI Governance",
      event
    };
    downloadTextFile(
      `suro-evidence-${event.event_id}.json`,
      JSON.stringify(evidencePacket, null, 2),
      "application/json"
    );
    toast.success(`Exported evidence packet for ${event.event_id}`);
  };

  return (
    <div className="fixed right-0 top-0 h-full w-full md:w-[500px] bg-card border-l border-border shadow-2xl overflow-y-auto z-50 animate-in slide-in-from-right duration-300">
      <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
        <h3 className="font-semibold">Event Details</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        {/* Audit Narrative */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="flex items-start gap-3">
            <AlertCircle className={`w-5 h-5 mt-0.5 shrink-0 ${getDecisionColor(event.decision)}`} />
            <div>
              <h4 className="font-semibold mb-2">Audit Narrative</h4>
              <p className="text-sm leading-relaxed">
                {event.explanation}
              </p>
            </div>
          </div>
        </div>

        {/* Human-in-the-Loop Disposition for Flagged Events */}
        {event.decision === "Flagged" && (
          <div className="rounded-lg p-4 border border-amber-500/40 bg-amber-500/5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">Compliance Review Disposition</h4>
              <Badge variant="outline">{event.review_status ?? "Pending"}</Badge>
            </div>
            {event.reviewer && event.reviewed_at && (
              <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                <span>
                  Reviewed by {event.reviewer} on {format(new Date(event.reviewed_at), "PPp")}
                </span>
              </div>
            )}
            <Input
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Add compliance rationale or remediation notes..."
              className="text-xs"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 text-green-600"
                onClick={() => handleDisposition("Approved")}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 text-amber-600"
                onClick={() => handleDisposition("Escalated")}
              >
                Escalate
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 text-blue-600"
                onClick={() => handleDisposition("Remediated")}
              >
                Remediate
              </Button>
            </div>
          </div>
        )}

        {/* Event Information */}
        <div>
          <h4 className="font-semibold mb-4">Event Information</h4>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-muted-foreground mt-1" />
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">Timestamp</div>
                <div className="text-sm">{format(new Date(event.timestamp), "PPpp")}</div>
              </div>
            </div>

            <Separator />

            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-muted-foreground mt-1" />
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">Team & Application</div>
                <div className="text-sm font-medium">{event.team}</div>
                <div className="text-sm text-muted-foreground">{event.app}</div>
                {event.user && (
                  <div className="text-xs text-muted-foreground mt-1">User: {event.user}</div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex items-start gap-3">
              <Bot className="w-4 h-4 text-muted-foreground mt-1" />
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">AI Model</div>
                <div className="text-sm">{event.model}</div>
              </div>
            </div>

            <Separator />

            <div className="flex items-start gap-3">
              <Database className="w-4 h-4 text-muted-foreground mt-1" />
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">Data Type & Detected Entities</div>
                <div className="text-sm">{event.data_type}</div>
                {event.detected_entities && event.detected_entities.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {event.detected_entities.map(entity => (
                      <Badge key={entity} variant="secondary" className="text-[10px] font-mono">
                        {entity}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Decision & Risk */}
        <div>
          <h4 className="font-semibold mb-4">Decision & Risk Assessment</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Decision</span>
              {getDecisionBadge(event.decision)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Risk Level</span>
              {getRiskBadge(event.risk_level)}
            </div>
          </div>
        </div>

        {/* Policy & Compliance */}
        {event.policy_triggered && (
          <div>
            <h4 className="font-semibold mb-4">Policy & Compliance</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Shield className="w-4 h-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">Triggered Policies</div>
                  <div className="text-sm font-medium">
                    {(event.triggered_policies ?? [event.policy_triggered]).join(", ")}
                    {event.policy_version && (
                      <span className="ml-2 text-xs font-mono text-muted-foreground">
                        ({event.policy_version})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {event.regulation_mapping && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground mt-1" />
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground">Regulation Mapping</div>
                      <div className="text-sm">{event.regulation_mapping}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Chain of Custody & Integrity */}
        <div className="pt-4 border-t border-border space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="w-3.5 h-3.5" />
            <span>Tamper-Evident Audit Chain</span>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Event ID</div>
            <div className="text-xs font-mono bg-muted px-2 py-1 rounded mt-0.5">{event.event_id}</div>
          </div>
          {event.integrity_hash && (
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <div className="text-muted-foreground">Integrity Hash</div>
                <div className="font-mono bg-muted px-2 py-1 rounded mt-0.5 truncate">{event.integrity_hash}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Previous Hash</div>
                <div className="font-mono bg-muted px-2 py-1 rounded mt-0.5 truncate">{event.previous_hash}</div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handleExportEvent}>
            Export Report
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            disabled={!event.policy_triggered}
            onClick={() => {
              if (event.policy_triggered && onViewPolicy) {
                onViewPolicy(event.policy_triggered);
              }
            }}
          >
            View Policy
          </Button>
        </div>
      </div>
    </div>
  );
}
