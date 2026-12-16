import { useEffect, useState, useRef } from "react";
import { useStore } from "@/store/useStore";
import {
  SEPAY_CONFIG,
  THANK_YOU_MESSAGE,
  buildSepayQRUrl,
  getPaymentCodeForUser,
  isLocalDevHost,
  isSepayBankConfigured,
} from "@/lib/sepay";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { updateUserStats } from "@/lib/user";
import {
  Crown,
  X,
  Copy,
  Check,
  Loader2,
  Sparkles,
  FlaskConical,
  Heart,
  QrCode,
} from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const PRESET_AMOUNTS = [20000, 50000, 100000, 200000];

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupportModal({ open, onClose }: SupportModalProps) {
  const { user, setUserElite } = useStore();
  const [amount, setAmount] = useState<number>(20000);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [paidInfo, setPaidInfo] = useState<{
    amount: number;
    message: string;
  } | null>(null);
  const [simulating, setSimulating] = useState(false);
  const confirmedRef = useRef(false);

  const paymentCode = getPaymentCodeForUser(user?.id);
  const isLocal = isLocalDevHost();
  const qrUrl = buildSepayQRUrl(amount, paymentCode);

  const handleConfirmSuccess = async (paidAmount: number, message?: string) => {
    if (confirmedRef.current) return;
    confirmedRef.current = true;

    const finalMsg = message || THANK_YOU_MESSAGE;
    setPaidInfo({ amount: paidAmount, message: finalMsg });
    setUserElite(paidAmount);

    if (user?.id && isFirebaseConfigured && db) {
      try {
        await updateUserStats(user.id, {
          isElite: true,
          eliteSince: user.eliteSince || new Date().toISOString(),
          totalDonated: (user.totalDonated || 0) + paidAmount,
        });
      } catch (err) {
        console.warn("Could not sync elite badge to user doc:", err);
      }
    }

    toast.success(finalMsg, { duration: 6000 });
  };

  // Register pending donation & listen for realtime SePay confirmation
  useEffect(() => {
    if (!open || !user) return;
    confirmedRef.current = false;
    setPaidInfo(null);

    let unsubFirestore: (() => void) | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    if (isFirebaseConfigured && db) {
      const donationRef = doc(db, "donations", paymentCode);
      // Save pending link so SePay webhook knows which Firebase uid owns this paymentCode
      setDoc(
        donationRef,
        {
          code: paymentCode,
          uid: user.id,
          userName: user.name,
          userEmail: user.email,
          expectedAmount: amount,
          status: "pending",
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch(() => {});

      unsubFirestore = onSnapshot(
        donationRef,
        (snap) => {
          const data = snap.data();
          if (data && data.status === "paid") {
            handleConfirmSuccess(
              Number(data.amount || amount),
              data.thankYouMessage || THANK_YOU_MESSAGE
            );
          }
        },
        (err) => {
          console.warn("Donation snapshot error:", err);
        }
      );
    }

    // Also poll local Vite dev simulator when testing on localhost
    if (isLocal) {
      pollTimer = setInterval(async () => {
        if (confirmedRef.current) return;
        try {
          const res = await fetch(
            `/api/sepay-status?code=${encodeURIComponent(paymentCode)}`
          );
          if (!res.ok) return;
          const ct = res.headers.get("content-type") || "";
          if (!ct.includes("application/json")) return;
          const data = await res.json();
          if (data?.paid && data?.record) {
            handleConfirmSuccess(
              Number(data.record.amount || amount),
              data.record.thankYouMessage || THANK_YOU_MESSAGE
            );
          }
        } catch {
          // ignore
        }
      }, 1500);
    }

    return () => {
      if (unsubFirestore) unsubFirestore();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [open, user?.id, paymentCode]);

  if (!open) return null;

  const copyText = (label: string, val: string) => {
    navigator.clipboard.writeText(val).then(() => {
      setCopiedField(label);
      toast.success(`Đã sao chép ${label}`);
      setTimeout(() => setCopiedField(null), 1800);
    });
  };

  const handleSimulateLocalPayment = async () => {
    if (!user) return;
    setSimulating(true);
    try {
      const sepayPayload = {
        id: Math.floor(100000 + Math.random() * 900000),
        gateway: SEPAY_CONFIG.bank,
        transactionDate: new Date().toISOString().replace("T", " ").slice(0, 19),
        accountNumber: SEPAY_CONFIG.accountNumber,
        code: paymentCode,
        content: `${paymentCode} UNG HO KH LEARN`,
        transferType: "in",
        transferAmount: amount,
        referenceCode: `TEST.${Date.now()}`,
      };

      const res = await fetch("/api/sepay-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sepayPayload),
      });

      if (!res.ok) throw new Error("Webhook local lỗi");

      // Also update Firestore directly in local test if Firebase is configured
      if (isFirebaseConfigured && db) {
        await setDoc(
          doc(db, "donations", paymentCode),
          {
            code: paymentCode,
            uid: user.id,
            userName: user.name,
            userEmail: user.email,
            status: "paid",
            amount,
            gateway: `${SEPAY_CONFIG.bank} (Test)`,
            thankYouMessage: THANK_YOU_MESSAGE,
            paidAt: new Date().toISOString(),
          },
          { merge: true }
        ).catch(() => {});
      }

      await handleConfirmSuccess(amount, THANK_YOU_MESSAGE);
    } catch (err: any) {
      toast.error("Lỗi giả lập: " + (err?.message || "Không kết nối được"));
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ background: "rgba(15, 31, 56, 0.65)", backdropFilter: "blur(3px)" }}
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-5 sm:p-6 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-[var(--border-soft)]">
          <div className="flex items-center gap-2">
            <span
              className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center"
              style={{ background: "var(--main-hi)", color: "#0F1F38" }}
            >
              <Crown size={18} />
            </span>
            <div>
              <h2 className="font-black text-base sm:text-lg leading-tight">
                Thành viên Ưu tú
              </h2>
              <p className="text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
                Xác nhận tự động 2–5 giây qua SePay
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        {!user ? (
          <div className="text-center py-6 space-y-4">
            <p className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>
              Vui lòng đăng nhập tài khoản trước để hệ thống tự động gắn danh hiệu{" "}
              <strong style={{ color: "var(--text)" }}>👑 Thành viên Ưu tú</strong> cho bạn!
            </p>
            <Link to="/login" onClick={onClose} className="btn-primary w-full text-sm">
              Đăng nhập ngay
            </Link>
          </div>
        ) : paidInfo ? (
          <div className="text-center py-4 space-y-4">
            <div
              className="w-20 h-20 rounded-full border-2 border-[var(--border)] shadow-[var(--shadow-sm)] mx-auto flex items-center justify-center"
              style={{ background: "var(--main-hi)", color: "#0F1F38" }}
            >
              <Crown size={38} />
            </div>

            <div className="space-y-1.5">
              <span className="badge badge-gold">
                <Sparkles size={12} /> THANH TOÁN TỰ ĐỘNG THÀNH CÔNG
              </span>
              <h3 className="text-xl sm:text-2xl font-black leading-snug pt-1">
                {paidInfo.message}
              </h3>
              <p className="text-xs sm:text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                Tài khoản <strong style={{ color: "var(--text)" }}>{user.name}</strong> đã chính thức được vinh danh vào mục{" "}
                <strong style={{ color: "var(--jade)" }}>👑 Thành viên Ưu tú</strong>!
              </p>
            </div>

            <div
              className="p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-between text-xs sm:text-sm font-extrabold"
              style={{ background: "var(--jade-soft)" }}
            >
              <span className="flex items-center gap-1.5">
                <Heart size={15} className="fill-current" style={{ color: "var(--lotus)" }} />
                Đã ủng hộ
              </span>
              <span>{paidInfo.amount.toLocaleString("vi-VN")}đ</span>
            </div>

            <button onClick={onClose} className="btn-primary w-full text-sm">
              Hoàn tất & Xem huy hiệu
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Amount presets */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                Chọn mức ủng hộ tùy tâm
              </p>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className="py-2 px-1 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-xs transition-all"
                    style={{
                      background: amount === val ? "var(--main-hi)" : "var(--bg)",
                      color: amount === val ? "#0F1F38" : "var(--text)",
                      boxShadow: amount === val ? "var(--shadow-sm)" : "none",
                    }}
                  >
                    {val / 1000}k
                  </button>
                ))}
              </div>
            </div>

            {/* VietQR via SePay */}
            <div
              className="p-4 rounded-[var(--radius-lg)] border-2 border-[var(--border)] text-center space-y-3"
              style={{ background: "var(--bg)" }}
            >
              <div className="inline-flex items-center gap-1.5 badge badge-green text-[11px]">
                <QrCode size={12} /> Quét mã VietQR — Tự động xác nhận
              </div>

              <div className="w-52 h-52 mx-auto rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-white p-2 flex items-center justify-center overflow-hidden">
                <img
                  src={qrUrl}
                  alt="VietQR SePay"
                  className="w-full h-full object-contain"
                />
              </div>

              {!isSepayBankConfigured && (
                <p className="text-[11px] font-bold px-2 py-1 rounded bg-[var(--warning-soft)] border border-[var(--border)]">
                  Đang dùng số tài khoản mẫu — cài <code>VITE_SEPAY_BANK</code> &{" "}
                  <code>VITE_SEPAY_ACCOUNT</code> trên Vercel để nhận tiền thật.
                </p>
              )}

              <div className="space-y-1.5 text-left text-xs">
                <div className="flex items-center justify-between p-2 rounded-[var(--radius-base)] border border-[var(--border-soft)] bg-[var(--card)]">
                  <span style={{ color: "var(--text-muted)" }}>Ngân hàng</span>
                  <span className="font-black">
                    {SEPAY_CONFIG.bank} • {SEPAY_CONFIG.accountName}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-[var(--radius-base)] border border-[var(--border-soft)] bg-[var(--card)]">
                  <span style={{ color: "var(--text-muted)" }}>Số tài khoản</span>
                  <button
                    type="button"
                    onClick={() => copyText("Số tài khoản", SEPAY_CONFIG.accountNumber)}
                    className="inline-flex items-center gap-1.5 font-black hover:underline"
                  >
                    {SEPAY_CONFIG.accountNumber}
                    {copiedField === "Số tài khoản" ? (
                      <Check size={13} style={{ color: "var(--jade)" }} />
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>

                <div
                  className="flex items-center justify-between p-2 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
                  style={{ background: "var(--warning-soft)" }}
                >
                  <span className="font-bold">Nội dung CK (bắt buộc)</span>
                  <button
                    type="button"
                    onClick={() => copyText("Nội dung CK", paymentCode)}
                    className="inline-flex items-center gap-1.5 font-black text-sm hover:underline"
                    style={{ color: "var(--jade)" }}
                  >
                    {paymentCode}
                    {copiedField === "Nội dung CK" ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Live waiting status */}
            <div
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-extrabold"
              style={{ background: "var(--jade-soft)" }}
            >
              <Loader2 size={15} className="animate-spin" style={{ color: "var(--jade)" }} />
              <span>Đang chờ ngân hàng báo về SePay tự động...</span>
            </div>

            {/* Local dev simulator button — hidden on production */}
            {isLocal && (
              <button
                type="button"
                disabled={simulating}
                onClick={handleSimulateLocalPayment}
                className="btn-gold w-full text-xs sm:text-sm"
              >
                {simulating ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <FlaskConical size={15} />
                )}
                Test giả lập chuyển khoản SePay thành công (Local)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
