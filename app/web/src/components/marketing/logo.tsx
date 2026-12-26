import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { Sora } from "next/font/google";

const sora = Sora({
  subsets: ["latin"],
  display: "swap",
});

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/img/symbol.png"
      alt="Polityra"
      width={600}
      height={600}
      quality={100}
      sizes="220px"
      className={cn("h-8 w-auto object-contain", className)}
      priority
    />
  );
}

/**
 * Polityra logo.
 * Symbol on the left, Sora wordmark on the right.
 */
export function Logo({
  href = "/",
  className,
  markClassName,
  showWordmark = true,
  tone = "light",
  onClick,
  ariaLabel = "Polityra",
  id,
}: {
  href?: string | null;
  tone?: "light" | "dark";
  className?: string;
  markClassName?: string;
  showWordmark?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  id?: string;
}) {
  const content = (
    <>
      <Image
        src="/img/symbol.png"
        alt=""
        width={600}
        height={600}
        sizes="220px"
        className={cn("h-6 w-auto object-contain", markClassName)}
        priority
      />

      {showWordmark && (
        <span
          className={cn(
            sora.className,
            "text-sm font-semibold uppercase tracking-[0.12em]",
            tone === "dark" ? "text-white" : "text-ink",
          )}
        >
          Polityra
        </span>
      )}
    </>
  );

  const classes = cn(
    "inline-flex items-center gap-1.5",
    className
  );

  if (href === null) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link
      id={id}
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={classes}
    >
      {content}
    </Link>
  );
}