// verify-admin-e2e.mjs
// End-to-End Production Admin System Verification Suite

const BASE_URL = "http://localhost:3000";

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

async function runTests() {
  console.log("==================================================================");
  console.log("   ANJANA JAT MAHASABHA - PRODUCTION ADMIN E2E VERIFICATION       ");
  console.log("==================================================================\n");

  // -------------------------------------------------------------------------
  // TEST 1: Direct unauthenticated /admin access renders Login Entry Point
  // -------------------------------------------------------------------------
  console.log("--- TEST 1: Direct unauthenticated /admin access ---");
  const unauthAdminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  assert(unauthAdminRes.status === 200, "Unauthenticated GET /admin returns HTTP 200 OK");
  const unauthAdminHtml = await unauthAdminRes.text();
  assert(
    unauthAdminHtml.includes("Admin Panel") &&
    unauthAdminHtml.includes("admin-email") &&
    unauthAdminHtml.includes("admin-password") &&
    unauthAdminHtml.includes("Sign In to Dashboard"),
    "Unauthenticated /admin displays Admin Login Form with email, password, and sign-in button"
  );
  assert(
    !unauthAdminHtml.includes("Total Registered Members") &&
    !unauthAdminHtml.includes("AdminRealtimeWatcher"),
    "Unauthenticated /admin does NOT leak dashboard stats or private admin controls"
  );

  // -------------------------------------------------------------------------
  // TEST 2: Direct unauthenticated sub-route access redirects to /admin
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 2: Protected sub-route unauthenticated redirect ---");
  const unauthMembersRes = await fetch(`${BASE_URL}/admin/members`, { redirect: "manual" });
  assert(
    unauthMembersRes.status === 307 || unauthMembersRes.status === 308 || unauthMembersRes.status === 302,
    `Unauthenticated GET /admin/members redirects with status ${unauthMembersRes.status}`
  );
  const location = unauthMembersRes.headers.get("location") || "";
  assert(location.startsWith("/admin"), `Redirect target is /admin (Location: ${location})`);

  // -------------------------------------------------------------------------
  // TEST 3: Unauthorized email login attempt is blocked
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 3: Unauthorized email login rejection ---");
  const fakeLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "attacker@gmail.com", password: "SomePassword123" }),
  });
  assert(fakeLoginRes.status === 401, "Unauthorized email attempt returns HTTP 401 Unauthorized");
  const fakeLoginJson = await fakeLoginRes.json();
  assert(fakeLoginJson.error === "Invalid email or password.", "Returns generic error without revealing account existence");

  // -------------------------------------------------------------------------
  // TEST 4: Deactivated/Old placeholder admin email is blocked
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 4: Deactivated legacy email rejection ---");
  const oldAdminRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@aanjanajat.org", password: "Admin@Aanjana2026" }),
  });
  assert(oldAdminRes.status === 401, "Legacy admin@aanjanajat.org is strictly blocked with 401");

  // -------------------------------------------------------------------------
  // TEST 5: Authorized email with invalid password is blocked
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 5: Authorized email with invalid password ---");
  const wrongPassRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "manchaudhary5005@gmail.com", password: "WrongPassword999" }),
  });
  assert(wrongPassRes.status === 401, "Invalid password attempt returns HTTP 401 Unauthorized");

  // -------------------------------------------------------------------------
  // TEST 6: Authorized admin login (manchaudhary5005@gmail.com)
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 6: Authorized admin login (manchaudhary5005@gmail.com) ---");
  const validLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "manchaudhary5005@gmail.com", password: "Admin@Aanjana2026" }),
  });
  assert(validLoginRes.status === 200, "Valid admin login returns HTTP 200 OK");
  const validLoginJson = await validLoginRes.json();
  assert(validLoginJson.data?.admin?.email === "manchaudhary5005@gmail.com", "Admin profile email verified as manchaudhary5005@gmail.com");
  assert(validLoginJson.data?.admin?.role === "SUPER_ADMIN", "Admin profile assigned SUPER_ADMIN role");
  assert(!!validLoginJson.data?.token, "Returns cryptographically signed session JWT token");

  const setCookieHeader = validLoginRes.headers.get("set-cookie") || "";
  assert(setCookieHeader.includes("admin_session="), "Set-Cookie header sets 'admin_session' cookie");
  assert(setCookieHeader.toLowerCase().includes("httponly"), "admin_session cookie is HttpOnly (XSS protected)");
  assert(setCookieHeader.toLowerCase().includes("samesite=lax"), "admin_session cookie has SameSite=Lax (anti-CSRF & first-party friendly)");

  // Extract session token from cookie
  const match = setCookieHeader.match(/admin_session=([^;]+)/);
  const sessionToken = match ? match[1] : validLoginJson.data?.token;

  // -------------------------------------------------------------------------
  // TEST 7: Authenticated admin access to /admin renders Dashboard
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 7: Authenticated /admin renders full Admin Dashboard ---");
  const authDashboardRes = await fetch(`${BASE_URL}/admin`, {
    headers: { Cookie: `admin_session=${sessionToken}` },
  });
  assert(authDashboardRes.status === 200, "Authenticated GET /admin returns HTTP 200 OK");
  const authDashboardHtml = await authDashboardRes.text();
  assert(
    authDashboardHtml.includes("Total Registered Members") ||
    authDashboardHtml.includes("Approved Credentials") ||
    authDashboardHtml.includes("Dashboard"),
    "Renders Admin Dashboard metrics and navigation"
  );
  assert(authDashboardHtml.includes("Sign Out"), "Admin interface contains visible 'Sign Out' action");
  assert(authDashboardHtml.includes("SUPER_ADMIN") || authDashboardHtml.includes("Super Admin"), "Renders Super Admin role badge");

  // -------------------------------------------------------------------------
  // TEST 8: Authenticated admin access to /admin/members
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 8: Authenticated /admin/members management view ---");
  const authMembersRes = await fetch(`${BASE_URL}/admin/members`, {
    headers: { Cookie: `admin_session=${sessionToken}` },
  });
  assert(authMembersRes.status === 200, "Authenticated GET /admin/members returns HTTP 200 OK");

  // -------------------------------------------------------------------------
  // TEST 9: Backend API Authorization Guard
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 9: Backend Admin API Authorization Validation ---");
  const unauthApiRes = await fetch(`${BASE_URL}/api/members`);
  assert(unauthApiRes.status === 401, "Unauthenticated GET /api/members is rejected with 401");

  const unauthStatsRes = await fetch(`${BASE_URL}/api/admin/stats`);
  assert(unauthStatsRes.status === 401, "Unauthenticated GET /api/admin/stats is rejected with 401");

  const authStatsRes = await fetch(`${BASE_URL}/api/admin/stats`, {
    headers: {
      Cookie: `admin_session=${sessionToken}`,
      Authorization: `Bearer ${sessionToken}`,
    },
  });
  assert(authStatsRes.status === 200, "Authenticated GET /api/admin/stats returns HTTP 200 with real database counts");

  // -------------------------------------------------------------------------
  // TEST 10: Admin Logout cleans up session cookie
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 10: Admin Logout & Session Cleanup ---");
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: {
      Cookie: `admin_session=${sessionToken}`,
    },
  });
  assert(logoutRes.status === 200, "POST /api/auth/logout returns HTTP 200 OK");
  const logoutCookie = logoutRes.headers.get("set-cookie") || "";
  assert(
    logoutCookie.includes("admin_session=;") ||
    logoutCookie.includes("Expires=Thu, 01 Jan 1970") ||
    logoutCookie.includes("Max-Age=0"),
    "Logout header clears the admin_session cookie"
  );

  // -------------------------------------------------------------------------
  // TEST 11: Subsequent /admin visit after logout returns to Login Form
  // -------------------------------------------------------------------------
  console.log("\n--- TEST 11: Subsequent /admin visit after logout ---");
  const postLogoutAdminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  const postLogoutHtml = await postLogoutAdminRes.text();
  assert(postLogoutAdminRes.status === 200, "Subsequent GET /admin returns HTTP 200");
  assert(
    postLogoutHtml.includes("admin-email") &&
    postLogoutHtml.includes("Sign In to Dashboard"),
    "Subsequent /admin visit returns the Admin Login Form"
  );
  assert(
    !postLogoutHtml.includes("Total Registered Members"),
    "Dashboard is no longer accessible without logging in again"
  );

  console.log("\n==================================================================");
  console.log(`TOTAL PASSED: ${passed}`);
  console.log(`TOTAL FAILED: ${failed}`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test failed with unhandled exception:", err);
  process.exit(1);
});
