import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useGovernance } from "./governance-context";
import type { GovernanceSettings } from "./types";
import { toast } from "sonner";

export function SettingsView() {
  const { settings, updateSettings } = useGovernance();
  const [draft, setDraft] = useState<GovernanceSettings>(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = () => {
    const result = updateSettings(draft);
    if (!result.ok) {
      toast.error("Retention Guardrail Violation", {
        description: result.warning
      });
      return;
    }
    toast.success("Settings updated successfully", {
      description: "Governance configurations updated and recorded in Audit Logs."
    });
  };

  const handleCancel = () => {
    setDraft(settings);
    toast.info("Changes discarded");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold mb-1">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure SURO AI Governance platform settings. All changes are audited.
        </p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Manage your organization's AI governance configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input
              id="org-name"
              value={draft.organization_name}
              onChange={(e) => setDraft(prev => ({ ...prev, organization_name: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-email">Compliance Contact Email</Label>
            <Input
              id="contact-email"
              type="email"
              value={draft.compliance_email}
              onChange={(e) => setDraft(prev => ({ ...prev, compliance_email: e.target.value }))}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Default Risk Threshold</Label>
              <p className="text-sm text-muted-foreground">
                Automatically flag requests above this risk level
              </p>
            </div>
            <Select
              value={draft.default_risk_threshold}
              onValueChange={(val: "low" | "medium" | "high") =>
                setDraft(prev => ({ ...prev, default_risk_threshold: val }))
              }
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Configure alerts and notifications for AI governance events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>High-Risk Event Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when high-risk AI events are detected
              </p>
            </div>
            <Switch
              checked={draft.high_risk_alerts}
              onCheckedChange={(checked) => setDraft(prev => ({ ...prev, high_risk_alerts: checked }))}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Shadow AI Detection</Label>
              <p className="text-sm text-muted-foreground">
                Alert when unauthorized AI tools are detected
              </p>
            </div>
            <Switch
              checked={draft.shadow_ai_alerts}
              onCheckedChange={(checked) => setDraft(prev => ({ ...prev, shadow_ai_alerts: checked }))}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Policy Violation Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Notify when AI policies are violated
              </p>
            </div>
            <Switch
              checked={draft.policy_violation_alerts}
              onCheckedChange={(checked) => setDraft(prev => ({ ...prev, policy_violation_alerts: checked }))}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Daily Summary Report</Label>
              <p className="text-sm text-muted-foreground">
                Receive daily email summary of AI governance metrics
              </p>
            </div>
            <Switch
              checked={draft.daily_summary_report}
              onCheckedChange={(checked) => setDraft(prev => ({ ...prev, daily_summary_report: checked }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Integration Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Integrations</CardTitle>
          <CardDescription>Connect SURO with your existing systems</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>SIEM Integration</Label>
              <p className="text-sm text-muted-foreground">
                Forward events to Security Information and Event Management system
              </p>
            </div>
            <Button variant="outline" onClick={() => toast.info("SIEM webhook configuration requires backend gateway.")}>
              Configure
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Slack Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send alerts to designated Slack channels
              </p>
            </div>
            <Button variant="outline" onClick={() => toast.info("Slack OAuth requires backend gateway.")}>
              Connect
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>API Access</Label>
              <p className="text-sm text-muted-foreground">
                Generate API keys for programmatic access
              </p>
            </div>
            <Button variant="outline" onClick={() => toast.info("Key vault is available in enterprise deployment.")}>
              Manage Keys
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Retention */}
      <Card>
        <CardHeader>
          <CardTitle>Data Retention</CardTitle>
          <CardDescription>Configure audit log and event data retention policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="retention-period">Audit Log Retention Period</Label>
            <Select
              value={draft.retention_period}
              onValueChange={(val: GovernanceSettings["retention_period"]) =>
                setDraft(prev => ({ ...prev, retention_period: val }))
              }
            >
              <SelectTrigger id="retention-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1year">1 Year</SelectItem>
                <SelectItem value="3years">3 Years</SelectItem>
                <SelectItem value="5years">5 Years</SelectItem>
                <SelectItem value="7years">7 Years</SelectItem>
                <SelectItem value="indefinite">Indefinite</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Minimum 7 years enforced while SOX or HIPAA policies remain active.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleCancel}>Cancel</Button>
        <Button onClick={handleSave}>Save Changes</Button>
      </div>
    </div>
  );
}
