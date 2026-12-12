import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteKeywords, siteUrl } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Polityra Studio — Open-source AI website builder",
    template: "%s | Polityra Studio",
  },
  description:
    "Polityra Studio is an open-source, AI-powered website builder — a Lovable alternative you can own. Turn an idea into a real, editable website or application, and keep control of the source code under Apache-2.0.",
  keywords: [...siteKeywords],
  applicationName: "Polityra Studio",
  authors: [{ name: "Polityra", url: "https://github.com/Polityra" }],
  creator: "Polityra",
  publisher: "Polityra",
  category: "technology",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Polityra Studio",
    url: "/",
    title: "Polityra Studio — Open-source AI website builder",
    description:
      "An open-source Lovable alternative: build real, editable websites with AI and own the source code.",
    images: [
      {
        url: "/images/polityra-studio-banner.png",
        width: 3428,
        height: 946,
        alt: "Polityra Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};



export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
