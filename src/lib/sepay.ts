export const THANK_YOU_MESSAGE =
  "Cảm ơn bạn rất nhiều, chúc bạn 1 ngày tốt lành";

export const SEPAY_CONFIG = {
  bank: (import.meta.env.VITE_SEPAY_BANK || "MBBank").trim(),
  accountNumber: (import.meta.env.VITE_SEPAY_ACCOUNT || "0123456789").trim(),
  accountName: (import.meta.env.VITE_SEPAY_ACCOUNT_NAME || "CHAU VA DUT").trim(),
};

export const isSepayBankConfigured = Boolean(
  import.meta.env.VITE_SEPAY_BANK && import.meta.env.VITE_SEPAY_ACCOUNT
);

/**
 * Deterministic bank-safe payment code per user (e.g. KHL8F3A2C)
 * SePay scans bank transfer descriptions for this exact token.
 */
export function getPaymentCodeForUser(userId?: string | null): string {
  if (!userId) return "KHLGUEST";
  const cleaned = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const suffix =
    cleaned.length >= 6
      ? cleaned.slice(-6)
      : (cleaned + "KHMER1").slice(0, 6);
  return `KHL${suffix}`;
}

/**
 * Build official free SePay VietQR image URL
 */
export function buildSepayQRUrl(amount: number, content: string): string {
  const params = new URLSearchParams({
    acc: SEPAY_CONFIG.accountNumber,
    bank: SEPAY_CONFIG.bank,
    des: content,
    template: "compact",
  });
  if (amount > 0) {
    params.set("amount", String(Math.round(amount)));
  }
  return `https://qr.sepay.vn/img?${params.toString()}`;
}

export function isLocalDevHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h.startsWith("192.168.");
}
