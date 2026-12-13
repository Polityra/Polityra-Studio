"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/types";
import { Switch } from "@/components/ui/switch";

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
  const [annual, setAnnual] = useState(false);

  return (
    <AppShell sidebarItems={sidebarItems} user={{ name: "Demo User", email: "demo@example.com" }}>
      <PageHeader title="Billing" description="Manage your subscription and view payment history." />

      {/* Plan selector */}
      <div className="mb-8">
        <h3 className="mb-4 text-sm font-semibold tracking-tight text-ink">Current plan</h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PLANS.map((plan) => (
            <Card key={plan.name} className={plan.highlighted ? "border-cobalt/40 shadow-panel" : "shadow-panel"}>
              <CardContent className="p-6">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <CardDescription>{plan.price === 0 ? "Forever free" : `$${plan.price}${annual ? "/year" : "/month"}`}</CardDescription>
                  </div>
                  {plan.current && <Badge variant="default">Current</Badge>}
                </div>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-ink/80"><Check className="h-4 w-4 shrink-0 text-ok" />{f}</li>
                  ))}
                </ul>
                {!plan.current && plan.price > 0 && (
                  <div className="mt-6">
                    <Switch checked={annual} onCheckedChange={setAnnual} />
                    <span className="ml-2 text-xs text-muted">{annual ? "Billed annually" : "Billed monthly"}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment history */}
      <div>
        <h3 className="mb-4 text-sm font-semibold tracking-tight text-ink">Payment history</h3>
        <Card className="overflow-hidden shadow-panel">
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <th className="px-6 py-3 text-left font-semibold text-ink">Description</th>
                  <th className="px-6 py-3 text-left font-semibold text-ink">Amount</th>
                  <th className="hidden px-6 py-3 text-left font-semibold text-ink sm:table-cell">Date</th>
                  <th className="px-6 py-3 text-left font-semibold text-ink">Status</th>
                </tr>
              </thead>
              <tbody>
                {PAYMENT_HISTORY.map((payment) => (
                  <tr key={payment.id} className="border-b border-line/60 last:border-0">
                    <td className="px-6 py-4 text-ink">{payment.description}</td>
                    <td className="px-6 py-4 font-medium text-ink/80">{payment.amount}</td>
                    <td className="hidden px-6 py-4 text-muted sm:table-cell">{payment.date}</td>
                    <td className="px-6 py-4"><Badge variant="success">{payment.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
