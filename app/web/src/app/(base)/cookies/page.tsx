import { LegalDocument, type LegalSection } from "@/components/marketing/legal-document";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.cookies);

const sections: LegalSection[] = [
  {
    title: "Cookies depend on the deployment",
    paragraphs: ["Polityra Studio is open-source software and can be deployed with different authentication, hosting, and analytics configurations. The operator of the instance you use determines which cookies or similar browser storage are set and how they are used."],
  },
  {
    title: "Check the instance you use",
    paragraphs: ["For a hosted service, consult the operator's cookie and privacy information. If you self-host, review your deployment configuration and the cookies set by any integrations you enable."],
  },
  {
    title: "Browser controls",
    paragraphs: ["Most browsers let you review, block, or remove cookies. Blocking cookies or site storage may affect sign-in and other features, depending on how the instance is configured."],
  },
];

export default function Page() {
  return (
    <LegalDocument
      eyebrow='Project policy'
      title='Cookie policy'
      updated='November 12, 2026'
      intro='There is no single cookie configuration for every Polityra Studio deployment. This overview explains what to check for the specific instance you use.'
      sections={sections}
      footerLink={{ href: '/privacy', label: 'Read the privacy policy' }}
    />
  );
}
