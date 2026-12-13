import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Button } from "../../ui/button";
import { CONTACT_EMAIL } from "../site";
import {
    EMPTY_DETAILS,
    GOVERN_OPTIONS,
    REGULATION_OPTIONS,
    TEAM_SIZES,
    TIMING_OPTIONS,
    WALKTHROUGH_STEPS,
    openEmailDraft,
    validateStep,
    type ContactDetails,
    type ContactIntent,
    type FieldErrors,
} from "./contactRequest";

const INTENTS: readonly { id: ContactIntent; label: string; short: string }[] = [
    { id: "walkthrough", label: "Book a walkthrough", short: "Walkthrough" },
    { id: "question", label: "Ask a question", short: "Question" },
];

type Status = "editing" | "drafted";

/** A frosted card with two paths: a three-step walkthrough request, or a one-step question. */
export function ContactForm() {
    const [intent, setIntent] = useState<ContactIntent>("walkthrough");
    const [step, setStep] = useState(0);
    const [details, setDetails] = useState<ContactDetails>(EMPTY_DETAILS);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [status, setStatus] = useState<Status>("editing");
    const headingRef = useRef<HTMLHeadingElement>(null);
    const firstRender = useRef(true);

    const stepCount = intent === "walkthrough" ? WALKTHROUGH_STEPS.length : 1;
    const isLast = step === stepCount - 1;

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        headingRef.current?.focus();
    }, [step, intent, status]);

    const update = <K extends keyof ContactDetails>(key: K, value: ContactDetails[K]) => {
        setDetails((previous) => ({ ...previous, [key]: value }));
        setErrors((previous) => ({ ...previous, [key]: undefined }));
    };

    const switchIntent = (next: ContactIntent) => {
        setIntent(next);
        setStep(0);
        setErrors({});
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const found = validateStep(intent, step, details);
        setErrors(found);
        if (Object.keys(found).length > 0) return;
        if (!isLast) {
            setStep(step + 1);
            return;
        }
        openEmailDraft(intent, details);
        setStatus("drafted");
    };

    if (status === "drafted") {
        return (
            <GlassCard>
                <div className="flex size-12 items-center justify-center rounded-full bg-ember/20 text-ember-soft">
                    <Check className="size-6" strokeWidth={1.75} />
                </div>
                <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-[1.75rem] outline-none">
                    Your email is written.
                </h3>
                <p className="mt-3 text-[#d3dae3]">
                    It should now be open in your email app, addressed to {CONTACT_EMAIL}. Give it a read and press send. We reply within two
                    working days.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Button size="pill" onClick={() => openEmailDraft(intent, details)}>
                        Open the email again
                    </Button>
                    <Button
                        variant="ghost"
                        size="pill"
                        className="border border-white/20 hover:bg-white/10"
                        onClick={() => {
                            setDetails(EMPTY_DETAILS);
                            setStep(0);
                            setStatus("editing");
                        }}
                    >
                        Start over
                    </Button>
                </div>
            </GlassCard>
        );
    }

    const stepTitle = intent === "walkthrough" ? WALKTHROUGH_STEPS[step] : "Your question";

    return (
        <GlassCard>
            <div role="group" aria-label="What do you need?" className="grid grid-cols-2 gap-1 rounded-full border border-white/[0.12] bg-black/20 p-1">
                {INTENTS.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        aria-pressed={intent === option.id}
                        onClick={() => switchIntent(option.id)}
                        className={cn(
                            "h-10 rounded-full px-3 text-sm font-medium transition-colors",
                            intent === option.id ? "bg-foreground text-background" : "text-[#d3dae3] hover:bg-white/[0.08]"
                        )}
                    >
                        <span className="sm:hidden">{option.short}</span>
                        <span className="max-sm:hidden">{option.label}</span>
                    </button>
                ))}
            </div>

            <form noValidate onSubmit={handleSubmit} className="mt-8">
                {intent === "walkthrough" && (
                    <div className="flex gap-1.5" aria-hidden="true">
                        {WALKTHROUGH_STEPS.map((name, index) => (
                            <span key={name} className={cn("h-1 flex-1 rounded-full transition-colors", index <= step ? "bg-ember-soft" : "bg-white/15")} />
                        ))}
                    </div>
                )}
                <p className="mt-4 font-mono text-xs text-muted-foreground">
                    {intent === "walkthrough" ? `Step ${step + 1} of ${stepCount}` : "One step"}
                </p>
                <h3 ref={headingRef} tabIndex={-1} className="mt-1.5 text-[1.5rem] outline-none">
                    {stepTitle}
                </h3>

                <div className="mt-6 grid gap-5">
                    {(intent === "question" || step === 0) && (
                        <TextField label="Your name" value={details.name} error={errors.name} autoComplete="name" onChange={(v) => update("name", v)} />
                    )}
                    {intent === "walkthrough" && step === 0 && (
                        <div className="grid gap-5 sm:grid-cols-2">
                            <TextField
                                label="Company or project"
                                value={details.company}
                                error={errors.company}
                                autoComplete="organization"
                                onChange={(v) => update("company", v)}
                            />
                            <TextField label="Role" optional value={details.role} autoComplete="organization-title" onChange={(v) => update("role", v)} />
                        </div>
                    )}
                    {intent === "walkthrough" && step === 1 && (
                        <>
                            <ChipGroup label="What do you want to govern?" options={GOVERN_OPTIONS} value={details.govern} error={errors.govern} multiple onChange={(v) => update("govern", v)} />
                            <ChipGroup label="Team size" optional options={TEAM_SIZES} value={details.teamSize ? [details.teamSize] : []} onChange={(v) => update("teamSize", v[0] ?? "")} />
                            <ChipGroup label="Regulations you answer to" optional options={REGULATION_OPTIONS} value={details.regulations} multiple onChange={(v) => update("regulations", v)} />
                        </>
                    )}
                    {intent === "walkthrough" && step === 2 && (
                        <ChipGroup label="When would a walkthrough suit you?" options={TIMING_OPTIONS} value={details.timing ? [details.timing] : []} error={errors.timing} onChange={(v) => update("timing", v[0] ?? "")} />
                    )}
                    {(intent === "question" || step === 2) && (
                        <TextField
                            label={intent === "question" ? "Your question" : "Anything we should know?"}
                            optional={intent === "walkthrough"}
                            multiline
                            value={details.message}
                            error={errors.message}
                            onChange={(v) => update("message", v)}
                        />
                    )}
                </div>

                <div className="mt-8 flex items-center justify-between gap-3">
                    {step > 0 ? (
                        <Button type="button" variant="ghost" size="pill" className="hover:bg-white/10" onClick={() => setStep(step - 1)}>
                            <ArrowLeft strokeWidth={1.5} /> Back
                        </Button>
                    ) : (
                        <span className="text-xs text-muted-foreground">Opens in your email app, ready to send.</span>
                    )}
                    <Button type="submit" size="pill">
                        {isLast ? "Write my email" : "Continue"}
                        {!isLast && <ArrowRight strokeWidth={1.5} />}
                    </Button>
                </div>
            </form>
        </GlassCard>
    );
}

