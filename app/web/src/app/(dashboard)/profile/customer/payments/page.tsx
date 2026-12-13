"use client";

import Link from "next/link";
import { CreditCard, Receipt } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyPanel, PageFrame, PRIMARY_PILL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

export default function CustomerPaymentsPage() {
  const sessionUser = useSessionUser();

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <PageFrame eyebrow="Your transactions" icon={CreditCard} title="Payment history" description="View your past transactions.">
        <EmptyPanel
          icon={Receipt}
          title="No payment history"
          description="No payment history available. You are currently on the Free plan."
          action={
            <Button asChild className={PRIMARY_PILL}>
              <Link href="/billing">View plans</Link>
            </Button>
          }
          className="mx-auto max-w-3xl"
        />
      </PageFrame>
    </AppShell>
  );
}
