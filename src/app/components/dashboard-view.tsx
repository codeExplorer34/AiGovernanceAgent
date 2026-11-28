import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { TrendingUp, TrendingDown, AlertTriangle, Ban, CheckCircle, Activity } from "lucide-react";
import { mockUsageTrends } from "./mock-data";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { GovernanceScoreGauge } from "./governance-score-gauge";
import { useGovernance } from "./governance-context";
import type { AIEvent } from "./types";

interface DashboardViewProps {
  timeFilter: string;
  onEventClick: (event: AIEvent) => void;
  onDrillDown?: (decisionFilter: string) => void;
}

export function DashboardView({ timeFilter, onEventClick, onDrillDown }: DashboardViewProps) {
  const { metrics, events } = useGovernance();

  const trendData =
    timeFilter === "today" ? mockUsageTrends.slice(-1) : mockUsageTrends;

  const periodLabel =
    timeFilter === "today"
      ? "Last 24 hours"
      : timeFilter === "30days"
        ? "Last 30 days (7d window shown)"
        : "Last 7 days";

  const lowRiskEvents = events.filter(e => e.risk_level === "Low").length;
  const mediumRiskEvents = events.filter(e => e.risk_level === "Medium").length;
  const highRiskEvents = events.filter(e => e.risk_level === "High").length;
  const pendingReviewCount = events.filter(
    e => e.decision === "Flagged" && (!e.review_status || e.review_status === "Pending")
  ).length;

  const kpiCards = [
    {
      id: "all",
      title: "Total AI Requests",
      value: metrics.total_requests.toLocaleString(),
      change: metrics.total_requests_change,
      icon: Activity,
      description: periodLabel
    },
    {
      id: "Allowed",
      title: "Allowed Requests",
      value: metrics.allowed_count.toLocaleString(),
      change: 8.2,
      icon: CheckCircle,
      description: `${((metrics.allowed_count / metrics.total_requests) * 100).toFixed(1)}% of total`,
      color: "text-green-600"
    },
    {
      id: "Flagged",
      title: "Flagged for Review",
      value: metrics.flagged_count.toLocaleString(),
      change: 15.3,
      icon: AlertTriangle,
      description: `${pendingReviewCount} pending human review`,
      color: "text-amber-600"
    },
    {
      id: "Blocked",
      title: "Blocked Requests",
      value: metrics.blocked_count.toLocaleString(),
      change: -5.4,
      icon: Ban,
      description: `${((metrics.blocked_count / metrics.total_requests) * 100).toFixed(1)}% of total`,
      color: "text-red-600"
    }
  ];

  const handleCardClick = (id: string) => {
    if (onDrillDown) {
      onDrillDown(id);
      return;
    }
    const relevantEvent =
      id === "all" ? events[0] : events.find(e => e.decision === id);
    if (relevantEvent) {
      onEventClick(relevantEvent);
    }
  };

  return (
    <div className="space-y-4">
      {/* Executive Overview Cards */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Executive Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const isPositive = card.change > 0;

            return (
              <Card
                key={card.id}
                className="cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] border-primary/10"
                onClick={() => handleCardClick(card.id)}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
                  <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                  <Icon className={`w-4 h-4 ${card.color || "text-muted-foreground"}`} />
                </CardHeader>
                <CardContent className="p-3 pt-1">
                  <div className="text-2xl font-bold mb-1">{card.value}</div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs flex items-center gap-1 ${isPositive ? "text-green-600" : "text-red-600"}`}>
                      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {Math.abs(card.change)}%
                    </span>
                    <span className="text-xs text-muted-foreground">{card.description}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Governance Score and Risk Level */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-playfair text-xl">AI Governance Score</CardTitle>
            <CardDescription>
              {metrics.active_policies} active policies, {metrics.shadow_ai_incidents} unapproved Shadow AI tools
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-6">
            <GovernanceScoreGauge score={metrics.governance_score} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-playfair text-xl">Overall AI Risk Level</CardTitle>
            <CardDescription>
              Risk classification across {events.length} audited sample events (independent of decision)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-semibold text-amber-600">{metrics.overall_risk}</div>
                <div className="text-sm text-muted-foreground mt-1">Current posture</div>
              </div>
              <div className="w-32 h-32 rounded-full border-8 border-amber-600 flex items-center justify-center">
                <AlertTriangle className="w-12 h-12 text-amber-600" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Low Risk Events</span>
                <span className="text-green-600 font-medium">{lowRiskEvents} events</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Medium Risk Events</span>
                <span className="text-amber-600 font-medium">{mediumRiskEvents} events</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">High Risk Events</span>
                <span className="text-red-600 font-medium">{highRiskEvents} events</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Usage Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="font-playfair text-xl">AI Usage Trends</CardTitle>
          <CardDescription>AI requests over time, color-coded by decision ({periodLabel})</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Legend />
                <Bar dataKey="allowed" fill="#22c55e" name="Allowed" stackId="a" />
                <Bar dataKey="flagged" fill="#f59e0b" name="Flagged" stackId="a" />
                <Bar dataKey="blocked" fill="#ef4444" name="Blocked" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* AI Usage Trends - Line Chart Alternative */}
      <Card>
        <CardHeader>
          <CardTitle>Request Volume Trends</CardTitle>
          <CardDescription>Daily AI request patterns by decision type</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="allowed" stroke="#22c55e" strokeWidth={2} name="Allowed" />
                <Line type="monotone" dataKey="flagged" stroke="#f59e0b" strokeWidth={2} name="Flagged" />
                <Line type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={2} name="Blocked" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