function GlassCard({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-[1.75rem] border border-white/[0.16] bg-white/[0.07] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:p-9">
            {children}
        </div>
    );
}

const fieldClass =
    "w-full rounded-xl border border-white/[0.14] bg-black/25 px-4 text-[0.9375rem] text-foreground placeholder:text-subtle transition-colors hover:border-white/25 focus-visible:border-ember-soft/70";

interface TextFieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    optional?: boolean;
    multiline?: boolean;
    type?: string;
    autoComplete?: string;
}

function TextField({ label, value, onChange, error, optional, multiline, type = "text", autoComplete }: TextFieldProps) {
    const id = useId();
    const errorId = `${id}-error`;
    const shared = {
        id,
        value,
        autoComplete,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
    };
    return (
        <div>
            <FieldLabel htmlFor={id} label={label} optional={optional} />
            {multiline ? (
                <textarea {...shared} rows={4} onChange={(e) => onChange(e.target.value)} className={cn(fieldClass, "resize-y py-3", error && "border-[#f0898c]/70")} />
            ) : (
                <input {...shared} type={type} onChange={(e) => onChange(e.target.value)} className={cn(fieldClass, "h-12", error && "border-[#f0898c]/70")} />
            )}
            <FieldError id={errorId} error={error} />
        </div>
    );
}

interface ChipGroupProps {
    label: string;
    options: readonly string[];
    value: readonly string[];
    onChange: (value: string[]) => void;
    multiple?: boolean;
    optional?: boolean;
    error?: string;
}

function ChipGroup({ label, options, value, onChange, multiple, optional, error }: ChipGroupProps) {
    const id = useId();
    const toggle = (option: string) => {
        if (!multiple) return onChange(value.includes(option) ? [] : [option]);
        onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
    };
    return (
        <fieldset aria-describedby={error ? `${id}-error` : undefined}>
            <legend className="mb-2.5 text-sm text-[#d3dae3]">
                {label} {optional && <span className="text-subtle">(optional)</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
                {options.map((option) => {
                    const on = value.includes(option);
                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(option)}
                            className={cn(
                                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
                                on ? "border-ember-soft/70 bg-ember/20 text-[#fff2e8]" : "border-white/[0.16] bg-black/20 text-[#d3dae3] hover:border-white/30"
                            )}
                        >
                            {on && <Check className="size-3.5" strokeWidth={2} />}
                            {option}
                        </button>
                    );
                })}
            </div>
            <FieldError id={`${id}-error`} error={error} />
        </fieldset>
    );
}

function FieldLabel({ htmlFor, label, optional }: { htmlFor: string; label: string; optional?: boolean }) {
    return (
        <label htmlFor={htmlFor} className="mb-2 block text-sm text-[#d3dae3]">
            {label} {optional && <span className="text-subtle">(optional)</span>}
        </label>
    );
}

function FieldError({ id, error }: { id: string; error?: string }) {
    if (!error) return null;
    return (
        <p id={id} className="mt-1.5 text-[0.8125rem] text-[#f0898c]">
            {error}
        </p>
    );
}
