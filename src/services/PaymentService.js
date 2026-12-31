/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
import { secureStorage } from "../utils/secureStorage";

export const PaymentService = {
  plans: {
    gold: { id: "gold", name: "Gold", price: "$19.99" },
    diamond: { id: "diamond", name: "Diamond", price: "$39.99" },
    royal: { id: "royal", name: "Royal", price: "$59.99" },
  },

  processPayment: async (paymentDetails = {}) => {
    const method = paymentDetails.method;
    const phone = String(paymentDetails.mobileNumber || paymentDetails.phone || "").trim();

    if (method === "easypaisa" || method === "jazzcash") {
      const phoneRegex = /^((\+92)|(0092)|(92)|(0))?3[0-9]{9}$/;
      if (!phoneRegex.test(phone)) {
        return {
          ok: false,
          status: "invalid_phone",
          message: "برائے مہربانی درست ایزی پیسہ/جیز کیش موبائل نمبر درج کریں۔",
        };
      }
    }

    const referenceId = `AZW-${Date.now().toString(36).toUpperCase()}`;
    const record = {
      referenceId,
      plan: paymentDetails.plan || "gold",
      method: method || "unknown",
      status: "pending_verification",
      createdAt: new Date().toISOString(),
    };

    const existing = secureStorage.getItem("pending_payments") || [];
    existing.unshift(record);
    secureStorage.setItem("pending_payments", existing.slice(0, 20));

    return {
      ok: true,
      verified: false,
      status: "pending_verification",
      referenceId,
      message: "درخواست ریکارڈ ہو گئی ہے۔ ادائیگی کی تصدیق کے بعد پریمیم فیچر فعال ہوگا۔",
    };
  },
};
