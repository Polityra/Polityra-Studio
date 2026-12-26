"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems } from "@/components/layout/use-nav-items";
import { PageHeader } from "@/components/layout/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTexts } from "@/lib/i18n/provider";

export default function AdminSettingsPage() {
  const t = useTexts();
  const sidebarItems = useAdminNavItems();

  return (
    <AppShell sidebarItems={sidebarItems} user={{ name: "Admin", email: "admin@cms.app" }}>
      <PageHeader title={t.dash.adminSettings.title} description={t.dash.adminSettings.description} />
      <div className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader><CardTitle className="text-base">{t.dash.adminSettings.emailTitle}</CardTitle></CardHeader>
          <CardContent>
            <CardDescription>{t.dash.adminSettings.emailDescription}</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{t.dash.adminSettings.aiTitle}</CardTitle></CardHeader>
          <CardContent>
            <CardDescription>{t.dash.adminSettings.aiDescription}</CardDescription>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
