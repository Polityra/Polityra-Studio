import type { Metadata } from "next";
import { Sora, Geist_Mono } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/provider";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/texts";
import { siteUrl } from "@/lib/seo";
import "./globals.css";


import { ConsoleWarning } from "@/components/other/ConsoleWarning";


const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Polityra Studio", template: "%s" },
};

/**
 * The locale is request-bound (cookie + Accept-Language), so every route in
 * this app renders per-request. Allow these routes to render dynamically
 * instead of insisting on instant/static prerenders.
 */
export const instant = false;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const texts = getDictionary(locale);

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${sora.variable} ${geistMono.variable}`}>
      <body>
        <ConsoleWarning />
        <LocaleProvider locale={locale} texts={texts}>
          <main>{children}</main>
        </LocaleProvider>
      </body>
    </html>
  );
}