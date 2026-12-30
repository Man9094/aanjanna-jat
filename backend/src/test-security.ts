import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import http from "http";
import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";

async function runTests() {
  console.log("==================================================");
  console.log("RUNNING MONGODB ATLAS SECURITY & API INTEGRITY SUITE");
  console.log("==================================================\n");

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;

  async function request(
    path: string,
    options: {
      method?: string;
      body?: unknown;
      token?: string;
      headers?: Record<string, string>;
    } = {}
  ) {
    const url = new URL(path, baseUrl);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Host: "localhost",
      ...(options.headers || {}),
    };
    if (options.token) {
      headers["Authorization"] = `Bearer ${options.token}`;
    }

    const res = await fetch(url.toString(), {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    let data: any;
    const text = await res.text();
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }

    return { status: res.status, data, headers: res.headers };
  }

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, desc: string) {
    if (condition) {
      console.log(`[PASS] ${desc}`);
      passed++;
    } else {
      console.error(`[FAIL] ${desc}`);
      failed++;
    }
  }

  try {
    // TEST 1: Health check
    const health = await request("/api/health");
    assert(
      health.status === 200 && health.data?.status === "ok",
      "1. Backend health check returns 200 OK"
    );

    // TEST 2: Unauthenticated admin endpoint returns 401
    const unauth = await request("/api/admin/stats");
    assert(
      unauth.status === 401,
      "2. Unauthenticated admin endpoint returns 401"
    );

    // TEST 3: Invalid login password returns 401 generic error
    const badLogin = await request("/api/auth/login", {
      method: "POST",
      body: { username: env.ADMIN_USERNAME, password: "wrong-password-xyz" },
    });
    assert(
      badLogin.status === 401 &&
        badLogin.data.error === "Invalid username or password.",
      "3. Invalid login returns 401 with generic error"
    );

    // TEST 3B: Unauthorized username is blocked with 401
    const unauthorizedUser = await request("/api/auth/login", {
      method: "POST",
      body: { username: "unauthorized_user", password: env.INITIAL_ADMIN_PASSWORD },
    });
    assert(unauthorizedUser.status === 401, "3b. Unauthorized username attempt is rejected with 401");

    // TEST 4: Valid login via USERNAME returns JWT token
    const goodLogin = await request("/api/auth/login", {
      method: "POST",
      body: {
        username: env.ADMIN_USERNAME,
        password: env.INITIAL_ADMIN_PASSWORD,
      },
    });
    assert(
      goodLogin.status === 200 && !!goodLogin.data?.data?.token,
      `4. Valid admin login via username ("${env.ADMIN_USERNAME}") returns 200 & JWT`
    );
    const token = goodLogin.data.data.token;

    // TEST 5: Authenticated admin stats call returns 200 with real database counts
    const stats = await request("/api/admin/stats", { token });
    assert(
      stats.status === 200 &&
        stats.data.data.totalGotras >= 233 &&
        stats.data.data.totalMembers >= 0,
      "5. Authenticated admin stats returns 200 with full verified gotra registry (>= 233)"
    );

    // Ensure clean state for member tests
    await prisma.member.deleteMany({ where: { contact: "9876543210" } }).catch(() => {});

    // TEST 6: Public membership form registration + Mass assignment protection
    const memberReg = await request("/api/members", {
      method: "POST",
      body: {
        name: "Ramesh Patel",
        gotra: "solanki",
        designation: "सक्रिय सदस्य",
        village: "Dethali",
        district: "Patan",
        state: "Gujarat",
        contact: "9876543210",
        status: "APPROVED",
        role: "SUPER_ADMIN",
        isAdmin: true,
      },
    });
    assert(
      memberReg.status === 201 &&
        memberReg.data.data.status === "PENDING" &&
        memberReg.data.data.memberId.startsWith("AJM-"),
      "6. Public registration forces PENDING status & generates server memberId"
    );
    const createdMemberId = memberReg.data.data.id;
    const officialCardId = memberReg.data.data.memberId;

    // TEST 7: Official card verification for PENDING member must return 404
    const verifyPending = await request(
      `/api/members/verify/${officialCardId}`
    );
    assert(
      verifyPending.status === 404,
      "7. Pending member cannot produce verified official card (404)"
    );

    // TEST 8: Admin approves member
    const approveRes = await request(`/api/members/${createdMemberId}/approve`, {
      method: "POST",
      token,
      body: { note: "All documents verified" },
    });
    assert(
      approveRes.status === 200 &&
        approveRes.data.data.member.status === "APPROVED",
      "8. Admin approval sets member status to APPROVED"
    );

    // TEST 9: Official card verification for APPROVED member succeeds
    const verifyApproved = await request(
      `/api/members/verify/${officialCardId}`
    );
    assert(
      verifyApproved.status === 200 &&
        verifyApproved.data.data.card.status === "APPROVED",
      "9. Approved member official card verification returns 200"
    );

    // TEST 10: Re-approving already approved member returns 409 Conflict
    const reApprove = await request(`/api/members/${createdMemberId}/approve`, {
      method: "POST",
      token,
    });
    assert(
      reApprove.status === 409,
      "10. State transition guard rejects re-approving member (409 Conflict)"
    );

    // TEST 11: Gotras endpoint returns verified database list
    const publicGotras = await request("/api/gotras");
    assert(
      publicGotras.status === 200 && publicGotras.data.data.count >= 233,
      "11. Public gotras returns >= 233 verified gotras from MongoDB"
    );

    // TEST 12: Public gotra submission & admin approval workflow
    const gotraSubRes = await request("/api/gotras/submit", {
      method: "POST",
      body: {
        nameEn: "TestGotraVerify",
        nameHi: "टेस्टगोत्र",
        submittedBy: "Dev User",
        contact: "9876543210",
        village: "Dethali",
      },
    });
    assert(
      gotraSubRes.status === 201 &&
        gotraSubRes.data.data.submission.status === "PENDING",
      "12. Public gotra submission saved with PENDING status"
    );
    const subId = gotraSubRes.data.data.submission.id;

    const approveGotraSub = await request(
      `/api/gotras/admin/submissions/${subId}/approve`,
      {
        method: "POST",
        token,
        body: { note: "Verified with elders" },
      }
    );
    assert(
      approveGotraSub.status === 200 &&
        approveGotraSub.data.data.submission.status === "APPROVED",
      "13. Admin approves gotra submission and upserts Gotra registry"
    );

    // TEST 14: Directory Management + Public listing
    const dirCreateRes = await request("/api/directory/admin", {
      method: "POST",
      token,
      body: {
        stateKey: "gujarat",
        stateNameEn: "Gujarat",
        stateNameHi: "गुजरात",
        districtEn: "Patan",
        districtHi: "पाटण",
        talukaEn: "Sidhpur",
        talukaHi: "सिद्धपुर",
        villageEn: "Dethali",
        villageHi: "देथली",
      },
    });
    assert(
      dirCreateRes.status === 201 &&
        dirCreateRes.data.data.location.villageEn === "Dethali",
      "14. Admin creates directory location entry"
    );
    const locId = dirCreateRes.data.data.location.id;

    const publicDir = await request("/api/directory/villages");
    assert(
      publicDir.status === 200 && publicDir.data.data.villages.length >= 1,
      "15. Public directory returns active villages"
    );

    // TEST 16: Events Management
    const eventCreate = await request("/api/events/admin", {
      method: "POST",
      token,
      body: {
        title: "Security Verification Sammelan",
        titleHi: "सुरक्षा सत्यापन सम्मेलन",
        description: "Official gathering to verify MongoDB Atlas & RBAC.",
        date: "2026-11-01",
        time: "10:00 AM",
        location: "Mahasabha Bhavan, Ahmedabad",
        category: "meeting",
        isPublished: true,
      },
    });
    assert(
      eventCreate.status === 201 &&
        eventCreate.data.data.event.title.includes("Security"),
      "16. Admin creates verified community event"
    );
    const eventId = eventCreate.data.data.event.id;

    // TEST 17: Announcements / News Dispatches with slug lookup
    const annCreate = await request("/api/announcements", {
      method: "POST",
      token,
      body: {
        title: "Portal Update Complete",
        titleHi: "पोर्टल अपडेट पूर्ण",
        content: "The admin panel is securely connected to MongoDB Atlas.",
        category: "announcement",
        isPublished: true,
      },
    });
    assert(
      annCreate.status === 201 && !!annCreate.data.data.announcement.slug,
      "17. Admin creates slugged announcement/news dispatch"
    );
    const annId = annCreate.data.data.announcement.id;
    const annSlug = annCreate.data.data.announcement.slug;

    const slugLookup = await request(`/api/announcements/${annSlug}`);
    assert(
      slugLookup.status === 200 &&
        slugLookup.data.data.announcement.id === annId,
      "18. Public news detail lookup by slug returns 200"
    );

    // TEST 19: Demo Mode Payment Order Creation & Verification
    const demoOrder = await request("/api/payments/create-order", {
      method: "POST",
      body: {
        amount: 500,
        category: "Community Development",
        donorName: "Test Donor",
        email: "donor@aanjanajat.org",
        phone: "9876543210",
      },
    });
    assert(
      demoOrder.status === 200 && demoOrder.data.success === true,
      "19. Payment order creation succeeds (Demo/Configured mode)"
    );
    if (demoOrder.data.isDemo) {
      const verifyDemo = await request("/api/payments/verify", {
        method: "POST",
        body: {
          razorpay_order_id: demoOrder.data.orderId,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          razorpay_signature: "demo_sig",
        },
      });
      assert(
        verifyDemo.status === 200 && verifyDemo.data.verified === true,
        "20. Demo payment verification marks genuine demo order as SUCCESS"
      );
    }

    // TEST 21: Authorized CSV Export returns text/csv
    const csvExport = await request("/api/members/export", { token });
    assert(
      csvExport.status === 200 &&
        typeof csvExport.data === "string" &&
        csvExport.data.includes("Application ID") &&
        csvExport.data.includes("Full Name"),
      "21. Authorized member export returns valid CSV with headers"
    );

    // TEST 22: Update member status & private adminNote via PATCH /api/members/:id/status
    const statusUpdate = await request(`/api/members/${createdMemberId}/status`, {
      method: "PATCH",
      token,
      body: {
        status: "APPROVED",
        reviewNote: "Verified all documents and gotra validity",
        adminNote: "Internal committee approved",
      },
    });
    assert(
      statusUpdate.status === 200 &&
        statusUpdate.data.data.member.status === "APPROVED" &&
        statusUpdate.data.data.member.adminNote === "Internal committee approved",
      "22. Admin can update member status and private admin notes via PATCH"
    );

    // TEST 23: Update admin note via PATCH /api/members/:id/note
    const noteUpdate = await request(`/api/members/${createdMemberId}/note`, {
      method: "PATCH",
      token,
      body: { adminNote: "Follow up with village youth representative" },
    });
    assert(
      noteUpdate.status === 200 &&
        noteUpdate.data.data.member.adminNote === "Follow up with village youth representative",
      "23. Admin can update private notes on member application"
    );

    // TEST 24: Duplicate registration prevention within 5 minutes
    const duplicateReg = await request("/api/members", {
      method: "POST",
      body: {
        name: "Ramesh Patel",
        gotra: "solanki",
        village: "Dethali",
        district: "Patan",
        state: "Gujarat",
        contact: "9876543210",
      },
    });
    assert(
      (duplicateReg.status === 200 || duplicateReg.status === 201) &&
        duplicateReg.data.data.id === createdMemberId &&
        duplicateReg.data.data.message.includes("already received"),
      "24. Duplicate submission within 5 minutes handled safely without creating duplicate"
    );

    // TEST 25: Audit logs & Security headers
    const auditRes = await request("/api/audit", { token });
    assert(
      auditRes.status === 200 &&
        auditRes.data.data.logs.length >= 5 &&
        auditRes.headers.get("x-content-type-options") === "nosniff" &&
        auditRes.headers.get("x-frame-options") === "DENY",
      "25. Audit trail recorded & security headers verified"
    );

    // Cleanup temporary test records
    await request(`/api/members/${createdMemberId}`, { method: "DELETE", token });
    await request(`/api/gotras/admin/testgotraverify`, { method: "DELETE", token });
    await request(`/api/directory/admin/${locId}`, { method: "DELETE", token });
    await request(`/api/events/admin/${eventId}`, { method: "DELETE", token });
    await request(`/api/announcements/${annId}`, { method: "DELETE", token });
  } finally {
    await prisma.$disconnect();
    server.close();
  }

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
