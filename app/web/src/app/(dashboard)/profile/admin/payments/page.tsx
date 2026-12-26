"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems } from "@/components/layout/use-nav-items";
import { PageHeader } from "@/components/layout/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTexts } from "@/lib/i18n/provider";

const PAYMENTS = [
  { id: "pay_1", user: "pro@business.com", amount: "$19.00", date: "Oct 22, 2026" },
  { id: "pay_2", user: "free@example.com", amount: "$0.00", date: "Oct 20, 2026" },
];

export default function AdminPaymentsPage() {
  const t = useTexts();
  const sidebarItems = useAdminNavItems();

  return (
    <AppShell sidebarItems={sidebarItems} user={{ name: "Admin", email: "admin@cms.app" }}>
      <PageHeader title={t.dash.adminPayments.title} description={t.dash.adminPayments.description} />
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="shadow-panel"><CardContent className="p-6"><p className="text-sm text-muted">{t.dash.adminPayments.monthlyRevenue}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">$1,260</p></CardContent></Card>
        <Card className="shadow-panel"><CardContent className="p-6"><p className="text-sm text-muted">{t.dash.adminPayments.activeSubscriptions}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">56</p></CardContent></Card>
        <Card className="shadow-panel"><CardContent className="p-6"><p className="text-sm text-muted">{t.dash.adminPayments.avgPerUser}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">$22.50</p></CardContent></Card>
      </div>
      <Card className="shadow-panel">
        <CardHeader><CardTitle className="text-base">{t.dash.adminPayments.recentPayments}</CardTitle></CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas">
                <th className="px-6 py-3 text-left font-semibold text-ink">{t.dash.adminPayments.userHeader}</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">{t.dash.adminPayments.amountHeader}</th>
                <th className="px-6 py-3 text-left font-semibold text-ink hidden sm:table-cell">{t.dash.adminPayments.dateHeader}</th>
              </tr>
            </thead>
            <tbody>
              {PAYMENTS.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0">
                  <td className="px-6 py-4 text-ink">{p.user}</td>
                  <td className="px-6 py-4 font-medium text-ink/80">{p.amount}</td>
                  <td className="hidden px-6 py-4 text-muted sm:table-cell">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
