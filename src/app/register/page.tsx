import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useStore, User } from "@/store/useStore";
import { Eye, EyeOff, Mail, Lock, User as UserIcon, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { syncUserProfile } from "@/lib/user";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser } = useStore();
  const navigate = useNavigate();

  const handleAuthSuccess = async (firebaseUser: any, displayName?: string) => {
    const userData: User = {
      id: firebaseUser.uid,
      name: displayName || firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Học viên",
      email: firebaseUser.email || "",
      xp: 0,
      level: 1,
      streakDays: 0,
      hearts: 5,
      role: "USER",
      avatar: firebaseUser.photoURL || undefined,
    };

    const syncedUser = await syncUserProfile(userData);
    setUser(syncedUser || userData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      return toast.error("Mật khẩu phải ít nhất 6 ký tự");
    }
    setLoading(true);
    try {
      const { auth, createUserWithEmailAndPassword, isFirebaseConfigured } = await import("@/lib/firebase");
      if (!isFirebaseConfigured || !auth) {
        toast.error("Bản demo local chưa gắn Firebase — hãy bấm 'Dùng thử ngay' nhé!");
        return;
      }
      const { updateProfile } = await import("firebase/auth");
      const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await updateProfile(userCredential.user, { displayName: form.name });
      await handleAuthSuccess(userCredential.user, form.name);

      toast.success("Tạo tài khoản thành công!");
      navigate("/");
    } catch (err: any) {
      toast.error("Lỗi đăng ký: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const { signInWithPopup, auth, googleProvider, isFirebaseConfigured } = await import("@/lib/firebase");
      if (!isFirebaseConfigured || !auth) {
        toast.error("Bản demo local chưa gắn Firebase — hãy bấm 'Dùng thử ngay' nhé!");
        return;
      }
      const result = await signInWithPopup(auth, googleProvider);
      await handleAuthSuccess(result.user);
      toast.success("Đăng nhập Google thành công!");
      navigate("/");
    } catch (e: any) {
      toast.error("Lỗi đăng nhập Google: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    setUser({
      id: "demo-1",
      name: "Học Viên Demo",
      email: "demo@khmerlearn.com",
      xp: 250,
      level: 3,
      streakDays: 7,
      hearts: 5,
      role: "USER",
      avatar: undefined,
    });
    toast.success("Đã vào chế độ Demo!");
    navigate("/");
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md space-y-4"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs sm:text-sm font-extrabold"
        >
          <ArrowLeft size={15} /> Quay lại trang chủ
        </Link>

        <div className="card p-6 sm:p-8">
          <div className="text-center mb-6">
            <img
              src="/kh-learn-logo.png"
              className="w-16 h-16 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] mx-auto mb-3 object-cover"
              alt="KH Learn Logo"
            />
            <h1 className="text-2xl font-black">
              Tạo tài khoản <span className="marker-highlight">mới</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium mt-1.5" style={{ color: "var(--text-muted)" }}>
              Bắt đầu học tiếng Khmer hoàn toàn miễn phí cùng KH Learn
            </p>
          </div>

          <div className="space-y-2.5 mb-5">
            <button onClick={handleDemo} type="button" className="btn-gold w-full text-sm">
              <Sparkles size={17} /> Dùng thử ngay (không cần đăng ký)
            </button>

            <button
              onClick={handleGoogleLogin}
              type="button"
              disabled={loading}
              className="btn-secondary w-full text-sm"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                  <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                    <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
                    <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.369 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
                    <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
                    <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
                  </g>
                </svg>
              )}
              Tiếp tục với Google
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-[2px]" style={{ background: "var(--border-soft)" }} />
            <span className="text-[11px] font-black uppercase" style={{ color: "var(--text-muted)" }}>
              Hoặc Email
            </span>
            <div className="flex-1 h-[2px]" style={{ background: "var(--border-soft)" }} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="relative">
              <UserIcon
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Tên hiển thị"
                className="w-full pl-11 pr-4 py-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] font-semibold outline-none focus:bg-[var(--card)]"
              />
            </div>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email"
                className="w-full pl-11 pr-4 py-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] font-semibold outline-none focus:bg-[var(--card)]"
              />
            </div>

            <div className="relative">
              <Lock
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type={show ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                className="w-full pl-11 pr-11 py-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] font-semibold outline-none focus:bg-[var(--card)]"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label="Hiện/ẩn mật khẩu"
                className="absolute right-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full text-sm sm:text-base">
              {loading ? "Đang tạo tài khoản..." : "Tạo tài khoản miễn phí"}
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm font-medium mt-5" style={{ color: "var(--text-muted)" }}>
            Đã có tài khoản?{" "}
            <Link to="/login" className="font-black underline" style={{ color: "var(--jade)" }}>
              Đăng nhập
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
