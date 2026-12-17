export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return Response.json({
    eligible: process.env.VERCEL_ENV === "production" &&
      process.env.DISABLE_GUIDE_ADS !== "1" &&
      new URL(request.url).hostname === "paramini.tn" &&
      request.headers.get("x-vercel-ip-country") === "TN"
  }, { headers: { "Cache-Control": "private, no-store" } });
}
