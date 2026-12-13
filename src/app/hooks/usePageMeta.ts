import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const SITE_URL = "https://suro-governance.vercel.app";
const SITE_NAME = "SURO";
const DEFAULT_IMAGE = `${SITE_URL}/images/og-card.jpg`;

interface PageMeta {
    /** Page name, shown as "Title · SURO". Leave out on the home page. */
    title?: string;
    description: string;
    /** Keep search engines away, as on the 404 page */
    noIndex?: boolean;
}

function setMeta(attribute: "name" | "property", key: string, content: string): void {
    let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
    }
    tag.content = content;
}

function setCanonical(href: string): void {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
    }
    link.href = href;
}

/** Sets the tab title, description, canonical URL and share tags for the current route. */
export function usePageMeta({ title, description, noIndex = false }: PageMeta): void {
    const { pathname } = useLocation();

    useEffect(() => {
        const fullTitle = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} | Every AI decision, explained`;
        const url = `${SITE_URL}${pathname === "/" ? "" : pathname}`;

        document.title = fullTitle;
        setMeta("name", "description", description);
        setMeta("name", "robots", noIndex ? "noindex" : "index, follow");
        setMeta("property", "og:title", fullTitle);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", url);
        setMeta("property", "og:image", DEFAULT_IMAGE);
        setMeta("name", "twitter:title", fullTitle);
        setMeta("name", "twitter:description", description);
        setCanonical(url);
    }, [title, description, noIndex, pathname]);
}
