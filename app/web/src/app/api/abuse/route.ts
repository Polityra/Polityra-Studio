import { NextRequest, NextResponse } from "next/server";
import { request, ApiError } from "@/lib/api/proxy";

/** Public abuse/illegal-content report intake (DSA Art. 16). No auth required. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const res = await request("/api/abuse", { method: "POST", body });
    return NextResponse.json(res, { status: 201 });
  } catch (err) {
    const apiErr = err as ApiError;
    return NextResponse.json(
      { error: { code: apiErr.code, message: apiErr.message } },
      { status: apiErr.status || 500 },
    );
  }
}
