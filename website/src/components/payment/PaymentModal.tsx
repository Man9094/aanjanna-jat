"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Info, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WhatsApp } from "@/components/shared/BrandIcons";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryTitle: string;
  amount: number;
}

/**
 * PaymentModal — displays contribution details without unverified QR codes or fallback UPI VPAs.
 * Online QR/gateway capture should only be enabled once official verified credentials are supplied.
 */
export default function PaymentModal({
  isOpen,
  onClose,
  categoryTitle,
  amount,
}: PaymentModalProps) {
  const { language } = useLanguage();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#29211D]/80">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white border border-[#D9A52B]/40 shadow-2xl"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between p-4 border-b border-[#D9A52B]/30 bg-[#FAF2E0]">
            <h3 className="font-bold text-[#29211D] text-sm font-display">
              {language === "hi"
                ? "आधिकारिक सहयोग विवरण"
                : language === "gu"
                ? "સત્તાવાર સહયોગ વિગત"
                : "Official Contribution Notice"}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#5C4E46] hover:text-[#29211D] hover:bg-white/70 cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex justify-between items-center">
              <div>
                <p className="text-[11px] text-[#5C4E46] font-medium">
                  {language === "hi" ? "सहयोग प्रकल्प" : language === "gu" ? "સહયોગ પ્રકલ્પ" : "Initiative"}
                </p>
                <p className="text-xs font-bold text-[#29211D]">{categoryTitle}</p>
              </div>
              {amount > 0 && (
                <div className="text-right">
                  <p className="text-lg font-extrabold text-[#B52A12] tabular-nums">
                    ₹{amount.toLocaleString("en-IN")}
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#FFF9EC] border border-[#D9A52B]/35 flex items-start gap-3">
              <Info size={18} className="text-[#B52A12] shrink-0 mt-0.5" />
              <p className="text-xs text-[#5C4E46] leading-relaxed">
                {language === "hi"
                  ? "सत्यापित आधिकारिक भुगतान क्यूआर एवं बैंक विवरण महासभा कार्यालय द्वारा अनुमोदित होने के पश्चात यहाँ सक्रिय किए जाएंगे।"
                  : language === "gu"
                  ? "પ્રમાણિત સત્તાવાર ચુકવણી વિગતો મહાસભા કાર્યાલયની મંજૂરી પછી અહીં સક્રિય કરવામાં આવશે."
                  : "Official payment QR and bank transfer credentials will be enabled here once formally verified by the Mahasabha office."}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <a
                href="https://wa.me/918788594494"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B52A12] text-white text-xs font-semibold hover:bg-[#8F1F0B] transition-colors"
              >
                <WhatsApp size={14} />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#FAF2E0] text-[#29211D] text-xs font-semibold hover:bg-[#F5E8CE] transition-colors cursor-pointer"
              >
                {language === "hi" ? "बंद करें" : language === "gu" ? "બંધ કરો" : "Close"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
