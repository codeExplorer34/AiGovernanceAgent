import { useCallback, useEffect, useRef, type RefObject } from "react";

const FRAME_COUNT = 163;
/** Phones load every third frame; the movement still reads and the download is a third of the size */
const MOBILE_STEP = 3;
const MOBILE_WIDTH = 768;
const PRELOAD_MARGIN = "150% 0px";

const frameUrl = (index: number): string => `/motion/stack/${String(index + 1).padStart(3, "0")}.webp`;

/** Loads the frames as the canvas comes near and returns a function that draws the one at `progress` (0 to 1). */
export function useFrameSequence(canvasRef: RefObject<HTMLCanvasElement | null>): (progress: number) => void {
    const framesRef = useRef<HTMLImageElement[]>([]);
    const progressRef = useRef(0);

    const draw = useCallback(
        (progress: number) => {
            progressRef.current = progress;
            const canvas = canvasRef.current;
            const context = canvas?.getContext("2d");
            const frames = framesRef.current;
            if (!canvas || !context || frames.length === 0) return;

            // Fall back to the nearest earlier frame while the rest are still loading
            let index = Math.round(progress * (frames.length - 1));
            while (index > 0 && !(frames[index].complete && frames[index].naturalWidth)) index -= 1;
            const frame = frames[index];
            if (!frame.complete || !frame.naturalWidth) return;

            const scale = Math.max(canvas.width / frame.naturalWidth, canvas.height / frame.naturalHeight);
            const width = frame.naturalWidth * scale;
            const height = frame.naturalHeight * scale;
            context.drawImage(frame, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
        },
        [canvasRef]
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const load = () => {
            const step = window.innerWidth < MOBILE_WIDTH ? MOBILE_STEP : 1;
            framesRef.current = Array.from({ length: Math.ceil(FRAME_COUNT / step) }, (_, position) => {
                const image = new Image();
                image.decoding = "async";
                image.onload = () => draw(progressRef.current);
                image.src = frameUrl(position * step);
                return image;
            });
        };

        const visibility = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                visibility.disconnect();
                load();
            },
            { rootMargin: PRELOAD_MARGIN }
        );
        visibility.observe(canvas);

        const size = new ResizeObserver(() => {
            const ratio = Math.min(window.devicePixelRatio, 1.5);
            canvas.width = Math.round(canvas.clientWidth * ratio);
            canvas.height = Math.round(canvas.clientHeight * ratio);
            draw(progressRef.current);
        });
        size.observe(canvas);

        return () => {
            visibility.disconnect();
            size.disconnect();
            framesRef.current.forEach((image) => {
                image.onload = null;
            });
        };
    }, [canvasRef, draw]);

    return draw;
}
