import Image from "next/image";
import Link from "next/link";
import { companies } from "@/lib/companies";

export function TechnologiesGrid() {
  return (
    <div className="relative mt-8 w-full overflow-hidden">
      {/* Edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-background to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-background to-transparent sm:w-24" />

      <div className="group flex overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-10 pr-10 group-hover:[animation-play-state:paused] sm:gap-14 sm:pr-14">
          {[0, 1].map((set) => (
            <ul
              key={set}
              aria-hidden={set === 1}
              className="flex shrink-0 items-center gap-10 sm:gap-14"
            >
              {companies.map((company) => (
                <li key={`${set}-${company.id}`} className="shrink-0">
                  <Link
                    href={`/companies/${company.id}`}
                    aria-label={set === 0 ? company.name : undefined}
                    tabIndex={set === 0 ? 0 : -1}
                    title={company.name}
                    className="group/logo flex h-12 items-center justify-center outline-none"
                  >
                    <Image
                      src={`/companies/${company.logo}`}
                      alt={set === 0 ? company.name : ""}
                      width={140}
                      height={56}
                      className="max-h-7 w-auto max-w-28 object-contain opacity-60 grayscale transition-all duration-300 group-hover/logo:scale-105 group-hover/logo:opacity-100 group-hover/logo:grayscale-0 group-focus-visible/logo:opacity-100 group-focus-visible/logo:grayscale-0 sm:max-h-8 sm:max-w-36"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}