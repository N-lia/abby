import Image from "next/image";
import { cutouts, photos, type PhotoKey } from "@/data/photos";
import { isStudio } from "@/lib/style";

/**
 * Fills a `.photo` frame with a sample photo from Wikimedia Commons
 * (credits on /credits). The frame keeps its ratio, so nothing shifts as it loads.
 */
export function ProductPhoto({
  photo,
  alt = "",
  sizes,
  label = false,
  priority = false,
  className = "",
  cutout = isStudio,
}: {
  photo: PhotoKey;
  /** Leave empty when a nearby link or heading already names the product. */
  alt?: string;
  /** Rendered width, e.g. "(min-width: 1024px) 25vw, 50vw". */
  sizes: string;
  label?: boolean;
  priority?: boolean;
  className?: string;
  /** Use the cut-out version where there is one (default in style 3). */
  cutout?: boolean;
}) {
  const cut = cutout ? cutouts[photo] : undefined;
  return (
    <>
      <Image
        src={cut ?? photos[photo].src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={cut ? "empty" : "blur"}
        className={`${cut ? "object-contain p-[9%] drop-shadow-[0_18px_22px_rgb(17_22_19/0.16)]" : "object-cover"} ${className}`}
      />
      {label && <span className="badge bg-paper absolute bottom-3 left-3 text-xs">[sample photo]</span>}
    </>
  );
}
