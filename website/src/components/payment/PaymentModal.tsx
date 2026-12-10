"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Smartphone,
  QrCode,
  CreditCard,
  Copy,
  Check,
  ExternalLink,
  Clock,
} from "lucide-react";
import { PaymentService } from "@/services/payment.service";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryTitle: string;
  amount: number;
  defaultTab?: "qr" | "apps" | "gateway";
}

export default function PaymentModal({
  isOpen,
  onClose,
  categoryTitle,
  amount,
  defaultTab = "qr",
}: PaymentModalProps) {
  const [utrNumber, setUtrNumber] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"qr" | "apps" | "gateway">(
    defaultTab
  );

  const officialUpiVpa =
    process.env.NEXT_PUBLIC_UPI_ID || "aanjanajatmahasabha@sbi";
  const payeeName = "Anjana Jat Mahasabha";

  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (isOpen) {
      const newRef = `ORD_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`;
      setOrderId(newRef);
      setActiveTab(defaultTab);
      setSuccessData(null);
      setError("");
      setUtrNumber("");
      setLoading(false);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const upiNote = encodeURIComponent(
    `Contribution for ${categoryTitle} (${orderId})`
  );
  const encodedPayeeName = encodeURIComponent(payeeName);
  const baseUpiParams = `pa=${officialUpiVpa}&pn=${encodedPayeeName}&am=${amount}&tr=${orderId}&cu=INR&tn=${upiNote}`;
  const upiUri = `upi://pay?${baseUpiParams}`;

  const handleOpenApp = (app: "phonepe" | "gpay" | "paytm" | "bhim") => {
    const isAndroid = /android/i.test(navigator.userAgent);
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

    const appConfig: Record<
      string,
      { scheme: string; androidPackage: string; iosUniversal: string }
    > = {
      phonepe: {
        scheme: `phonepe://pay?${baseUpiParams}`,
        androidPackage: "com.phonepe.app",
        iosUniversal: `https://phon.pe/pay?${baseUpiParams}`,
      },
      gpay: {
        scheme: `tez://upi/pay?${baseUpiParams}`,
        androidPackage: "com.google.android.apps.nbu.paisa.user",
        iosUniversal: `https://pay.google.com/gp/v/pay?${baseUpiParams}`,
      },
      paytm: {
        scheme: `paytmmp://pay?${baseUpiParams}`,
        androidPackage: "net.one97.paytm",
        iosUniversal: `https://paytm.com/pay?${baseUpiParams}`,
      },
      bhim: {
        scheme: `bhim://pay?${baseUpiParams}`,
        androidPackage: "in.org.npci.upiapp",
        iosUniversal: `https://bhimupi.org.in/pay?${baseUpiParams}`,
      },
    };

    const config = appConfig[app];

    if (isAndroid) {
      const intentUri =
        `intent://pay?${baseUpiParams}#Intent;` +
        `scheme=upi;` +
        `package=${config.androidPackage};` +
        `S.browser_fallback_url=${encodeURIComponent(
          `https://play.google.com/store/apps/details?id=${config.androidPackage}`
        )};` +
        `end`;
      window.location.href = intentUri;
    } else if (isIOS) {
      const hiddenIframe = document.createElement("iframe");
      hiddenIframe.style.display = "none";
      hiddenIframe.src = config.scheme;
      document.body.appendChild(hiddenIframe);

      setTimeout(() => {
        document.body.removeChild(hiddenIframe);
        window.location.href = config.iosUniversal;
      }, 600);
    } else {
      window.location.href = `upi://pay?${baseUpiParams}`;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!utrNumber || utrNumber.length !== 12) {
      setError(
        "Please enter the 12-digit UTR / Ref number from your PhonePe/GPay payment receipt."
      );
      return;
    }

    const cleanPhone = donorPhone.trim();
    if (cleanPhone && cleanPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const data = await PaymentService.submitUpi({
        utrNumber,
        orderId,
        donorName: donorName.trim() || "Anonymous Donor",
        email: donorEmail.trim() || "donor@aanjanajat.org",
        phone: cleanPhone || "9999999999",
        amount,
        category: categoryTitle,
      });

      if (!data.success) {
        throw new Error("Failed to verify UTR reference number");
      }

      setSuccessData({
        paymentId: `UPI_UTR_${data.utrNumber}`,
        orderId,
        amount,
        category: categoryTitle,
        utrNumber: data.utrNumber,
        donorName: donorName.trim() || "Valued Community Member",
        isPending: true,
      });
    } catch (err: any) {
      setError(
        err.message || "Verification failed. Please check your 12-digit UTR."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGatewayPay = async () => {
    setError("");

    if (!donorName.trim() || donorName.trim().length < 2) {
      setError("Please enter your full name for the official donation receipt.");
      return;
    }
    if (donorPhone.trim().replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const orderData = await PaymentService.createOrder({
        amount,
        category: categoryTitle,
        donorName: donorName.trim(),
        email: donorEmail.trim() || "donor@aanjanajat.org",
        phone: donorPhone.trim(),
      });

      // Demo Mode flow — verifies against backend so DonationOrder is marked SUCCESS in DB
      if (orderData.isDemo) {
        const demoPaymentId = `pay_demo_${Date.now()}`;
        const verified = await PaymentService.verifyPayment({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: demoPaymentId,
          razorpay_signature: "demo_signature",
          donorName: donorName.trim(),
          email: donorEmail.trim() || undefined,
          amount,
        });

        setSuccessData({
          paymentId: verified.paymentId || demoPaymentId,
          orderId: orderData.orderId,
          amount,
          category: categoryTitle,
          donorName: donorName.trim(),
          isDemo: true,
        });
        setLoading(false);
        return;
      }

      const isLoaded = await new Promise<boolean>((resolve) => {
        if ((window as any).Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      if (!isLoaded) throw new Error("Razorpay SDK failed to load");

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: payeeName,
        description: `Donation for ${categoryTitle}`,
        order_id: orderData.orderId,
        prefill: {
          name: donorName.trim(),
          email: donorEmail.trim() || undefined,
          contact: donorPhone.trim(),
        },
        handler: async function (response: any) {
          try {
            const verified = await PaymentService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              donorName: donorName.trim(),
              email: donorEmail.trim() || undefined,
              amount,
            });

            if (!verified.verified) {
              throw new Error("Payment signature verification failed.");
            }

            setSuccessData({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              amount,
              category: categoryTitle,
              donorName: donorName.trim(),
            });
          } catch (verifyErr: any) {
            setError(
              verifyErr?.message ||
                "Payment received, awaiting server verification."
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        theme: { color: "#B52A12" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message || "Failed to launch gateway");
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29211D]/80"
        role="dialog"
        aria-modal="true"
        aria-label="Official Contribution Payment Portal"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white border border-[#D9A52B]/40 shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#D9A52B]/30 bg-[#FAF2E0] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#D9A52B]/50 flex items-center justify-center text-[#B52A12] font-bold">
                <QrCode size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#29211D] text-sm flex items-center gap-1.5">
                  Official Contribution Checkout
                </h3>
                <p className="text-[11px] text-[#5C4E46] flex items-center gap-1">
                  <Lock size={10} className="text-emerald-600" /> UPI QR, Apps &
                  Gateway
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment modal"
              className="p-2 rounded-lg text-[#5C4E46] hover:text-[#29211D] hover:bg-white/60 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-4">
            {successData ? (
              <div className="py-4 text-center space-y-4">
                <div
                  className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center ${
                    successData.isPending
                      ? "bg-amber-500/10 text-amber-600"
                      : "bg-emerald-500/10 text-emerald-600"
                  }`}
                >
                  {successData.isPending ? (
                    <Clock size={34} />
                  ) : (
                    <CheckCircle2 size={34} />
                  )}
                </div>

                <div>
                  <h4 className="text-lg font-bold text-[#29211D]">
                    {successData.isPending
                      ? "UTR Submitted — Pending Verification"
                      : successData.isDemo
                      ? "Contribution Recorded (Demo Mode)"
                      : "Payment Confirmed!"}
                  </h4>
                  <p className="text-xs text-[#5C4E46] mt-1">
                    Thank you{" "}
                    <span className="font-semibold text-[#29211D]">
                      {successData.donorName}
                    </span>{" "}
                    for your contribution of{" "}
                    <span className="font-bold text-[#B52A12]">
                      ₹{amount.toLocaleString("en-IN")}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-[#29211D]">
                      {categoryTitle}
                    </span>
                    .
                  </p>
                </div>

                {successData.isPending && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-left text-xs text-amber-800 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <Clock size={14} /> Admin Verification Required
                    </p>
                    <p>
                      Your UTR reference number has been recorded. Our admin
                      team will verify this against the bank statement within{" "}
                      <strong>24 hours</strong>.
                    </p>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-[#FAF2E0]/70 border border-[#D9A52B]/30 text-left space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-[#5C4E46]">Txn Ref / ID:</span>
                    <span className="text-[#29211D] font-semibold">
                      {successData.paymentId}
                    </span>
                  </div>
                  {successData.utrNumber && (
                    <div className="flex justify-between">
                      <span className="text-[#5C4E46]">UTR Number:</span>
                      <span className="text-[#29211D] font-bold">
                        {successData.utrNumber}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#5C4E46]">Order Ref:</span>
                    <span className="text-[#29211D]">{successData.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C4E46]">Status:</span>
                    {successData.isPending ? (
                      <span className="text-amber-700 font-semibold flex items-center gap-1">
                        <Clock size={12} /> Pending Admin Review
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 size={12} /> Verified & Recorded
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[44px] py-3 rounded-full bg-[#B52A12] text-white font-bold text-xs border border-[#D9A52B] shadow-md hover:bg-[#8F1F0B] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Amount Banner */}
                <div className="p-3.5 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex justify-between items-center">
                  <div>
                    <p className="text-[11px] text-[#5C4E46] font-medium">
                      Contributing To
                    </p>
                    <p className="text-xs font-bold text-[#29211D]">
                      {categoryTitle}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#5C4E46] font-medium">
                      Amount
                    </p>
                    <p className="text-lg font-extrabold text-[#B52A12]">
                      ₹{amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Tab Switcher */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/30 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setActiveTab("qr")}
                    className={`py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTab === "qr"
                        ? "bg-white text-[#B52A12] shadow-xs font-bold"
                        : "text-[#5C4E46] hover:text-[#29211D]"
                    }`}
                  >
                    <QrCode size={15} /> QR Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("apps")}
                    className={`py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTab === "apps"
                        ? "bg-white text-[#B52A12] shadow-xs font-bold"
                        : "text-[#5C4E46] hover:text-[#29211D]"
                    }`}
                  >
                    <Smartphone size={15} /> UPI Apps
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("gateway")}
                    className={`py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTab === "gateway"
                        ? "bg-white text-[#B52A12] shadow-xs font-bold"
                        : "text-[#5C4E46] hover:text-[#29211D]"
                    }`}
                  >
                    <CreditCard size={15} /> Card/Bank
                  </button>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* VIEW 1: DYNAMIC QR CODE SCAN & PAY */}
                {activeTab === "qr" && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D9A52B]/35 text-center space-y-3.5 shadow-xs">
                    <div className="inline-block p-3 rounded-2xl bg-white shadow-sm border border-[#D9A52B]/40">
                      <QRCodeSVG
                        value={upiUri}
                        size={164}
                        level="H"
                        includeMargin={true}
                      />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#29211D]">
                        Scan with PhonePe, Paytm, Google Pay, or BHIM
                      </p>
                      <p className="text-[11px] text-[#5C4E46] mt-0.5">
                        Payable Amount:{" "}
                        <span className="font-extrabold text-[#B52A12]">
                          ₹{amount.toLocaleString("en-IN")}
                        </span>
                      </p>
                    </div>

                    {/* Copy UPI VPA Box */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF2E0]/70 border border-[#D9A52B]/30 text-xs">
                      <div className="text-left">
                        <p className="text-[10px] text-[#5C4E46]">
                          UPI ID (VPA)
                        </p>
                        <p className="font-mono font-bold text-[#29211D] text-xs">
                          {officialUpiVpa}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(officialUpiVpa)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#D9A52B]/50 text-[#B52A12] font-bold hover:bg-[#B52A12] hover:text-white transition-colors flex items-center gap-1 text-xs cursor-pointer"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}{" "}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>

                    {/* Donor Info & UTR Verification */}
                    <form
                      onSubmit={handleVerifyUtr}
                      className="pt-3 border-t border-[#D9A52B]/25 text-left space-y-2.5"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            value={donorName}
                            onChange={(e) => setDonorName(e.target.value)}
                            placeholder="Ramesh Patel"
                            className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                            Mobile No.
                          </label>
                          <input
                            type="tel"
                            value={donorPhone}
                            onChange={(e) => setDonorPhone(e.target.value)}
                            placeholder="9876543210"
                            className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                          Email (for receipt, optional)
                        </label>
                        <input
                          type="email"
                          value={donorEmail}
                          onChange={(e) => setDonorEmail(e.target.value)}
                          placeholder="ramesh@example.com"
                          className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                          12-Digit UTR Number{" "}
                          <span className="text-[#5C4E46] font-normal">
                            (After Payment)
                          </span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={12}
                            value={utrNumber}
                            onChange={(e) =>
                              setUtrNumber(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="423456789012"
                            className="flex-1 px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 font-mono text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                          />
                          <button
                            type="submit"
                            disabled={loading || utrNumber.length !== 12}
                            className="px-4 py-2 rounded-lg bg-[#B52A12] text-white font-bold text-xs hover:bg-[#8F1F0B] disabled:opacity-50 cursor-pointer"
                          >
                            {loading ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              "Confirm UTR"
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}

                {/* VIEW 2: INSTANT MOBILE UPI APPS */}
                {activeTab === "apps" && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#5C4E46] text-center font-medium">
                      Tap to open directly in your mobile UPI app:
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          {
                            key: "phonepe",
                            label: "PhonePe",
                            badge: "P",
                            cls: "bg-[#FAF2E0] text-[#B52A12]",
                          },
                          {
                            key: "gpay",
                            label: "Google Pay",
                            badge: "G",
                            cls: "bg-emerald-50 text-emerald-700",
                          },
                          {
                            key: "paytm",
                            label: "Paytm UPI",
                            badge: "₹",
                            cls: "bg-sky-50 text-sky-700",
                          },
                          {
                            key: "bhim",
                            label: "BHIM UPI",
                            badge: "B",
                            cls: "bg-amber-50 text-amber-700",
                          },
                        ] as const
                      ).map((appItem) => (
                        <button
                          key={appItem.key}
                          type="button"
                          onClick={() => handleOpenApp(appItem.key)}
                          className="p-3.5 rounded-xl bg-[#FFF9EC] border border-[#D9A52B]/40 hover:border-[#B52A12] flex items-center gap-3 transition-all text-left cursor-pointer"
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${appItem.cls}`}
                          >
                            {appItem.badge}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#29211D]">
                              {appItem.label}
                            </p>
                            <p className="text-[10px] text-[#5C4E46] flex items-center gap-0.5">
                              Open App <ExternalLink size={9} />
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* VIEW 3: CARDS & NETBANKING GATEWAY (DEMO + RAZORPAY) */}
                {activeTab === "gateway" && (
                  <div className="p-5 rounded-2xl bg-white border border-[#D9A52B]/35 space-y-3.5">
                    <div className="text-center">
                      <CreditCard
                        size={28}
                        className="mx-auto text-[#B52A12] mb-1.5"
                      />
                      <h4 className="font-bold text-[#29211D] text-sm">
                        Card, Net Banking & Instant Gateway
                      </h4>
                      <p className="text-xs text-[#5C4E46] mt-0.5">
                        Pay securely via Visa, Mastercard, RuPay, or Net
                        Banking.
                      </p>
                    </div>

                    <div className="space-y-2.5 text-left">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          placeholder="e.g. Ramesh Chaudhary"
                          className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                            Mobile Number *
                          </label>
                          <input
                            type="tel"
                            required
                            value={donorPhone}
                            onChange={(e) => setDonorPhone(e.target.value)}
                            placeholder="9876543210"
                            className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#29211D] mb-1">
                            Email (Optional)
                          </label>
                          <input
                            type="email"
                            value={donorEmail}
                            onChange={(e) => setDonorEmail(e.target.value)}
                            placeholder="donor@mail.com"
                            className="w-full px-3 py-2 rounded-lg bg-[#FFF9EC] border border-[#29211D]/15 text-xs text-[#29211D] focus:outline-none focus:border-[#B52A12]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGatewayPay}
                      disabled={loading}
                      className="w-full min-h-[44px] py-3 rounded-full bg-[#B52A12] text-white font-bold text-xs border border-[#D9A52B] shadow-md hover:bg-[#8F1F0B] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Lock size={15} />
                      )}
                      Proceed to Gateway (₹{amount.toLocaleString("en-IN")})
                    </button>
                  </div>
                )}

                {/* Security Footer */}
                <div className="p-2.5 rounded-xl bg-[#FAF2E0]/60 border border-[#D9A52B]/25 flex items-center justify-center gap-2 text-[11px] text-[#5C4E46] text-center">
                  <ShieldCheck
                    size={14}
                    className="text-emerald-600 shrink-0"
                  />
                  <span>
                    100% Direct Mahasabha Account Transfer. Server-verified
                    records.
                  </span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
