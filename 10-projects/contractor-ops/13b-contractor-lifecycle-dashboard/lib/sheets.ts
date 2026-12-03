import { getAccessToken } from "./auth";

const SPREADSHEET_ID =
  process.env.SPREADSHEET_ID || "1besywcuvNA8Je93GJrQdJa1im3clma_iRAGZUwRgPgM";

// Batched reads (2026-11-26): Google allows 60 read requests per minute, and
// one hub load used to make ~12 (one per range) every 30s per open tab, so
// two or three tabs hit 429s. loadAll() now prefetches every range it needs
// in ONE batchGet request; readRange() calls in the same load reuse it.
// Prefetched values live only a few seconds and any write clears them, so
// the "always fresh" rule below still holds.
const PREFETCH_TTL_MS = 4_000;
const prefetched = new Map<string, { at: number; rows: Promise<string[][]> }>();

export function clearPrefetched() {
  prefetched.clear();
}

export function prefetchRanges(ranges: string[]): Promise<void> {
  const uniq = [...new Set(ranges)];
  const all = (async () => {
    const token = await getAccessToken("read");
    const qs = uniq.map((r) => `ranges=${encodeURIComponent(r)}`).join("&");
    const url =
      `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values:batchGet?` +
      `${qs}&valueRenderOption=FORMATTED_VALUE`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Sheets API error for batch read: ${res.status} ${await res.text()}`);
    }
    const data = (await res.json()) as { valueRanges?: { values?: string[][] }[] };
    return (data.valueRanges || []).map((v) => v.values || []);
  })();
  const at = Date.now();
  uniq.forEach((r, i) => prefetched.set(r, { at, rows: all.then((v) => v[i] || []) }));
  // Callers read through readRange; a failed batch falls back to single reads there.
  return all.then(() => undefined, () => undefined);
}

export async function readRange(rangeStr: string): Promise<string[][]> {
  const hit = prefetched.get(rangeStr);
  if (hit && Date.now() - hit.at < PREFETCH_TTL_MS) {
    try {
      return await hit.rows;
    } catch {
      prefetched.delete(rangeStr);
    }
  }
  const token = await getAccessToken("read");
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/` +
    `${encodeURIComponent(rangeStr)}?valueRenderOption=FORMATTED_VALUE`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    // Always fresh (2026-11-10): people edit the Sheet directly, and a 60s
    // cache made Open items / Roster lag behind it. Also keeps the write
    // route's name-vs-row probe honest.
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(
      `Sheets API error for ${rangeStr}: ${res.status} ${await res.text()}`,
    );
  }
  const data = (await res.json()) as { values?: string[][] };
  return data.values || [];
}

export async function writeCell(rangeStr: string, value: string): Promise<void> {
  const token = await getAccessToken("write");
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/` +
    `${encodeURIComponent(rangeStr)}?valueInputOption=USER_ENTERED`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: [[value]] }),
  });
  clearPrefetched();
  if (!res.ok) {
    throw new Error(
      `Sheets write error for ${rangeStr}: ${res.status} ${await res.text()}`,
    );
  }
}
