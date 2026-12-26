"use client";

import Link from "next/link";
import { CreditCard, Receipt } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Button } from "@/components/ui/button";
import { EmptyPanel, PageFrame, PRIMARY_PILL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";

export default function CustomerPaymentsPage() {
  const sessionUser = useSessionUser();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <div className="relative isolate min-h-screen w-full overflow-hidden">

        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>
        <div className="pt-20 sm:pt-24 lg:pt-28">
          <PageFrame eyebrow={t.dash.customerPayments.eyebrow} icon={CreditCard} title={t.dash.customerPayments.title} description={t.dash.customerPayments.description}>
            <EmptyPanel
              icon={Receipt}
              title={t.dash.customerPayments.emptyTitle}
              description={t.dash.customerPayments.emptyDescription}
              action={
                <Button asChild className={PRIMARY_PILL}>
                  <Link href={localizedHref("/billing", locale)}>{t.dash.customerPayments.viewPlans}</Link>
                </Button>
              }
              className="mx-auto max-w-3xl"
            />
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}
