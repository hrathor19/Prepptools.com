import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimitByIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * The visitor's IP and approximate location, from the geolocation headers
 * Vercel adds to every request. No third-party lookup service is called, so
 * there are no usage limits or commercial-use terms to worry about, and the
 * IP never leaves our infrastructure.
 *
 * Docs: https://vercel.com/docs/headers/request-headers
 */
const header = (req: NextRequest, name: string) => {
  const v = req.headers.get(name);
  if (!v) return null;
  try {
    return decodeURIComponent(v); // city names are URL-encoded (e.g. "S%C3%A3o%20Paulo")
  } catch {
    return v;
  }
};

const countryName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export async function GET(req: NextRequest) {
  // Cheap now (no upstream call), but keep a ceiling against scripted abuse.
  if (!rateLimitByIp(req, "ip-lookup", 30, 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const ip = getClientIp(req);
  const countryCode = header(req, "x-vercel-ip-country");

  // Local development / non-Vercel hosting: no geolocation headers.
  if (!countryCode) {
    return NextResponse.json({
      ip,
      location: null,
      note: "Location details are available on the live site (they come from Vercel's network).",
    });
  }

  // Number(null) is 0, so only parse coordinates that are actually present.
  const coord = (name: string) => {
    const v = header(req, name);
    const n = v === null || v.trim() === "" ? NaN : Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const lat = coord("x-vercel-ip-latitude");
  const lon = coord("x-vercel-ip-longitude");

  return NextResponse.json(
    {
      ip,
      location: {
        country: countryName(countryCode),
        countryCode,
        region: header(req, "x-vercel-ip-country-region"), // ISO 3166-2 code, e.g. "MH"
        city: header(req, "x-vercel-ip-city"),
        postalCode: header(req, "x-vercel-ip-postal-code"),
        timezone: header(req, "x-vercel-ip-timezone"),
        latitude: lat,
        longitude: lon,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
