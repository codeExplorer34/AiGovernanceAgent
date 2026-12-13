/** The site's photos, each saved as WebP at 768 px and up to 1600 px wide in /images/redesign. */
const PHOTOS = {
    "hero-dusk-horizon": { width: 1376, height: 768 },
    "bento-canyon-dusk": { width: 896, height: 1200 },
    "dusk-valley-card": { width: 1376, height: 768 },
    "dune-arch": { width: 1600, height: 900 },
    "dune-lone": { width: 1600, height: 900 },
    "dune-pair": { width: 1600, height: 900 },
} as const;

export type PhotoName = keyof typeof PHOTOS;

export interface PhotoSource {
    src: string;
    srcSet: string;
    sizes: string;
    width: number;
    height: number;
}

/** Image attributes for a photo; the browser picks the smaller file on phones. */
export function photo(name: PhotoName, sizes = "100vw"): PhotoSource {
    const base = `/images/redesign/${name}`;
    return {
        src: `${base}-1600.webp`,
        srcSet: `${base}-768.webp 768w, ${base}-1600.webp ${PHOTOS[name].width}w`,
        sizes,
        ...PHOTOS[name],
    };
}
