// Wie is er gekoppeld? Geeft naam, FTP en gewicht uit je Strava-profiel.
import { readSession, stravaGet, json, errorResponse } from "../lib/session.mjs";

export default async (req) => {
  if (!readSession(req)) return json({ connected: false });
  try {
    const { data, cookies } = await stravaGet(req, "/athlete");
    // Drempelhartslag schatten: ondergrens van hartslagzone 4 in Strava. Lukt dat niet, dan zonder.
    let lthr = null;
    try {
      const z = await stravaGet(req, "/athlete/zones");
      const hz = z.data && z.data.heart_rate && z.data.heart_rate.zones;
      if (Array.isArray(hz) && hz.length >= 4 && hz[3].min > 100) lthr = hz[3].min;
    } catch (e) { /* zones zijn optioneel */ }
    return json({
      connected: true,
      id: data.id,
      firstname: data.firstname || "",
      ftp: typeof data.ftp === "number" ? data.ftp : null,
      weight: typeof data.weight === "number" ? data.weight : null,
      lthr: lthr
    }, 200, cookies);
  } catch (e) {
    if (e.status === 401) return json({ connected: false, error: e.message }, 200, e.cookies || []);
    return errorResponse(e);
  }
};

export const config = { path: "/api/me" };
