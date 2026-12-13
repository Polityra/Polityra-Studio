import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import Image from "next/image";
/**
 * The Polityra symbol: a lime compass star behind a cobalt block.
 * Geometry is taken from the brand mark (1080px artboard, cropped to the glyph).
 */
export function PolityraMark({
  className = "h-8 w-8",
  star = "#d7f36a",
  body = "#4f5eff",
}: {
  className?: string;
  star?: string;
  body?: string;
}) {
  return (
    <Image
      src="/logo.png"
      alt="Polityra"
      width={32}
      height={32}
      className={className}
      priority
    />);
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
