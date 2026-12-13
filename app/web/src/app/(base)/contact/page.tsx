import Link from "next/link";
import { ArrowUpRight, BookOpen, GitBranch, ShieldAlert } from "lucide-react";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.contact);

const GH = "https://github.com/Polityra/Polityra-CMS";

const channels = [
  { icon: GitBranch, title: "Questions, bugs and ideas", text: "Open an issue in the Polityra Studio repository. It is the fastest way to reach the maintainers and the community.", label: "Open the issue tracker", href: `${GH}/issues`, external: true },
  { icon: BookOpen, title: "Setup and contributions", text: "The repository documents the current setup, development workflow and how to contribute.", label: "Read the contributing guide", href: `${GH}/blob/main/CONTRIBUTING.md`, external: true },
  { icon: ShieldAlert, title: "Security reports", text: "Follow the project's security policy and avoid posting sensitive details publicly.", label: "Read the security policy", href: `${GH}/blob/main/SECURITY.md`, external: true },
];

export default function ContactPage() {
  return (
    <>
      <PageIntro
        eyebrow="Contact"
        title="Talk to the people building it."
        description="There is no support inbox connected to this site, so we point you to the public channels instead of pretending to send a message."
      />
      <Container className="py-16 sm:py-24">
        <ul className="divide-y divide-line border-y border-line">
          {channels.map(({ icon: Icon, title, text, label, href, external }) => (
            <li key={title}>
              <Link
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                className="group grid gap-4 py-8 transition-colors sm:grid-cols-[56px_1fr_auto] sm:items-center sm:gap-8"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cobalt-50 text-cobalt">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-lg font-semibold tracking-tight">{title}</span>
                  <span className="mt-1 block max-w-xl text-[15px] leading-6 text-muted">{text}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cobalt group-hover:underline">
                  {label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted">Please never include passwords, API keys or other secrets in public discussions.</p>
      </Container>
    </>
  );
}
