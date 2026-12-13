import { LegalDocument, type LegalSection } from "@/components/marketing/legal-document";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.terms);

const sections: LegalSection[] = [
  {
    title: "Open-source license",
    paragraphs: [
      "The Polityra Studio source code is distributed under the Apache License 2.0. That license governs use of the code; it does not by itself define the terms of a separately hosted service.",
    ],
  },
  {
    title: "Using an instance",
    paragraphs: [
      "If you use a hosted instance, its operator may set additional terms, account requirements, availability limits, and privacy practices. Review the terms presented by that operator.",
      "If you run the software yourself, you are responsible for operating your deployment and complying with applicable laws and third-party service terms.",
    ],
  },
  {
    title: "Your projects and generated content",
    paragraphs: [
      "You are responsible for the prompts, source material, and other content you provide, and for reviewing generated output before using or publishing it. Make sure you have the rights and permissions needed for your use.",
      "AI providers, hosting services, and other integrations are configured by the instance operator and may have separate terms.",
    ],
  },
  {
    title: "Availability and development",
    paragraphs: [
      "Polityra Studio is under active development. Features may change, be incomplete, or be unavailable in a particular build. Do not rely on roadmap items or assume that a hosted service, deployment workflow, or service-level commitment is provided by the open-source project.",
    ],
  },
];

export default function Page() {
  return (
    <LegalDocument
      eyebrow='Project terms'
      title='Terms of service'
      updated='November 12, 2026'
      intro='These terms describe the open-source project at a high level. They do not replace terms set by the operator of a separately hosted instance.'
      sections={sections}
      footerLink={{ href: '/pricing', label: 'Read about the open-source project' }}
    />
  );
}
