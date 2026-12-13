export default function LoadingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <div className="text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-line border-t-cobalt" />
        <p className="mt-4 text-sm text-muted">Loading your workspace…</p>
      </div>
    </div>
  );
}
