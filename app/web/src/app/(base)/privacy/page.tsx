import { LegalDocument, type LegalSection } from "@/components/marketing/legal-document";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.privacy);

const sections: LegalSection[] = [
  {
    title: "Each deployment has its own operator",
    paragraphs: [
      "Polityra Studio is open-source software that can be run in different environments. The operator of the instance you use determines what information is collected, where it is stored, how long it is retained, and how to make a privacy request.",
      "If you use a hosted instance, consult the privacy information provided by that service's operator. If you self-host, review your own deployment, database, logs, and configured services.",
    ],
  },
  {
    title: "Information processed by the application",
    paragraphs: [
      "Depending on the features you use and the deployment configuration, the application may process account details, project information, prompts, generated files, and technical data needed to operate the service.",
      "AI prompts may be sent to the provider configured by the deployment. Review that provider's terms and privacy practices before including personal information or confidential material in a prompt.",
    ],
  },
  {
    title: "Questions and privacy requests",
    paragraphs: [
      "Contact the operator of the specific instance you use for questions, access or deletion requests, or details about retention. The Polityra organization does not control independently hosted deployments.",
    ],
  },
];

export default function Page() {
  return (
    <LegalDocument
      eyebrow='Project policy'
      title='Privacy policy'
      updated='November 12, 2026'
      intro="Polityra Studio is open-source software. This overview explains why privacy practices depend on the particular deployment you use; it cannot replace an instance operator's privacy notice."
      sections={sections}
      footerLink={{ href: '/contact', label: 'Find project contact channels' }}
    />
  );
}
