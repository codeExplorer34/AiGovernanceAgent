/**
 * First-visit intro state. Decided once when the app loads, so every component
 * agrees on whether the loading screen is playing.
 */

const SEEN_KEY = "suro-intro-seen";

function decideFirstVisit(): boolean {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try {
        return window.localStorage.getItem(SEEN_KEY) === null;
    } catch {
        // Without storage we can't remember the visit, so never show it rather than show it every time
        return false;
    }
}

let playing = decideFirstVisit();
const waiters = new Set<() => void>();

/** True while the loading screen covers the page */
export function isIntroPlaying(): boolean {
    return playing;
}

/** Remember the visit so the loading screen never shows again on this browser */
export function markIntroSeen(): void {
    try {
        window.localStorage.setItem(SEEN_KEY, new Date().toISOString());
    } catch {
        // Storage blocked: nothing to remember, and decideFirstVisit already skips the intro next time
    }
}

/** Called as the wipe starts revealing the site, so page entrances play in view */
export function releaseIntro(): void {
    playing = false;
    waiters.forEach((run) => run());
    waiters.clear();
}

/** Runs `run` once the site is being revealed, straight away if there is no intro. Returns a cancel function. */
export function afterIntro(run: () => void): () => void {
    if (!playing) {
        run();
        return () => undefined;
    }
    waiters.add(run);
    return () => {
        waiters.delete(run);
    };
}
