import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Container } from "./Section";
import { CONTACT_EMAIL, FOOTER_LINKS, GITHUB_URL, LINKEDIN_URL } from "./site";
import { photo } from "../../lib/photos";

const linkClass = "link-draw text-[#c3cbd6] transition-colors hover:text-foreground";

const CONNECT_LINKS = [
    { href: LINKEDIN_URL, label: "LinkedIn" },
    { href: GITHUB_URL, label: "GitHub" },
    { href: `mailto:${CONTACT_EMAIL}`, label: "Email" },
];

interface FooterProps {
    /** Optional closing call to action, shown on the photo above the links */
    closing?: React.ReactNode;
}

export function Footer({ closing }: FooterProps) {
    return (
        <footer className="relative overflow-hidden">
            <img
                {...photo("hero-dusk-horizon")}
                alt=""
                loading="lazy"
                className={cn(
                    "absolute inset-0 h-full w-full object-cover opacity-70",
                    closing ? "object-[50%_72%]" : "object-[50%_60%]"
                )}
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-background via-background/35 to-background/80"
            />
            {closing && (
                <section aria-label="Get started" className="relative pt-28 md:pt-40">
                    <Container>{closing}</Container>
                </section>
            )}
            <Container className={closing ? "relative pb-16 pt-24 md:pt-32" : "relative pb-16 pt-48 md:pt-72"}>
                <div className="flex flex-wrap justify-between gap-x-12 gap-y-10 border-t border-white/[0.12] pt-7 text-sm">
                    <p className="text-[#c3cbd6]">© 2026 SURO</p>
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
