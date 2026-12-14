import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { PillButton } from "./ui";

/**
 * Every decision in the dashboard asks for a short reason before it happens, and the reason is
 * written to the audit log. An audit trail that says "allowed from the overview" explains nothing.
 */

export interface ReasonRequest {
    /** What is about to happen, e.g. "Allow evt_2026_003" */
    title: string;
    /** One line of context: what the item is and what the decision does */
    detail?: string;
    confirmLabel: string;
    /** Danger styles the confirm button for blocks, disables and other actions that cut access */
    tone?: "default" | "danger";
    placeholder?: string;
}

type AskReason = (request: ReasonRequest) => Promise<string | null>;

const MIN_REASON = 8;

const ReasonContext = createContext<AskReason | null>(null);

export function useReason(): AskReason {
    const ask = useContext(ReasonContext);
    if (!ask) throw new Error("useReason must be used inside ReasonProvider");
    return ask;
}

export function ReasonProvider({ children }: { children: React.ReactNode }) {
    const [request, setRequest] = useState<ReasonRequest | null>(null);
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");
    const resolver = useRef<((value: string | null) => void) | null>(null);

    const ask = useCallback<AskReason>((next) => {
        // A second request while one is open settles the first as cancelled
        resolver.current?.(null);
        setRequest(next);
        setReason("");
        setError("");
        return new Promise((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const settle = (value: string | null) => {
        resolver.current?.(value);
        resolver.current = null;
        setRequest(null);
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const text = reason.trim();
        if (text.length < MIN_REASON) {
            setError(`Write at least ${MIN_REASON} characters, so an auditor can follow the decision.`);
            return;
        }
        settle(text);
    };

    return (
        <ReasonContext.Provider value={ask}>
            {children}
            <DialogPrimitive.Root open={request !== null} onOpenChange={(open) => !open && settle(null)}>
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/45 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                    <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[60] w-[min(30rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-[var(--d-line-strong)] bg-card p-6 text-foreground shadow-[0_32px_80px_rgba(0,0,0,0.45)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                        {request && (
                            <form onSubmit={submit} className="flex flex-col gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex-1">
                                        <DialogPrimitive.Title className="text-lg font-semibold">{request.title}</DialogPrimitive.Title>
                                        <DialogPrimitive.Description className="mt-1 text-sm text-muted-foreground">
                                            {request.detail ?? "Say why. The reason is written to the audit log with your name."}
                                        </DialogPrimitive.Description>
                                    </div>
                                    <DialogPrimitive.Close aria-label="Cancel" className="flex size-9 items-center justify-center rounded-full outline-none hover:bg-[var(--d-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]">
                                        <X className="size-4" aria-hidden="true" />
                                    </DialogPrimitive.Close>
                                </div>
                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    Reason
                                    <textarea
                                        autoFocus
                                        rows={3}
                                        value={reason}
                                        onChange={(e) => {
                                            setReason(e.target.value);
                                            if (error) setError("");
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
                                        }}
                                        placeholder={request.placeholder ?? "e.g. Approved by the data owner for the Q4 close; ticket SEC-142"}
                                        aria-invalid={error !== ""}
                                        aria-describedby={error ? "reason-error" : undefined}
                                        className="resize-none rounded-xl border border-[var(--d-line-strong)] bg-background px-3 py-2.5 text-sm font-normal outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                                    />
                                </label>
                                {error && (
                                    <p id="reason-error" role="alert" className="-mt-2 text-sm text-[var(--d-bad-fg)]">
                                        {error}
                                    </p>
                                )}
                                <div className="flex items-center justify-end gap-2">
                                    <span className="mr-auto text-xs text-muted-foreground">Ctrl + Enter to confirm</span>
                                    <PillButton onClick={() => settle(null)}>Cancel</PillButton>
                                    <PillButton
                                        type="submit"
                                        variant="solid"
                                        className={cn(request.tone === "danger" && "border-[#C2412B] bg-[#C2412B] text-white hover:bg-[#A9361F]")}
                                    >
                                        {request.confirmLabel}
                                    </PillButton>
                                </div>
                            </form>
                        )}
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </ReasonContext.Provider>
    );
}
