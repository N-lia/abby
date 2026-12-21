import Image from "next/image";
import { photos, type PhotoKey } from "@/data/photos";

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
}: {
  photo: PhotoKey;
  /** Leave empty when a nearby link or heading already names the product. */
  alt?: string;
  /** Rendered width, e.g. "(min-width: 1024px) 25vw, 50vw". */
  sizes: string;
  label?: boolean;
  priority?: boolean;
  className?: string;
}) {
  return (
    <>
      <Image
        src={photos[photo].src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        className={`object-cover ${className}`}
      />
      {label && <span className="badge bg-paper absolute bottom-3 left-3 text-xs">[sample photo]</span>}
    </>
  );
}
