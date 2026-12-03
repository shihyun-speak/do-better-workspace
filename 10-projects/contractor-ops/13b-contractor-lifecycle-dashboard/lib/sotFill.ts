import { readRange, writeCell } from "./sheets";
import { canonicalName } from "./owners";
import { loadCombines } from "./aliases";
import { appendLog } from "./activityLog";

/**
 * Onboarding started -> SoT status "Onboarding" (Shihyun, 2026-11-26).
 * New SoT rows come in from the form with Status (col H) blank, so people
 * whose onboarding was already under way didn't show in the Roster's
 * Onboarding tab. When an onboarding checklist step is ticked, fill a BLANK
 * SoT status with "Onboarding". Never overwrites: if any SoT row for this
 * person already has a status, nothing is written.
 */
export async function fillBlankSotOnboarding(
  contractor: string,
  by: string,
): Promise<{ rowIndex: number; status: string } | null> {
  await loadCombines();
  const rows = await readRange("'[SoT] Contractor Tracker'!A2:H");
  const target = canonicalName(contractor);
  const mine = rows
    .map((row, i) => ({ rowIndex: i + 2, name: (row[0] || "").trim(), status: (row[7] || "").trim() }))
    .filter((r) => r.name && canonicalName(r.name) === target);
  if (!mine.length || mine.some((r) => r.status)) return null;
  const row = mine[0];
  // Re-check the exact row right before writing (rows can shift).
  const [probe] = await readRange(`'[SoT] Contractor Tracker'!A${row.rowIndex}:H${row.rowIndex}`);
  if (canonicalName(probe?.[0] || "") !== target || (probe?.[7] || "").trim()) return null;
  await writeCell(`'[SoT] Contractor Tracker'!H${row.rowIndex}`, "Onboarding");
  await appendLog([
    {
      automation: "SoT auto-sync",
      flow: "Contractor",
      trigger: `Dashboard (${by})`,
      person: row.name,
      action: "SoT status → Onboarding (blank, after first onboarding step ticked)",
      result: "OK",
      details: `Row ${row.rowIndex}`,
    },
  ]);
  return { rowIndex: row.rowIndex, status: "Onboarding" };
}
