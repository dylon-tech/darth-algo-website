import { acquisitionLabels } from "./acquisition-policy";
import { captureCampaign } from "./campaign-attribution";

type WalkthroughPath = "/start" | "/products/swing";
type Params = Record<string, string | string[] | undefined>;
const first = (value: Params[string]) => Array.isArray(value) ? value[0] : value;

export function walkthroughHref(path: WalkthroughPath, params: Params) {
  const query = new URLSearchParams({
    utm_source: first(params.utm_source) || first(params.source) || "",
    utm_campaign: first(params.utm_campaign) || first(params.campaign) || "",
    utm_content: first(params.utm_content) || "",
  });
  // Match the existing client attribution grammar, and forward only labels the
  // acquisition policy already recognizes. Do not replace unrelated campaigns.
  const observed = captureCampaign(query.toString(), null);
  if (!observed) return path;
  const safe = acquisitionLabels(observed);
  if (safe.source === "unknown" || safe.campaign === "unregistered") return path;
  const forwarded = new URLSearchParams({ source: safe.source, campaign: safe.campaign });
  if (safe.content && safe.content !== "unregistered") forwarded.set("utm_content", safe.content);
  return `${path}?${forwarded}`;
}
