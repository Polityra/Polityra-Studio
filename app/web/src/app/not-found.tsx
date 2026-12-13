import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, FileSearch } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6 text-ink">
      <div className="max-w-md text-center">
        <p className="mb-4 text-5xl font-semibold tracking-tight text-line-strong">404</p>
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-ink">Page not found</h1>
        <p className="mb-8 text-sm leading-6 text-muted">This address may have changed, or the page may no longer be available.</p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/">
            <Button variant="default" className="gap-2"><Home className="h-4 w-4" /> Go home</Button>
          </Link>
          <Link href="/projects">
            <Button variant="outline" className="gap-2"><FileSearch className="h-4 w-4" /> Projects</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
