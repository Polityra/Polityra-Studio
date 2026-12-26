"use client";

import { Check, CreditCard, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Badge } from "@/components/ui/badge";
import { PageFrame, PANEL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";
import { useLocale, useTexts } from "@/lib/i18n/provider";

export default function BillingPage() {
  const sessionUser = useSessionUser();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();

  const plans = [
    {
      name: t.dash.billing.freePlan,
      price: 0,
      features: t.dash.billing.freeFeatures,
      current: true,
    },
    {
      name: t.dash.billing.proPlanMonthly,
      price: 19,
      features: t.dash.billing.proFeatures,
      current: false,
      highlighted: true,
    },
  ];

  const paymentHistory = [
    {
      id: "pay_1",
      description: t.dash.billing.freePlan,
      amount: new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "USD",
      }).format(0),
      date: "Oct 1, 2026",
      status: t.dash.billing.succeeded,
    },
    {
      id: "pay_2",
      description: t.dash.billing.proPlanMonthly,
      amount: new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "USD",
      }).format(19),
      date: "Sep 1, 2026",
      status: t.dash.billing.succeeded,
    },
  ];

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

          <PageFrame
            eyebrow={t.dash.billing.eyebrow}
            icon={CreditCard}
            title={t.dash.billing.title}
            description={t.dash.billing.description}
          >
            <div className="rounded-[28px] border border-black/[0.06] bg-white p-5 text-gray-950 shadow-sm sm:p-8 lg:p-10">
              <section
                aria-label={t.dash.billing.plansAria}
                className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2"
              >
                {plans.map((plan) => {
                  const dark = plan.highlighted;

                  return (
                    <div
                      key={plan.name}
                      className={`relative isolate flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 ${dark
                          ? "hero-atmosphere-dark text-white shadow-composer"
                          : "border border-gray-200 bg-white text-gray-950 shadow-sm"
                        }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                          {plan.name}
                          {dark && (
                            <Zap className="h-4 w-4 text-lime" aria-hidden="true" />
                          )}
                        </h2>
                        {plan.current && (
                          <Badge variant="default">{t.dash.billing.current}</Badge>
                        )}
                      </div>

                      <p className="mt-4 flex items-baseline gap-1.5">
                        <span className="text-5xl font-semibold tracking-[-0.04em]">
                          ${plan.price}
                        </span>
                        <span className={`text-sm ${dark ? "text-white/65" : "text-gray-500"}`}>
                          {plan.price === 0
                            ? t.dash.billing.forever
                            : t.dash.billing.perMonth}
                        </span>
                      </p>

                      <ul className="mt-7 space-y-3">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className={`flex items-center gap-3 text-[15px] ${dark ? "text-white/85" : "text-gray-700"
                              }`}
                          >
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
                <h2 className="mb-4 text-xl font-semibold tracking-tight text-gray-950">
                  {t.dash.billing.paymentHistory}
                </h2>

                <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-[11px] uppercase tracking-[0.14em] text-gray-500">
                        <th className="px-6 py-4 text-left font-semibold">
                          {t.dash.billing.descriptionHeader}
                        </th>
                        <th className="px-6 py-4 text-left font-semibold">
                          {t.dash.billing.amountHeader}
                        </th>
                        <th className="hidden px-6 py-4 text-left font-semibold sm:table-cell">
                          {t.dash.billing.dateHeader}
                        </th>
                        <th className="px-6 py-4 text-left font-semibold">
                          {t.dash.billing.statusHeader}
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {paymentHistory.map((payment) => (
                        <tr
                          key={payment.id}
                          className="border-b border-gray-100 last:border-0"
                        >
                          <td className="px-6 py-4 font-medium text-gray-950">
                            {payment.description}
                          </td>
                          <td className="px-6 py-4 tabular-nums text-gray-700">
                            {payment.amount}
                          </td>
                          <td className="hidden px-6 py-4 text-gray-500 sm:table-cell">
                            {payment.date}
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="success">{payment.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}
