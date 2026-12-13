import React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export interface DashSelectOption<T extends string> {
    value: T;
    label: string;
}

interface DashSelectProps<T extends string> {
    label: string;
    value: T;
    options: readonly DashSelectOption<T>[];
    onChange: (value: T) => void;
    /** "pill" sits in toolbars; "field" matches form inputs */
    look?: "pill" | "field";
    className?: string;
    id?: string;
}

/** The dashboard's dropdown: Radix Select dressed in the pill tokens, so it matches in light and dark mode. */
export function DashSelect<T extends string>({ label, value, options, onChange, look = "pill", className, id }: DashSelectProps<T>) {
    return (
        <SelectPrimitive.Root value={value} onValueChange={(next) => onChange(next as T)}>
            <SelectPrimitive.Trigger
                id={id}
                aria-label={label}
                className={cn(
                    "inline-flex h-10 items-center justify-between gap-2 border border-[var(--d-line-strong)] bg-card text-sm text-foreground outline-none transition-colors",
                    "hover:bg-[var(--d-surface)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)] data-[state=open]:bg-[var(--d-surface)]",
                    look === "pill" ? "rounded-full pl-4 pr-3" : "h-11 w-full rounded-xl bg-background px-3.5",
                    className
                )}
            >
                <SelectPrimitive.Value />
                <SelectPrimitive.Icon>
                    <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    position="popper"
                    sideOffset={6}
                    className="z-50 max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-[var(--d-line-strong)] bg-card p-1 text-foreground shadow-[0_16px_40px_rgba(0,0,0,0.28)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
                >
                    <SelectPrimitive.Viewport>
                        {options.map((option) => (
                            <SelectPrimitive.Item
                                key={option.value}
                                value={option.value}
                                className="relative flex h-9 cursor-pointer select-none items-center rounded-xl pl-8 pr-3 text-sm outline-none data-[highlighted]:bg-[var(--d-hover)] data-[state=checked]:font-medium"
                            >
                                <SelectPrimitive.ItemIndicator className="absolute left-2.5">
                                    <Check className="size-4 text-[var(--d-ember-text)]" aria-hidden="true" />
                                </SelectPrimitive.ItemIndicator>
                                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
    );
}
