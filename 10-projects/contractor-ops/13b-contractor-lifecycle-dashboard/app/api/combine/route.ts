import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { loadCombines, saveCombine } from "@/lib/aliases";
import { canonicalName, normName } from "@/lib/owners";

export const dynamic = "force-dynamic";

// Profile combines (2026-11-26). Writes only to the POps Automation Log,
// never the contractor Sheet. Session-gated by middleware like every other
// /api route.
export async function POST(req: Request) {
  let body: { op?: string; from?: string; into?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const op = body.op === "separate" ? "separate" : body.op === "combine" ? "combine" : null;
  const from = (body.from || "").trim();
  const into = (body.into || "").trim();
  if (!op || !from || !into) {
    return NextResponse.json({ error: "Missing op, from or into" }, { status: 400 });
  }
  const current = await loadCombines();
  if (op === "combine") {
    if (canonicalName(from) === canonicalName(into)) {
      return NextResponse.json({ error: `${from} and ${into} are already one profile` }, { status: 400 });
    }
  } else if (!current[normName(from)]) {
    return NextResponse.json({ error: `${from} isn't combined with another profile` }, { status: 400 });
  }
  const session = await auth();
  try {
    const aliases = await saveCombine({ op, from, into }, session?.user?.email || "unknown");
    return NextResponse.json({ ok: true, aliases });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
