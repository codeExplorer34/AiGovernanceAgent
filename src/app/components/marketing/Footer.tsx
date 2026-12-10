import React from "react";
import { Link } from "react-router-dom";
import { Container } from "./Section";
import { Logo } from "./Logo";
import { CONTACT_EMAIL, FOOTER_LINKS, GITHUB_URL, LINKEDIN_URL } from "./site";

const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

const CONNECT_LINKS = [
    { href: LINKEDIN_URL, label: "LinkedIn" },
    { href: GITHUB_URL, label: "GitHub" },
    { href: `mailto:${CONTACT_EMAIL}`, label: "Email" },
];

export function Footer() {
    return (
        <footer className="bg-surface">
            <Container className="pb-10 pt-16 md:pt-24">
                <div className="flex flex-wrap justify-between gap-12">
                    <div className="max-w-[21rem] flex-[1_1_18rem]">
                        <Logo />
                        <p className="mt-4 text-[0.9375rem] text-muted-foreground">
                            The governance layer for enterprise AI. Visibility, enforcement and explainability in one place.
                        </p>
                    </div>

                    <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-10 text-[0.9375rem] sm:grid-cols-3 md:gap-x-20">
                        {FOOTER_LINKS.map((group) => (
                            <div key={group.title}>
                                <p className="mb-4 font-medium">{group.title}</p>
                                <ul className="flex flex-col gap-3">
                                    {group.links.map((link) => (
                                        <li key={link.to}>
                                            <Link to={link.to} className={linkClass}>
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                        <div>
                            <p className="mb-4 font-medium">Connect</p>
                            <ul className="flex flex-col gap-3">
                                {CONNECT_LINKS.map((link) => (
                                    <li key={link.label}>
                                        <a href={link.href} className={linkClass}>
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </nav>
                </div>
                <p className="mt-16 border-t border-border pt-8 text-[0.8125rem] text-subtle">© 2026 SURO</p>
            </Container>
        </footer>
    );
}
