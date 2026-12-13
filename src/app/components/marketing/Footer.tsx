import React from "react";
import { Link } from "react-router-dom";
import { Container } from "./Section";
import { CONTACT_EMAIL, FOOTER_LINKS, GITHUB_URL, LINKEDIN_URL } from "./site";

const linkClass = "rounded-sm text-muted-foreground transition-colors hover:text-foreground";

const CONNECT_LINKS = [
    { href: LINKEDIN_URL, label: "LinkedIn" },
    { href: GITHUB_URL, label: "GitHub" },
    { href: `mailto:${CONTACT_EMAIL}`, label: "Email" },
];

export function Footer() {
    return (
        <footer>
            <Container className="pb-16">
                <div className="flex flex-wrap justify-between gap-x-12 gap-y-10 border-t border-white/[0.12] pt-7 text-sm">
                    <p className="text-muted-foreground">© 2026 SURO</p>
                    <nav aria-label="Footer" className="flex flex-wrap gap-x-12 gap-y-8">
                        {FOOTER_LINKS.map((group) => (
                            <div key={group.title}>
                                <p className="mb-2 text-foreground">{group.title}</p>
                                <ul className="flex flex-col gap-2">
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
                            <p className="mb-2 text-foreground">Connect</p>
                            <ul className="flex flex-col gap-2">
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
            </Container>
        </footer>
    );
}
