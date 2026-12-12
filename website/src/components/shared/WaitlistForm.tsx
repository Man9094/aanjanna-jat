"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  SubscriptionService,
  type SubscriptionSource,
} from "@/services/subscription.service";
import { useLanguage } from "@/context/LanguageContext";

interface WaitlistFormProps {
  source: SubscriptionSource;
}

export default function WaitlistForm({ source }: WaitlistFormProps) {
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setStatus("idle");
    setErrorMsg("");

    try {
      await SubscriptionService.subscribe({
        email: email.trim(),
        source,
      });
      setStatus("success");
      setEmail("");
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to register email right now."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-center justify-center gap-3"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder={
            language === "hi"
              ? "सूचना पाने हेतु ईमेल दर्ज करें..."
              : language === "gu"
              ? "માહિતી માટે ઇમેઇલ દાખલ કરો..."
              : "Enter your email to get notified"
          }
          aria-label="Email address for launch notification"
          className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#B52A12] text-white font-bold text-xs sm:text-sm border border-[#D9A52B] shadow-sm hover:bg-[#8F1F0B] transition-all shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          {language === "hi"
            ? "सूचित करें"
            : language === "gu"
            ? "જાણ કરો"
            : "Notify Me"}
        </button>
      </form>

      {status === "success" && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 size={14} />
          {language === "hi"
            ? "आपका ईमेल सफलतापूर्वक पंजीकृत कर लिया गया है!"
            : language === "gu"
            ? "તમારું ઇમેઇલ સફળતાપૂર્વક નોંધાઈ ગયું છે!"
            : "You're on the official launch notification list!"}
        </p>
      )}

      {status === "error" && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700">
          <AlertCircle size={14} />
          {errorMsg}
        </p>
      )}
    </div>
  );
}
