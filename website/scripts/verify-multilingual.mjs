// verify-multilingual.mjs
// Automated verification suite for Anjana Jat Mahasabha multilingual restoration

const BASE_URL = "http://localhost:3000";

const ROUTES = [
  "/",
  "/about",
  "/history",
  "/mission",
  "/gotras",
  "/villages",
  "/services",
  "/blood-donation",
  "/scholarship",
  "/events",
  "/news",
  "/gallery",
  "/matrimonial",
  "/business-directory",
  "/careers",
  "/membership",
  "/donation",
  "/contact",
  "/leadership",
  "/community-members",
];

async function fetchRoute(route, lang) {
  const headers = {};
  if (lang) {
    headers["Cookie"] = `app_language=${lang}`;
  }
  const res = await fetch(`${BASE_URL}${route}`, { headers });
  const text = await res.text();
  return { status: res.status, text, langAttr: text.match(/<html[^>]*lang=["']([^"']+)["']/i)?.[1] };
}

async function runTests() {
  console.log("=================================================");
  console.log("   ANJANA JAT MAHASABHA MULTILINGUAL AUDIT TEST  ");
  console.log("=================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  // TEST 1: Default First-Time Visitor Language (Hindi)
  console.log("--- TEST 1: Default Visitor Language (No Cookie) ---");
  const homeDefault = await fetchRoute("/", null);
  assert(homeDefault.status === 200, "Home page responds with 200 OK");
  assert(homeDefault.langAttr === "hi", `Default <html lang> is "hi" (found: "${homeDefault.langAttr}")`);
  assert(homeDefault.text.includes("आँजणा जाट महासभा"), "Contains Hindi title 'आँजणा जाट महासभा'");
  assert(homeDefault.text.includes("एकता • सम्मान • समाज सेवा"), "Contains Hindi tagline");

  // TEST 2: Gujarati Language Cookie Hydration & Content
  console.log("\n--- TEST 2: Gujarati Language (Cookie: app_language=gu) ---");
  const homeGu = await fetchRoute("/", "gu");
  assert(homeGu.status === 200, "Gujarati Home responds with 200 OK");
  assert(homeGu.langAttr === "gu", `<html lang> set to "gu" (found: "${homeGu.langAttr}")`);
  assert(homeGu.text.includes("આંજણા જાટ મહાસભા"), "Contains Gujarati title 'આંજણા જાટ મહાસભા'");
  assert(homeGu.text.includes("અખિલ ભારતીય આંજણા ચૌધરી સમાજનું સર્વોચ્ચ સંગઠન"), "Contains Gujarati subtitle");
  assert(homeGu.text.includes("સભ્યપદ ઓળખપત્ર"), "Contains Gujarati navbar/button label");

  // TEST 3: English Language Cookie Hydration & Content
  console.log("\n--- TEST 3: English Language (Cookie: app_language=en) ---");
  const homeEn = await fetchRoute("/", "en");
  assert(homeEn.status === 200, "English Home responds with 200 OK");
  assert(homeEn.langAttr === "en", `<html lang> set to "en" (found: "${homeEn.langAttr}")`);
  assert(homeEn.text.includes("ANJANA JAT MAHASABHA"), "Contains English title 'ANJANA JAT MAHASABHA'");
  assert(homeEn.text.includes("Apex All-India Organization of Anjana Chaudhary Samaj"), "Contains English subtitle");
  assert(homeEn.text.includes("UNITY • RESPECT • COMMUNITY SERVICE"), "Contains English tagline");

  // TEST 4: Authentic Gotras Presence & Default Gotra on Membership
  console.log("\n--- TEST 4: Gotras & Membership Default Gotra ---");
  const gotrasPage = await fetchRoute("/gotras", "hi");
  assert(gotrasPage.status === 200, "Gotras directory responds with 200 OK");
  assert(gotrasPage.text.includes("उपलाना") || gotrasPage.text.includes("Uplana"), "Contains authentic Gotra 'उपलाना / Uplana'");
  assert(gotrasPage.text.includes("अजगल") || gotrasPage.text.includes("Ajgal"), "Contains authentic Gotra 'अजगल / Ajgal'");

  const membershipPage = await fetchRoute("/membership", "hi");
  assert(membershipPage.status === 200, "Membership page responds with 200 OK");
  assert(membershipPage.text.includes("उपलाना"), "Default gotra 'उपलाना' initialized on Membership page");

  // TEST 5: 404 Localized Error Page
  console.log("\n--- TEST 5: Localized 404 Error Page ---");
  const notFoundPageHi = await fetchRoute("/non-existent-page-audit-test", "hi");
  assert(notFoundPageHi.status === 404, "404 page returns HTTP 404 status code");
  assert(notFoundPageHi.text.includes("पृष्ठ नहीं मिला") || notFoundPageHi.text.includes("404"), "404 page includes localized title");

  // TEST 6: Route-by-Route HTTP 200 Audit
  console.log("\n--- TEST 6: Route-by-Route Audit across all 20+ routes ---");
  for (const route of ROUTES) {
    const res = await fetchRoute(route, "hi");
    assert(res.status === 200, `Route ${route} loaded successfully (HTTP 200)`);
  }

  console.log("\n=================================================");
  console.log(`TOTAL PASSED: ${passed}`);
  console.log(`TOTAL FAILED: ${failed}`);
  console.log("=================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Verification script failed with error:", err);
  process.exit(1);
});
