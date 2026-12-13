"use client";

import { Check, CreditCard, Zap } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { PageFrame, PANEL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

const PLANS = [
  { name: "Free", price: 0, features: ["1 project", "5 generations/mo", "Platform subdomain", "Basic templates"], current: true },
  { name: "Pro", price: 19, features: ["Unlimited projects", "50 generations/mo", "Custom domains with TLS", "Export source code", "Priority support"], current: false, highlighted: true },
];

const PAYMENT_HISTORY = [
  { id: "pay_1", description: "Free Plan", amount: "$0.00", date: "Oct 1, 2026", status: "succeeded" },
  { id: "pay_2", description: "Pro Plan - Monthly", amount: "$19.00", date: "Sep 1, 2026", status: "succeeded" },
];

export default function BillingPage() {
  const sessionUser = useSessionUser();

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <PageFrame
        eyebrow="Plans and payments"
        icon={CreditCard}
        title="Billing"
        description="Manage your subscription and view payment history."
      >
        <section aria-label="Plans" className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
          {PLANS.map((plan) => {
            const dark = plan.highlighted;

            return (
              <div
                key={plan.name}
                className={`relative isolate flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 ${
                  dark ? "hero-atmosphere-dark text-white shadow-composer" : "border border-line bg-surface text-ink shadow-panel"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                    {plan.name}
                    {dark && <Zap className="h-4 w-4 text-lime" aria-hidden="true" />}
                  </h2>
                  {plan.current && <Badge variant="default">Current</Badge>}
                </div>

                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-5xl font-semibold tracking-[-0.04em]">${plan.price}</span>
                  <span className={`text-sm ${dark ? "text-white/65" : "text-muted"}`}>
                    {plan.price === 0 ? "forever" : "/month"}
                  </span>
                </p>

                <ul className="mt-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className={`flex items-center gap-3 text-[15px] ${dark ? "text-white/85" : "text-ink/80"}`}>
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-ink">Payment history</h2>
          <div className={`${PANEL} overflow-x-auto`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-6 py-4 text-left font-semibold">Description</th>
                  <th className="px-6 py-4 text-left font-semibold">Amount</th>
                  <th className="hidden px-6 py-4 text-left font-semibold sm:table-cell">Date</th>
                  <th className="px-6 py-4 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {PAYMENT_HISTORY.map((payment) => (
                  <tr key={payment.id} className="border-b border-line last:border-0">
                    <td className="px-6 py-4 font-medium text-ink">{payment.description}</td>
                    <td className="px-6 py-4 tabular-nums text-ink/80">{payment.amount}</td>
                    <td className="hidden px-6 py-4 text-muted sm:table-cell">{payment.date}</td>
                    <td className="px-6 py-4">
                      <Badge variant="success">{payment.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </PageFrame>
    </AppShell>
  );
}
