import React, { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { FileJson, Paperclip, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useSecurity, type McpRequestDraft } from "../../security-context";
import type { McpServer } from "../../security-types";
import type { RiskLevel } from "../../types";
import { DashSelect } from "../DashSelect";
import { PillButton } from "../ui";

interface ToolLine {
    name: string;
    access: "Read" | "Write" | "Admin";
    note: string;
}

/** What SURO drafted from the two sources it found: the endpoint scan and the repo config */
const PREFILL = {
    name: "notion",
    client: "Cursor" as McpServer["client"],
    data_scope: "Workspace pages, including the HR space",
    location: "~/.cursor/mcp.json on 4 laptops; handbook-site/.cursor/mcp.json",
    reason: "Product writers use it to draft release notes from specs. Ask for read-only access to the Product space only.",
    risk: "Medium" as RiskLevel,
    tools: [
        { name: "search_pages", access: "Read", note: "Full-text search across the workspace" },
        { name: "get_page", access: "Read", note: "Reads one page and its children" },
        { name: "update_page", access: "Write", note: "Edits page content" },
    ] as ToolLine[],
};

const SOURCES = [
    { name: "endpoint-scan-1214.json", size: "38 KB" },
    { name: "handbook-site/.cursor/mcp.json", size: "1 KB" },
];

const EMPTY = { name: "", client: "Cursor" as McpServer["client"], data_scope: "", location: "", reason: "", risk: "Medium" as RiskLevel, tools: [] as ToolLine[] };

const FIELD = "h-11 w-full rounded-xl border border-[var(--d-line-strong)] bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]";
const LABEL = "flex flex-col gap-1.5 text-[0.8125rem] font-medium text-[var(--d-text-2)]";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmitted: (serverId: string) => void;
}

