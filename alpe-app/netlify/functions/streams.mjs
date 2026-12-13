// Vermogensverdeling van één rit: seconden per 10 W, zonder freewheelen.
// De app rekent daar zelf de zones uit met je actuele FTP.
// Met ?mw=<watt> ook het meetblok: gemiddelde hartslag van minuut 6 tot 11 (het blok van 6 minuten op vast vermogen,
// zonder de eerste minuut waarin de hartslag nog stijgt), en of het vermogen daar ook echt rond mw lag.
import { stravaGet, json, errorResponse } from "../lib/session.mjs";

export default async (req) => {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "";
  const mw = Math.max(0, parseInt(u.searchParams.get("mw") || "0", 10) || 0);
  if (!/^\d+$/.test(id)) return json({ error: "Ongeldig activiteit-id." }, 400);
  try {
    const { data, cookies } = await stravaGet(req, `/activities/${id}/streams?keys=watts,time,heartrate&key_by_type=true`);
    const w = data.watts && data.watts.data;
    const t = data.time && data.time.data;
    if (!Array.isArray(w) || !w.length) return json({ id, watts: false }, 200, cookies);
    const buckets = {};
    let pedaling = 0, coasting = 0;
    for (let i = 0; i < w.length; i++) {
      let dt = t && i > 0 ? t[i] - t[i - 1] : 1;
      if (!(dt > 0) || dt > 5) dt = 1; // pauzes niet meetellen
      const p = w[i] || 0;
      if (p < 10) { coasting += dt; continue; }
      const b = Math.floor(p / 10);
      buckets[b] = (buckets[b] || 0) + dt;
      pedaling += dt;
    }
    let measure = null;
    const hr = data.heartrate && data.heartrate.data;
    if (mw && Array.isArray(hr) && hr.length && t) {
      let n = 0, hs = 0, ws = 0;
      for (let i = 0; i < t.length; i++) {
        if (t[i] < 360 || t[i] >= 660) continue;
        if (hr[i] > 0) { hs += hr[i]; ws += w[i] || 0; n++; }
      }
      if (n >= 200) {
        const avgW = ws / n;
        measure = { hr: Math.round(hs / n * 10) / 10, w: Math.round(avgW), target: mw, ok: Math.abs(avgW - mw) <= mw * 0.08 };
      } else measure = { ok: false, reason: "te weinig data" };
    } else if (mw) measure = { ok: false, reason: "geen hartslag" };
    return json({ id, watts: true, size: 10, buckets, pedaling, coasting, measure }, 200, cookies);
  } catch (e) {
    return errorResponse(e);
  }
};

export const config = { path: "/api/streams" };
