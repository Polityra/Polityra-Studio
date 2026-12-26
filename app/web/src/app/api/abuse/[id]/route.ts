import { NextRequest, NextResponse } from "next/server";
import { request, ApiError } from "@/lib/api/proxy";

/** Admin triage update for an abuse report. Requires an admin session. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const res = await request(`/api/abuse/${encodeURIComponent(id)}`, { method: "PATCH", body });
    return NextResponse.json(res);
  } catch (err) {
    const apiErr = err as ApiError;
    return NextResponse.json(
      { error: { code: apiErr.code, message: apiErr.message } },
      { status: apiErr.status || 500 },
    );
  }
}
