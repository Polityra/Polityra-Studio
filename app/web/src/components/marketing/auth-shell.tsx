import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";

/** Shared frame for login and signup: quiet canvas, soft cobalt/lime light, one white card. */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-canvas px-5 py-8 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[55%] opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 50% 110%, rgb(79 94 255 / 0.5), transparent 70%), radial-gradient(ellipse 40% 50% at 8% 105%, rgb(215 243 106 / 0.6), transparent 70%)",
        }}
      />
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Logo />
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-[420px]">
          <div className="rounded-3xl border border-line bg-surface p-7 shadow-panel sm:p-9">
            <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em]">{title}</h1>
            <p className="mt-2 text-[15px] leading-6 text-muted">{description}</p>
            <div className="mt-7">{children}</div>
          </div>
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </div>
    </main>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-5 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-6 text-danger">
      {message}
    </div>
  );
}

export function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
