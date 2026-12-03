import { appendLog, readLog } from "./activityLog";
import { normName, setCombinedNames } from "./owners";

/**
 * Profile combines (Shihyun, 2026-11-26): "Wai Lam Chan (Will)" on an
 * extension form is the same person as "Wai Lam Chan" in the SoT. A combine
 * is saved as a row in the POps Automation Log (Log tab), never in the
 * contractor Sheet, which stays the source of truth. Latest row per name
 * wins, so "Separate" undoes a combine and the log keeps the history.
 *
 * Row: automation "Profile combine" | flow "Contractor" | trigger
 * "Dashboard (<email>)" | person = name kept | action (readable) | OK |
 * details = JSON {"op":"combine"|"separate","from":"<other name>","into":"<name kept>"}
 */

export const COMBINE_AUTOMATION = "Profile combine";

type Op = { op: "combine" | "separate"; from: string; into: string };

const key = normName;

let cache: { at: number; map: Record<string, string> } | null = null;
let inflight: Promise<Record<string, string>> | null = null;
// Combines only change through /api/combine, which updates this cache
// directly, so a long TTL is fine (other instances catch up within it).
const TTL_MS = 120_000;

/** variant -> name kept (lowercased). Also pushes the map into canonicalName. */
export async function loadCombines(force = false): Promise<Record<string, string>> {
  if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.map;
  if (!force && inflight) return inflight;
  inflight = (async () => {
    try {
      const rows = (await readLog(100_000)).filter((r) => r.automation === COMBINE_AUTOMATION);
      const map: Record<string, string> = {};
      // readLog is newest first; replay oldest first so the latest row wins.
      for (const r of rows.reverse()) {
        let op: Op;
        try {
          op = JSON.parse(r.details) as Op;
        } catch {
          continue;
        }
        if (!op?.from || !op?.into) continue;
        if (op.op === "combine") map[key(op.from)] = key(op.into);
        else if (op.op === "separate") delete map[key(op.from)];
      }
      cache = { at: Date.now(), map };
      setCombinedNames(map);
      return map;
    } catch (err) {
      // Never break a page load over this: keep the last good map.
      console.error("Combine read failed:", err);
      return cache?.map || {};
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export async function saveCombine(op: Op, by: string): Promise<Record<string, string>> {
  await appendLog([
    {
      automation: COMBINE_AUTOMATION,
      flow: "Contractor",
      trigger: `Dashboard (${by})`,
      person: op.into,
      action:
        op.op === "combine"
          ? `Combined "${op.from}" into this profile`
          : `Separated "${op.from}" from this profile`,
      result: "OK",
      details: JSON.stringify(op),
    },
  ], { strict: true });
  // Update the cache in place instead of re-reading the log (saves a read).
  const map = { ...(await loadCombines()) };
  if (op.op === "combine") map[key(op.from)] = key(op.into);
  else delete map[key(op.from)];
  cache = { at: Date.now(), map };
  setCombinedNames(map);
  return map;
}
