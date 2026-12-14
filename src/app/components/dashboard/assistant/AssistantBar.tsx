import React, { useEffect, useId, useRef, useState } from "react";
import { Mic, MessageSquarePlus, Paperclip, Send, Sparkles, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { useGovernance } from "../../governance-context";
import { useSecurity } from "../../security-context";
import { SUGGESTIONS, answer, type AssistantAction, type AssistantAnswer } from "./answer";

interface Turn {
    id: number;
    question: string;
    reply: AssistantAnswer;
}

interface AssistantBarProps {
    onAction: (action: AssistantAction) => void;
    /** What's open on screen, offered as context to attach, such as the selected event */
    context?: { label: string; ref: string } | null;
}

interface SpeechRecognitionLike {
    lang: string;
    interimResults: boolean;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
}

/** The browser's own speech recognition, where it exists */
function speechRecognition(): (new () => SpeechRecognitionLike) | null {
    if (typeof window === "undefined") return null;
    const w = window as unknown as Record<string, unknown>;
    return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => SpeechRecognitionLike) | null;
}

const DOCK_BUTTON =
    "flex size-11 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/85 outline-none transition-colors hover:bg-white/[0.16] hover:text-white focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-[18px]";

/**
 * The ember "Ask SURO" pill fixed to the bottom of every dashboard view. Questions open a
 * conversation panel above it; answers come only from the dashboard's own data.
 */
export function AssistantBar({ onAction, context }: AssistantBarProps) {
    const { events, policies, shadowAI, controlAuditLogs, metrics } = useGovernance();
    const { mcpServers, vendors, deletions } = useSecurity();
    const [attached, setAttached] = useState<{ label: string; ref: string } | null>(null);
    const [listening, setListening] = useState(false);
    const recognizer = useRef<SpeechRecognitionLike | null>(null);
    const Speech = speechRecognition();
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
        // An attached item answers "this" questions: "is this safe?" about the selected event
        const withContext = attached && !q.toLowerCase().includes(attached.ref.toLowerCase()) ? `${q} ${attached.ref}` : q;
        const reply = answer(withContext, { events, policies, shadowAI, controlAuditLogs, metrics, mcpServers, vendors, deletions });
        setTurns((prev) => [...prev, { id: prev.length + 1, question: q, reply }]);
        setQuestion("");
        setOpen(true);
    };

    const listen = () => {
        if (!Speech) return;
        if (listening) {
            recognizer.current?.stop();
            return;
        }
        const rec = new Speech();
        rec.lang = "en-US";
        rec.interimResults = true;
        rec.onresult = (event) => {
            const text = Array.from(event.results)
                .map((r) => r[0].transcript)
                .join("");
            setQuestion(text);
        };
        rec.onend = () => {
            setListening(false);
            inputRef.current?.focus();
        };
        recognizer.current = rec;
        setListening(true);
        rec.start();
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
                    className="pointer-events-auto flex max-h-[min(30rem,62vh)] w-full max-w-[760px] flex-col overflow-hidden rounded-[28px] border border-[var(--d-line-strong)] bg-card text-foreground shadow-[0_24px_64px_rgba(0,0,0,0.35)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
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

            {attached && (
                <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#15171B] py-1 pl-3 pr-1 text-xs text-white shadow-lg">
                    <Paperclip className="size-3.5" aria-hidden="true" />
                    Asking about <span className="font-mono">{attached.label}</span>
                    <button type="button" onClick={() => setAttached(null)} aria-label="Remove attached context" className="flex size-6 items-center justify-center rounded-full hover:bg-white/15">
                        <X className="size-3.5" aria-hidden="true" />
                    </button>
                </div>
            )}
            <div className="pointer-events-auto flex w-full max-w-[760px] items-center gap-1.5 rounded-full bg-[#15171B] p-1.5 shadow-[0_16px_48px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
                <button
                    type="button"
                    onClick={() => {
                        setTurns([]);
                        setOpen(false);
                        setAttached(null);
                        inputRef.current?.focus();
                    }}
                    aria-label="New conversation"
                    title="New conversation"
                    className={cn(DOCK_BUTTON, "max-sm:hidden")}
                >
                    <MessageSquarePlus aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => context && setAttached(context)}
                    disabled={!context}
                    aria-label={context ? `Attach ${context.label} to your question` : "Select an item to attach it"}
                    title={context ? `Attach ${context.label}` : "Select an item to attach it"}
                    className={cn(DOCK_BUTTON, "max-sm:hidden")}
                >
                    <Paperclip aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={listen}
                    disabled={!Speech}
                    aria-pressed={listening}
                    aria-label={Speech ? (listening ? "Stop listening" : "Ask by voice") : "Voice input isn't available in this browser"}
                    title={Speech ? "Ask by voice (uses your browser's speech recognition)" : "Voice input isn't available in this browser"}
                    className={cn(DOCK_BUTTON, listening && "bg-[#D9622B] text-white hover:bg-[#D9622B]")}
                >
                    <Mic aria-hidden="true" />
                </button>
                <form
                    role="search"
                    aria-label="Ask SURO about this dashboard"
                    onSubmit={(event) => {
                        event.preventDefault();
                        ask(question);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-[#C9561F] py-1 pl-4 pr-1 text-white"
                >
                    <Sparkles className="size-[18px] shrink-0" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        onFocus={() => turns.length > 0 && setOpen(true)}
                        placeholder={listening ? "Listening…" : "Ask SURO about requests, MCP servers, vendors or reviews"}
                        aria-label="Ask SURO a question"
                        aria-controls={open ? panelId : undefined}
                        aria-expanded={open}
                        className="suro-bare-input h-10 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-white outline-none placeholder:text-white/80"
                    />
                    {turns.length > 0 && !open && (
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="h-9 shrink-0 rounded-full px-3 text-xs font-medium text-white/90 outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white max-md:hidden"
                        >
                            Show answers
                        </button>
                    )}
                    <button
                        type="submit"
                        aria-label="Ask"
                        disabled={!question.trim()}
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#15171B] text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60"
                    >
                        <Send className="size-4" aria-hidden="true" />
                    </button>
                </form>
            </div>
        </div>
    );
}
