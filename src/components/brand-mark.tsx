import Image from "next/image";

/**
 * Znak Monorise z repozytorium MonoriseAssets (`public/icons/monorise/monorise.svg`).
 */
type BrandMarkProps = {
  className?: string;
  /** Tekst alternatywny; bez niego znak jest dekoracyjny. */
  title?: string;
};

export function BrandMark({ className, title }: BrandMarkProps) {
  return (
    <Image
      src="/icons/monorise/monorise.svg"
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      width={128}
      height={128}
      unoptimized
      draggable={false}
      decoding="async"
      className={className}
    />
  );
}
