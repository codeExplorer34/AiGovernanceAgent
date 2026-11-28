import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { ArrowUpDown } from "lucide-react";
import { useGovernance } from "./governance-context";
import type { AIEvent, DecisionType, RiskLevel } from "./types";
import { formatDistanceToNow } from "date-fns";

interface AIActivityViewProps {
  searchQuery: string;
  timeFilter: string;
  initialDecisionFilter?: string;
  onEventClick: (event: AIEvent) => void;
}

export function AIActivityView({
  searchQuery,
  timeFilter,
  initialDecisionFilter = "all",
  onEventClick
}: AIActivityViewProps) {
  const { events } = useGovernance();
  const [decisionFilter, setDecisionFilter] = useState<string>(initialDecisionFilter);
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setDecisionFilter(initialDecisionFilter);
  }, [initialDecisionFilter]);

  let filteredEvents = [...events];

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredEvents = filteredEvents.filter(event =>
      event.model.toLowerCase().includes(q) ||
      event.team.toLowerCase().includes(q) ||
      event.data_type.toLowerCase().includes(q) ||
      event.app.toLowerCase().includes(q) ||
      (event.user?.toLowerCase().includes(q) ?? false) ||
      (event.policy_triggered?.toLowerCase().includes(q) ?? false)
    );
  }

  if (decisionFilter !== "all") {
    filteredEvents = filteredEvents.filter(event => event.decision === decisionFilter);
  }

  if (riskFilter !== "all") {
    filteredEvents = filteredEvents.filter(event => event.risk_level === riskFilter);
  }

  if (timeFilter === "today" && filteredEvents.length > 0) {
    const latestTs = Math.max(...filteredEvents.map(e => new Date(e.timestamp).getTime()));
    const dayStart = latestTs - 24 * 60 * 60 * 1000;
    filteredEvents = filteredEvents.filter(e => new Date(e.timestamp).getTime() >= dayStart);
  }

  filteredEvents.sort((a, b) => {
    return sortOrder === "desc"
      ? new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      : new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">AI Activity</h2>
        <div className="flex items-center gap-2">
          <Select value={decisionFilter} onValueChange={setDecisionFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Decision" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Decisions</SelectItem>
              <SelectItem value="Allowed">Allowed</SelectItem>
              <SelectItem value="Flagged">Flagged</SelectItem>
              <SelectItem value="Blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>

          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Risk Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risk Levels</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="High">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Governance Events</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                  >
                    Timestamp
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead>Team / App</TableHead>
                <TableHead>AI Model</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Decision</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No events found matching your filters
                  </TableCell>
                </TableRow>
              ) : (
                filteredEvents.map((event) => (
                  <TableRow
                    key={event.event_id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => onEventClick(event)}
                  >
                    <TableCell className="text-xs">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-sm">{event.team}</div>
                        <div className="text-xs text-muted-foreground">{event.app}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{event.model}</TableCell>
                    <TableCell className="text-sm">{event.data_type}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        {getDecisionBadge(event.decision)}
                        {event.decision === "Flagged" && event.review_status && (
                          <span className="text-[10px] text-muted-foreground">
                            Review: {event.review_status}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getRiskBadge(event.risk_level)}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event);
                        }}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {filteredEvents.length > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {filteredEvents.length} of {events.length} events
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
