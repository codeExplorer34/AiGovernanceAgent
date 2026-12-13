import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Container } from "../components/marketing/Section";
import { PageShell } from "../components/marketing/PageShell";
import { usePageMeta } from "../hooks/usePageMeta";
import { photo } from "../lib/photos";

const POPULAR = [
    { to: "/dashboard", path: "/dashboard", label: "Live demo" },
    { to: "/sandbox", path: "/sandbox", label: "Policy Playground" },
    { to: "/trust", path: "/trust", label: "Trust Center" },
    { to: "/contact", path: "/contact", label: "Tell us what broke" },
];

export function NotFoundPage() {
    const { pathname } = useLocation();
    usePageMeta({
        title: "Page not found",
        description: "This page doesn't exist. Everything SURO governs is one step away.",
        noIndex: true,
    });

    return (
        <PageShell>
            <section className="relative flex min-h-svh items-end overflow-hidden pb-20 pt-40 md:pb-28">
                <img
                    {...photo("dune-lone")}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-[50%_60%] opacity-80"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/20 to-background"
                />
                <Container className="relative">
                    <p className="font-mono text-[0.8125rem] tracking-[0.08em] text-ember-soft">404 · {pathname}</p>
                    <h1 className="mt-6 max-w-[56rem]">
                        This page isn't <span className="text-subtle">governed yet.</span>
                    </h1>
                    <p className="mt-6 max-w-[34rem] text-[1.125rem] text-[#d3dae3]">
                        The link may be old, or mistyped. Everything SURO governs is one step away.
                    </p>
                    <div className="mt-9 flex flex-wrap gap-3">
                        <Button asChild size="pill">
                            <Link to="/">Back to home</Link>
                        </Button>
                        <Button asChild size="pill" variant="outline" className="border-white/30 bg-background/40 backdrop-blur-sm">
                            <Link to="/sandbox">Try the Policy Playground</Link>
                        </Button>
                    </div>
                    <nav aria-label="Popular pages" className="mt-16">
                        <ul className="grid grid-cols-2 border-t border-white/[0.16] md:grid-cols-4">
                            {POPULAR.map((item) => (
                                <li key={item.to} className="pr-5 pt-5">
                                    <Link to={item.to} className="group block rounded-lg">
                                        <span className="block font-mono text-xs text-ember-soft">{item.path}</span>
                                        <span className="mt-1.5 block font-serif text-[1.375rem] transition-colors group-hover:text-ember-soft">
                                            {item.label}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </Container>
            </section>
        </PageShell>
    );
}
