"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function GlobalErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-danger-soft">
          <AlertTriangle className="h-8 w-8 text-danger" />
        </div>
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-ink">Something went wrong</h1>
        <p className="mb-6 text-muted">An error occurred while loading this page. Please try again.</p>
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </div>
    </div>
  );
}
