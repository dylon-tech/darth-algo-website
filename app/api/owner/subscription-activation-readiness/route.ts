import { ownerSessionFromRequest, privateHeaders } from "../../../lib/business-os/owner-session";
import { subscriptionActivationReadiness } from "../../../lib/subscription-activation-readiness";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
const headers = { ...privateHeaders, Vary: "Cookie" };

export async function GET(request: Request) {
  if (!ownerSessionFromRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  }
  try {
    const evidence = await subscriptionActivationReadiness();
    return Response.json(evidence, { status: evidence.status === "unavailable" ? 503 : 200, headers });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
}
