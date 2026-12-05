import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const route = readFileSync(new URL("../app/api/telegram/webhook/route.ts", import.meta.url), "utf8");

test("Pro and Lifetime buttons lead to the pages that explain access availability", () => {
  assert.ok(route.includes('const SITE_URL = "https://www.darthalgo.com"'));
  assert.ok(route.includes('pro: `${SITE_URL}/products/pro`'));
  assert.ok(route.includes('lifetime: `${SITE_URL}/#lifetime-plan`'));
  for (const plan of ["pro", "lifetime"]) {
    const menu = route.split("const plansKeyboard:")[1].split("function getToken")[0];
    assert.ok(menu.includes(`url: PLAN_LINKS.${plan}`));
    for (const action of [plan, `recommend_${plan}`]) {
      const response = route.split(`case "${action}":`)[1].split("case ")[0];
      assert.ok(response.includes(`url: PLAN_LINKS.${plan}`));
      assert.ok(response.includes("PRO_ACCESS_NOTICE"));
    }
  }
  const rawCheckoutPaths = Array.from(route.matchAll(/https:\/\/buy\.stripe\.com\/([a-zA-Z0-9]+)/g), match => match[1]);
  assert.deepEqual(rawCheckoutPaths.sort(), ["14AfZi4T5fRidqS2oc6kg03", "28EcN699l8oQ9aC5Ao6kg02"]);
});

test("plan guidance and missing-access help agree with checkout", () => {
  const guidance = route.split("function supportInstructions()")[1].split("async function askAssistant")[0];
  assert.ok(guidance.includes("PRO_ACCESS_NOTICE"));
  assert.ok(guidance.includes("PLAN_LINKS.pro") && guidance.includes("PLAN_LINKS.lifetime"));
  assert.match(route, /New TradingView access to Pro is currently unavailable/);
  assert.doesNotMatch(route, /granted automatically|wait up to 24 hours|missing access after 24 hours/i);
  const missingHelp = route.split('case "faq_missing":')[1].split('case "scalper":')[0];
  assert.ok(missingHelp.includes('text: "🆘 Contact Support", url: `${SITE_URL}/support#missing-indicator`'));
});