export function McpRequestDialog({ open, onOpenChange, onSubmitted }: Props) {
    const { requestMcp } = useSecurity();
    const [form, setForm] = useState(PREFILL);
    const [prefilled, setPrefilled] = useState(true);
    const [error, setError] = useState("");

    // The draft stays while the dashboard is open, so "Save draft" really keeps it; it resets after a submit
    useEffect(() => {
        if (open) setError("");
    }, [open]);

    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((prev) => ({ ...prev, [key]: value }));
    const setTool = (index: number, patch: Partial<ToolLine>) => set("tools", form.tools.map((t, i) => (i === index ? { ...t, ...patch } : t)));
    const writes = form.tools.filter((t) => t.access !== "Read").length;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (form.name.trim().length < 2) return setError("Name the server.");
        if (form.tools.length === 0 || form.tools.some((t) => !t.name.trim())) return setError("List the tools it exposes.");
        if (form.reason.trim().length < 10) return setError("Say why the team needs it.");
        const draft: McpRequestDraft = {
            name: form.name.trim(),
            client: form.client,
            data_scope: form.data_scope.trim() || "Not stated",
            tools: form.tools.map((t) => t.name.trim()),
            location: form.location.trim() || "Not stated",
            reason: form.reason.trim(),
            risk: writes > 0 ? (form.risk === "Low" ? "Medium" : form.risk) : form.risk,
        };
        const id = requestMcp(draft);
        setForm(EMPTY);
        setPrefilled(false);
        onOpenChange(false);
        onSubmitted(id);
        toast.success(`Sent to Priya Raman`);
    };

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[min(36rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] border border-[var(--d-line-strong)] bg-card text-foreground shadow-[0_32px_80px_rgba(0,0,0,0.45)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
                        <div className="flex items-start gap-3 px-6 pt-6">
                            <div className="flex-1">
                                <DialogPrimitive.Title className="text-lg font-semibold">New MCP server request</DialogPrimitive.Title>
                                <DialogPrimitive.Description className="mt-1 text-sm text-muted-foreground">
                                    SURO drafted this from the endpoint scan and the repo config. Check it before you submit.
                                </DialogPrimitive.Description>
                            </div>
                            <DialogPrimitive.Close aria-label="Close" className="flex size-9 items-center justify-center rounded-full border border-[var(--d-line)] outline-none hover:bg-[var(--d-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]">
                                <X className="size-4" aria-hidden="true" />
                            </DialogPrimitive.Close>
                        </div>

                        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-2 pt-4">
                            {prefilled && (
                                <div className="flex items-start gap-3 rounded-2xl border border-[#E98A52]/40 bg-[var(--d-ember-bg)] px-4 py-3">
                                    <Sparkles className="mt-0.5 size-4 shrink-0 text-[#E98A52]" aria-hidden="true" />
                                    <div className="flex-1 text-sm">
                                        <p className="font-medium text-foreground">Prefilled from 2 sources</p>
                                        <p className="mt-0.5 text-[var(--d-text-2)]">The endpoint scan found it on 4 laptops; the repo config shows the tools it exposes.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setForm(EMPTY);
                                            setPrefilled(false);
                                        }}
                                        className="text-sm font-medium text-[var(--d-text-2)] hover:text-foreground"
                                    >
                                        Clear
                                    </button>
                                </div>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className={LABEL}>
                                    Server
                                    <input value={form.name} onChange={(e) => set("name", e.target.value)} className={FIELD} />
                                </label>
                                <div className={LABEL}>
                                    <span id="mcp-client">Client</span>
                                    <DashSelect<McpServer["client"]>
                                        label="Client"
                                        look="field"
                                        value={form.client}
                                        onChange={(v) => set("client", v)}
                                        options={(["Cursor", "Claude Desktop", "VS Code", "Windsurf"] as const).map((c) => ({ value: c, label: c }))}
                                    />
                                </div>
                            </div>
                            <label className={LABEL}>
                                Data it can reach
                                <input value={form.data_scope} onChange={(e) => set("data_scope", e.target.value)} className={FIELD} />
                            </label>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className={LABEL}>
                                    Found in
                                    <input value={form.location} onChange={(e) => set("location", e.target.value)} className={FIELD} />
                                </label>
                                <div className={LABEL}>
                                    <span>Risk</span>
                                    <DashSelect<RiskLevel>
                                        label="Risk"
                                        look="field"
                                        value={form.risk}
                                        onChange={(v) => set("risk", v)}
                                        options={(["Low", "Medium", "High"] as const).map((r) => ({ value: r, label: r }))}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[0.8125rem] font-medium text-[var(--d-text-2)]">Tools it exposes</span>
                                    <button
                                        type="button"
                                        onClick={() => set("tools", [...form.tools, { name: "", access: "Read", note: "" }])}
                                        className="inline-flex items-center gap-1 text-sm font-medium text-[var(--d-text-2)] hover:text-foreground"
                                    >
                                        <Plus className="size-4" aria-hidden="true" /> Add tool
                                    </button>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-[var(--d-line)]">
                                    {form.tools.map((tool, index) => (
                                        <div key={index} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--d-line)] px-4 py-2.5 last:border-b-0">
                                            <input
                                                aria-label={`Tool ${index + 1} name`}
                                                value={tool.name}
                                                onChange={(e) => setTool(index, { name: e.target.value })}
                                                placeholder="tool_name"
                                                className="suro-bare-input min-w-0 bg-transparent font-mono text-[0.8125rem] font-medium outline-none"
                                            />
                                            <input
                                                aria-label={`Tool ${index + 1} note`}
                                                value={tool.note}
                                                onChange={(e) => setTool(index, { note: e.target.value })}
                                                placeholder="What it does"
                                                className="suro-bare-input min-w-0 bg-transparent text-[0.8125rem] text-[var(--d-text-2)] outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setTool(index, { access: tool.access === "Read" ? "Write" : tool.access === "Write" ? "Admin" : "Read" })}
                                                aria-label={`Tool ${index + 1} access: ${tool.access}. Change`}
                                                className={`h-7 rounded-full px-2.5 text-xs font-medium ${tool.access === "Read" ? "bg-[var(--d-ok-bg)] text-[var(--d-ok-fg)]" : "bg-[var(--d-warn-bg)] text-[var(--d-warn-fg)]"}`}
                                            >
                                                {tool.access}
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between bg-[var(--d-surface)] px-4 py-2.5 text-sm font-semibold">
                                        <span>Total</span>
                                        <span>
                                            {form.tools.length} tools · {writes} can write
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <label className={LABEL}>
                                Why the team needs it
                                <textarea value={form.reason} onChange={(e) => set("reason", e.target.value)} rows={3} className={`${FIELD} h-auto py-2.5`} />
                            </label>

                            {prefilled && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {SOURCES.map((source) => (
                                        <span key={source.name} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--d-line)] px-3 text-xs">
                                            <FileJson className="size-3.5 text-muted-foreground" aria-hidden="true" />
                                            <span className="font-medium">{source.name}</span>
                                            <span className="text-muted-foreground">{source.size}</span>
                                        </span>
                                    ))}
                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                        <Paperclip className="size-3.5" aria-hidden="true" /> Attached by SURO
                                    </span>
                                </div>
                            )}
                            {error && (
                                <p role="alert" className="text-sm font-medium text-[var(--d-bad-fg)]">
                                    {error}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--d-line)] px-6 py-4">
                            <p className="mr-auto text-xs text-muted-foreground">Routes to Priya Raman, then you</p>
                            <PillButton
                                onClick={() => {
                                    onOpenChange(false);
                                    toast.success("Draft kept for this session.");
                                }}
                            >
                                Save draft
                            </PillButton>
                            <PillButton type="submit" variant="solid">
                                Submit for approval
                            </PillButton>
                        </div>
                    </form>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
