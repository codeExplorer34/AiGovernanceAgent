import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { useGovernance } from "../../governance-context";
import { SUGGESTIONS, answer, type AssistantAction, type AssistantAnswer } from "./answer";

interface Turn {
    id: number;
    question: string;
    reply: AssistantAnswer;
}

interface AssistantBarProps {
    onAction: (action: AssistantAction) => void;
}

/**
 * The ember "Ask SURO" pill fixed to the bottom of every dashboard view. Questions open a
 * conversation panel above it; answers come only from the dashboard's own data.
 */
export function AssistantBar({ onAction }: AssistantBarProps) {
    const { events, policies, shadowAI, controlAuditLogs, metrics } = useGovernance();
    const [question, setQuestion] = useState("");
    const [turns, setTurns] = useState<Turn[]>([]);
    const [open, setOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const logRef = useRef<HTMLDivElement>(null);
    const panelId = useId();

    useEffect(() => {
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    }, [turns, open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const ask = (text: string) => {
        const q = text.trim();
        if (!q) return;
        const reply = answer(q, { events, policies, shadowAI, controlAuditLogs, metrics });
        setTurns((prev) => [...prev, { id: prev.length + 1, question: q, reply }]);
        setQuestion("");
        setOpen(true);
    };

    const runAction = (action: AssistantAction) => {
        setOpen(false);
        onAction(action);
    };

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {open && (
                <section
                    id={panelId}
                    aria-label="SURO assistant"
                    className="pointer-events-auto flex max-h-[min(30rem,62vh)] w-full max-w-[720px] flex-col overflow-hidden rounded-[28px] border border-[var(--d-line-strong)] bg-card text-foreground shadow-[0_24px_64px_rgba(0,0,0,0.35)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
                >
                    <header className="flex items-center gap-3 border-b border-[var(--d-line)] px-5 py-3">
                        <span className="flex size-8 items-center justify-center rounded-full bg-[#D9622B] text-white">
                            <Sparkles className="size-4" aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                            <p className="text-sm font-semibold">Ask SURO</p>
                            <p className="text-xs text-muted-foreground">Answers come from this dashboard's data only.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close the assistant"
                            className="flex size-9 items-center justify-center rounded-full outline-none hover:bg-[var(--d-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </header>
                    <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
                        {turns.map((turn) => (
                            <article key={turn.id} className="space-y-2.5">
                                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2 text-sm text-background">{turn.question}</p>
                                <div className="max-w-[92%] space-y-2 text-sm leading-relaxed">
                                    <p>{turn.reply.text}</p>
                                    {turn.reply.points && turn.reply.points.length > 0 && (
                                        <ul className="space-y-1 border-l-2 border-[#E98A52] pl-3 text-[0.8125rem] text-[var(--d-text-2)]">
                                            {turn.reply.points.map((point) => (
                                                <li key={point}>{point}</li>
                                            ))}
                                        </ul>
                                    )}
                                    {turn.reply.actions && (
                                        <div className="flex flex-wrap gap-2 pt-0.5">
                                            {turn.reply.actions.map((action) => (
                                                <button
                                                    key={action.label}
                                                    type="button"
                                                    onClick={() => runAction(action)}
                                                    className="h-8 rounded-full border border-[var(--d-line-strong)] px-3 text-[0.8125rem] font-medium outline-none hover:bg-[var(--d-surface)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                                                >
                                                    {action.label} →
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                    <div className="flex gap-2 overflow-x-auto border-t border-[var(--d-line)] px-5 py-2.5 [scrollbar-width:none]">
                        {SUGGESTIONS.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => ask(s)}
                                className="h-8 shrink-0 rounded-full bg-[var(--d-surface)] px-3 text-xs text-[var(--d-text-2)] outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </section>
            )}

            <form
                role="search"
                aria-label="Ask SURO about this dashboard"
                onSubmit={(event) => {
                    event.preventDefault();
                    ask(question);
                }}
                className="pointer-events-auto flex w-full max-w-[720px] items-center gap-2 rounded-full bg-[#D9622B] p-1.5 pl-5 text-white shadow-[0_12px_40px_rgba(217,98,43,0.45)]"
            >
                <Sparkles className="size-[18px] shrink-0" aria-hidden="true" />
                <input
                    ref={inputRef}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    onFocus={() => turns.length > 0 && setOpen(true)}
                    placeholder="Ask SURO about requests, policies, tools or reviews"
                    aria-label="Ask SURO a question"
                    aria-controls={open ? panelId : undefined}
                    aria-expanded={open}
                    className="suro-bare-input h-11 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-white outline-none placeholder:text-white/80"
                />
                {turns.length > 0 && !open && (
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="h-9 shrink-0 rounded-full px-3 text-xs font-medium text-white/90 outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white max-sm:hidden"
                    >
                        Show answers
                    </button>
                )}
                <button
                    type="submit"
                    aria-label="Ask"
                    disabled={!question.trim()}
                    className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#15171B] outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#D9622B]",
                        !question.trim() && "opacity-70"
                    )}
                >
                    <ArrowUp className="size-[18px]" aria-hidden="true" />
                </button>
            </form>
        </div>
    );
}
