import Link from "next/link";
import { Container } from "@/components/marketing/primitives";
import { Logo } from "@/components/marketing/logo";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";

export async function Footer() {
  const t = await getTexts();
  const locale = await getLocale();
  const f = t.footer;

  return (
    <footer className="bg-ink text-white">
      <Container className="pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-xs">
            <Logo
              id="ovelora-mark-footer"
              ariaLabel={t.nav.homeAria}
              tone="dark"
            />
            <p className="mt-4 text-[15px] leading-6 text-white/60">{f.tagline}</p>
          </div>

          <nav aria-label={f.navLabel} className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {f.columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-white">{col.title}</h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={localizedHref(link.href, locale)}
                        className="text-sm text-white/60 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {f.legal.map((link) => (
              <li key={link.href}>
                <Link href={localizedHref(link.href, locale)} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}