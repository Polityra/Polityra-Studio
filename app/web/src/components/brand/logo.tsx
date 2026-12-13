import Link from "next/link";
import { cn } from "@/lib/utils/cn";

/**
 * The Polityra symbol: a lime compass star behind a cobalt block.
 * Geometry is taken from the brand mark (1080px artboard, cropped to the glyph).
 */
export function PolityraMark({
  className,
  star = "#d7f36a",
  body = "#4f5eff",
}: {
  className?: string;
  star?: string;
  body?: string;
}) {
  return (
    <svg
      viewBox="276 276 528 528"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill={star}
        d="M540 284 L600 540 L540 797 L480 540 Z M284 540 L540 480 L797 540 L540 600 Z"
      />
      <path fill={body} d="M378 418 L540 398 L702 418 L702 661 L540 682 L378 661 Z" />
    </svg>
  );
}

export function Logo({
  href = "/",
  tone = "light",
  className,
  markClassName,
  onClick,
  showWordmark = true,
}: {
  href?: string | null;
  /** "light" = on a light background (ink wordmark), "dark" = on dark (white wordmark). */
  tone?: "light" | "dark";
  className?: string;
  markClassName?: string;
  onClick?: () => void;
  showWordmark?: boolean;
}) {
  const content = (
    <>
      <PolityraMark className={markClassName} />
      {showWordmark && (
        <span
          className={cn(
            "text-[15px] font-semibold uppercase tracking-[0.14em]",
            tone === "dark" ? "text-white" : "text-ink",
          )}
        >
          Polityra
        </span>
      )}
    </>
  );

  const classes = cn("inline-flex items-center gap-2.5", className);

  if (href === null) return <span className={classes}>{content}</span>;

  return (
    <Link href={href} onClick={onClick} aria-label="Polityra Studio home" className={classes}>
      {content}
    </Link>
  );
}
