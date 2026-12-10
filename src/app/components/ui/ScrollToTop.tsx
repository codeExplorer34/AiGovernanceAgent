import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useScrollControls } from "./SmoothScrollProvider";

/** Starts each new page at the top, unless the link points at a section. */
export function ScrollToTop(): null {
    const { pathname, hash } = useLocation();
    const { scrollTo } = useScrollControls();

    useEffect(() => {
        if (!hash) scrollTo(0, { immediate: true });
        // Only a page change resets the scroll, not clearing a hash on the same page
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    return null;
}
