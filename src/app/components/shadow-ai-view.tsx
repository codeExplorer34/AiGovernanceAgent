import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Eye, AlertTriangle } from "lucide-react";
import { useGovernance } from "./governance-context";
import type { AIEvent, RiskLevel, ShadowAIStatus } from "./types";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface ShadowAIViewProps {
  onEventClick?: (event: AIEvent) => void;
}

export function ShadowAIView({ onEventClick: _onEventClick }: ShadowAIViewProps) {
  const { shadowAI, updateShadowAIStatus } = useGovernance();

  const getRiskBadge = (risk: RiskLevel) => {
    const variants = {
      Low: "bg-allowed/15 text-allowed-ink",
      Medium: "bg-flagged/15 text-flagged-ink",
      High: "bg-blocked/15 text-blocked-ink"
    };
    return <Badge className={variants[risk]}>{risk}</Badge>;
  };

  const getStatusBadge = (status: ShadowAIStatus) => {
    const variants = {
      Approved: "bg-allowed/15 text-allowed-ink",
      "Under Review": "bg-flagged/15 text-flagged-ink",
      Unapproved: "bg-blocked/15 text-blocked-ink"
    };
    return <Badge className={variants[status]}>{status}</Badge>;
  };

  const newDetections = shadowAI.filter(d => d.is_new).length;
  const unapproved = shadowAI.filter(d => d.status === "Unapproved").length;
  const highRisk = shadowAI.filter(d => d.risk_level === "High").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl">Shadow AI Detection</h2>
      </div>

      {/* Alert Banner for New Detections */}
      {newDetections > 0 && (
        <Card className="border-flagged/50 bg-flagged/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-flagged-ink mt-0.5" />
              <div>
                <h4 className="font-semibold text-flagged-ink">
                  New Shadow AI Detected
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  {newDetections} new unauthorized AI {newDetections === 1 ? "tool has" : "tools have"} been detected in your environment.
                  Review and approve or block these tools to maintain governance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Detected</CardTitle>
            <Eye className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shadowAI.length}</div>
            <p className="text-xs text-muted-foreground">
              {newDetections} new this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unapproved Tools</CardTitle>
            <AlertTriangle className="w-4 h-4 text-blocked-ink" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blocked-ink">{unapproved}</div>
            <p className="text-xs text-muted-foreground">
              Require immediate action
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>
            <AlertTriangle className="w-4 h-4 text-blocked-ink" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blocked-ink">{highRisk}</div>
            <p className="text-xs text-muted-foreground">
              Processing sensitive data
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Shadow AI Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detected Unauthorized AI Tools</CardTitle>
          <CardDescription>
            Monitor and manage AI tools operating outside of governance policies. All dispositions are recorded in Audit Logs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tool Name</TableHead>
                <TableHead>Source / User</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>First Seen</TableHead>
                <TableHead>Last Seen</TableHead>
                <TableHead>Requests</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shadowAI.map((detection) => (
                <TableRow
                  key={detection.detection_id}
                  className="hover:bg-muted/50"
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{detection.tool_name}</span>
                      {detection.is_new && (
                        <Badge className="bg-allowed/15 text-allowed-ink text-xs">
                          NEW
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-sm font-medium">{detection.source_app}</div>
                      <div className="text-xs text-muted-foreground">{detection.user}</div>
                    </div>
                  </TableCell>
                  <TableCell>{getRiskBadge(detection.risk_level)}</TableCell>
                  <TableCell className="text-sm">
                    {formatDistanceToNow(new Date(detection.first_seen), { addSuffix: true })}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDistanceToNow(new Date(detection.last_seen), { addSuffix: true })}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{detection.request_count}</div>
                  </TableCell>
                  <TableCell>{getStatusBadge(detection.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {detection.status !== "Approved" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-allowed-ink"
                          onClick={() => {
                            updateShadowAIStatus(
                              detection.detection_id,
                              "Approved",
                              `Approved ${detection.tool_name} for ${detection.source_app}.`
                            );
                            toast.success(`${detection.tool_name} approved and logged to Audit Trail.`);
                          }}
                        >
                          Approve
                        </Button>
                      )}
                      {detection.status !== "Unapproved" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-blocked-ink"
                          onClick={() => {
                            updateShadowAIStatus(
                              detection.detection_id,
                              "Unapproved",
                              `Blocked ${detection.tool_name} across ${detection.source_app}.`
                            );
                            toast.error(`${detection.tool_name} marked Unapproved / Blocked and logged.`);
                          }}
                        >
                          Block
                        </Button>
                      )}
                      {detection.status === "Unapproved" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            updateShadowAIStatus(
                              detection.detection_id,
                              "Under Review",
                              `Placed ${detection.tool_name} under compliance review.`
                            );
                            toast.info(`${detection.tool_name} moved to Under Review.`);
                          }}
                        >
                          Review
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>About Shadow AI Detection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">
            Shadow AI refers to AI tools and services used within your organization without proper governance oversight.
            These tools can pose significant risks including:
          </p>
          <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
            <li>Data leakage to unauthorized third parties</li>
            <li>Non-compliance with regulatory requirements</li>
            <li>Lack of audit trails and accountability</li>
            <li>Inconsistent AI governance across the organization</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
