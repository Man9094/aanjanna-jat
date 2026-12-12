import crypto from "crypto";
import Razorpay from "razorpay";
import { prisma } from "../../config/database";
import { env } from "../../config/env";
import { AppError } from "../../shared/errors/AppError";
import { AuditService } from "../audit/audit.service";
import { cachedQuery, invalidateCacheTags, CACHE_TTL } from "../../shared/utils/cache";

function safeCompareHex(expectedHex: string, actualHex: string): boolean {
  try {
    const a = Buffer.from(expectedHex, "utf8");
    const b = Buffer.from(actualHex, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export class PaymentService {
  private static getRazorpayInstance(): Razorpay | null {
    if (!env.isRazorpayConfigured) {
      return null;
    }
    return new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }

  static async createOrder(data: {
    amount: number;
    category: string;
    donorName: string;
    email: string;
    phone: string;
  }) {
    const amountInPaise = Math.round(data.amount * 100);
    const razorpay = this.getRazorpayInstance();

    // Demo mode fallback when active Razorpay keys are not configured
    if (!razorpay) {
      const demoOrderId = `order_demo_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 7)}`;

      await prisma.donationOrder.create({
        data: {
          orderId: demoOrderId,
          amount: amountInPaise,
          currency: "INR",
          category: data.category,
          donorName: data.donorName,
          email: data.email,
          phone: data.phone,
          isDemo: true,
          status: "PENDING",
        },
      });
      invalidateCacheTags("payments", "stats");

      return {
        success: true,
        isDemo: true,
        orderId: demoOrderId,
        amount: amountInPaise,
        currency: "INR",
        keyId: env.RAZORPAY_KEY_ID || "rzp_test_demo_key_id",
        category: data.category,
        donorName: data.donorName,
        email: data.email,
        phone: data.phone,
      };
    }

    // Live / Test Razorpay Order Creation
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        category: data.category,
        donorName: data.donorName,
        email: data.email,
        phone: data.phone,
      },
    });

    await prisma.donationOrder.create({
      data: {
        orderId: razorpayOrder.id,
        amount: amountInPaise,
        currency: "INR",
        category: data.category,
        donorName: data.donorName,
        email: data.email,
        phone: data.phone,
        isDemo: false,
        status: "PENDING",
      },
    });
    invalidateCacheTags("payments", "stats");

    return {
      success: true,
      isDemo: false,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: env.RAZORPAY_KEY_ID,
      category: data.category,
      donorName: data.donorName,
      email: data.email,
      phone: data.phone,
    };
  }

  static async verifyPayment(data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = data;

    const existingOrder = await prisma.donationOrder.findUnique({
      where: { orderId: razorpay_order_id },
    });

    if (!existingOrder) {
      throw new AppError("Donation order not found.", 404);
    }

    // Demo order verification: only valid for genuine demo orders outside live Razorpay prod
    if (existingOrder.isDemo) {
      if (env.isProduction && env.isRazorpayConfigured) {
        throw new AppError(
          "Demo order verification is disabled when live Razorpay is active in production.",
          403
        );
      }

      const demoPaymentId = razorpay_payment_id || `pay_demo_${Date.now()}`;
      await prisma.donationOrder.update({
        where: { orderId: razorpay_order_id },
        data: {
          status: "SUCCESS",
          razorpayPaymentId: demoPaymentId,
          razorpaySignature: razorpay_signature || "demo_signature",
        },
      });
      invalidateCacheTags("payments", "stats");

      return {
        success: true,
        verified: true,
        isDemo: true,
        paymentId: demoPaymentId,
        orderId: razorpay_order_id,
        message: "Payment verified successfully (Demo Mode)",
      };
    }

    if (!env.RAZORPAY_KEY_SECRET || !env.isRazorpayConfigured) {
      throw new AppError("Payment gateway secret not configured", 500);
    }

    // Server-side timing-safe HMAC-SHA256 signature verification
    const generatedSignature = crypto
      .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!safeCompareHex(generatedSignature, razorpay_signature)) {
      await prisma.donationOrder.update({
        where: { orderId: razorpay_order_id },
        data: { status: "FAILED" },
      });
      invalidateCacheTags("payments", "stats");
      throw new AppError("Invalid payment signature. Verification failed.", 400);
    }

    await prisma.donationOrder.update({
      where: { orderId: razorpay_order_id },
      data: {
        status: "SUCCESS",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
    });
    invalidateCacheTags("payments", "stats");

    return {
      success: true,
      verified: true,
      isDemo: false,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      message: "Payment cryptographically verified successfully",
    };
  }

  static async listDonationOrders() {
    return cachedQuery("payments:orders", ["payments"], CACHE_TTL.SHORT, async () => {
      const orders = await prisma.donationOrder.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
      });

      return {
        total: orders.length,
        successful: orders.filter((o) => o.status === "SUCCESS").length,
        pending: orders.filter((o) => o.status === "PENDING").length,
        orders,
      };
    });
  }

  static async submitUpi(
    data: {
      utrNumber: string;
      orderId: string;
      donorName: string;
      email: string;
      phone: string;
      amount: number;
      category: string;
    },
    ipAddress?: string
  ) {
    const existing = await prisma.upiSubmission.findUnique({
      where: { utrNumber: data.utrNumber },
    });

    if (existing) {
      throw new AppError(
        "This UTR number has already been submitted. If you believe this is an error, please contact admin.",
        400
      );
    }

    const submission = await prisma.upiSubmission.create({
      data: {
        utrNumber: data.utrNumber,
        orderId: data.orderId,
        donorName: data.donorName,
        email: data.email,
        phone: data.phone,
        amount: data.amount,
        category: data.category,
        status: "PENDING_ADMIN_REVIEW",
        ipAddress: ipAddress || null,
      },
    });
    invalidateCacheTags("payments", "stats");

    return {
      success: true,
      status: submission.status,
      utrNumber: submission.utrNumber,
      orderId: submission.orderId,
      amount: submission.amount,
      category: submission.category,
      donorName: submission.donorName,
      message:
        "UTR submitted successfully. Your donation will be confirmed after admin verifies the payment in bank records.",
    };
  }

  static async listUpiSubmissions() {
    return cachedQuery("payments:upi", ["payments"], CACHE_TTL.SHORT, async () => {
      const submissions = await prisma.upiSubmission.findMany({
        orderBy: { submittedAt: "desc" },
        take: 200,
      });

      return {
        total: submissions.length,
        pending: submissions.filter((s) => s.status === "PENDING_ADMIN_REVIEW")
          .length,
        verified: submissions.filter((s) => s.status === "VERIFIED").length,
        submissions,
      };
    });
  }

  static async reviewUpiSubmission(
    id: string,
    status: "VERIFIED" | "REJECTED",
    adminId: string,
    note?: string
  ) {
    const submission = await prisma.upiSubmission.findUnique({
      where: { id },
    });
    if (!submission) {
      throw new AppError("UPI submission not found.", 404);
    }

    const updated = await prisma.upiSubmission.update({
      where: { id },
      data: {
        status,
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNote: note?.trim() || null,
      },
    });

    invalidateCacheTags("payments", "stats");

    await AuditService.log({
      action: `UPI_${status}`,
      targetType: "PAYMENT",
      targetId: id,
      adminId,
      metadata: {
        utrNumber: updated.utrNumber,
        amount: updated.amount,
        note,
      },
    });

    return updated;
  }

  static async handleWebhook(
    rawBody: Buffer | string,
    signature: string | undefined
  ) {
    if (!env.isWebhookConfigured) {
      return { status: "acknowledged_demo" };
    }

    if (!signature) {
      throw new AppError("Missing webhook signature header", 400);
    }

    const expectedSignature = crypto
      .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (!safeCompareHex(expectedSignature, signature)) {
      throw new AppError("Invalid webhook signature", 400);
    }

    const textBody = Buffer.isBuffer(rawBody)
      ? rawBody.toString("utf8")
      : rawBody;
    const payload = JSON.parse(textBody);
    const eventName: string | undefined = payload?.event;
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderId: string | undefined =
      paymentEntity?.order_id || payload?.payload?.order?.entity?.id;

    if (orderId) {
      if (eventName === "payment.captured" || eventName === "order.paid") {
        await prisma.donationOrder.updateMany({
          where: { orderId },
          data: {
            status: "SUCCESS",
            ...(paymentEntity?.id
              ? { razorpayPaymentId: String(paymentEntity.id) }
              : {}),
          },
        });
        invalidateCacheTags("payments", "stats");
      } else if (eventName === "payment.failed") {
        await prisma.donationOrder.updateMany({
          where: { orderId, status: "PENDING" },
          data: { status: "FAILED" },
        });
        invalidateCacheTags("payments", "stats");
      }
    }

    return { status: "success", event: eventName };
  }
}
