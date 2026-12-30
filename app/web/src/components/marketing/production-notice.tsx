import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";

export async function ProductionNotice({
  banner,
  linkLabel,
}: {
  banner: string;
  linkLabel: string;
}) {
  const locale = await getLocale();
  const t = await getTexts();

  return (
    <aside
      aria-label={t.productionNotice.aria}
      className="border-b border-line"
    >
      <Container className="flex flex-col items-center justify-center gap-1 py-2 text-center sm:flex-row sm:gap-2">
        <p className="text-[11px] leading-tight text-subtle">
          {banner}
        </p>

        <Link
          href={localizedHref("/about", locale)}
          className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-ink hover:text-accent"
        >
          {linkLabel}
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </Container>
    </aside>
  );
}