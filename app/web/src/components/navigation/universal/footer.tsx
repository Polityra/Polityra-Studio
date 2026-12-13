import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { footerColumns } from "./site-links";

export function Footer() {
  return (
    <footer className="bg-night text-white">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.2fr_3fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-5 max-w-[16rem] text-sm leading-6 text-white/60">
              Build it. Own it. An open-source studio for turning ideas into real, editable websites.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h2 className="text-[13px] font-medium text-white">{column.title}</h2>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noreferrer" : undefined}
                        className="text-[13px] text-white/60 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Polityra · Released under the Apache License 2.0</p>
          <p>Polityra Studio is an open-source project in active development.</p>
        </div>
      </div>
    </footer>
  );
}
