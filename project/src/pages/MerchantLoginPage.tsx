import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

export function MerchantLoginPage() {
  const { t, lang } = useI18n();
  const toast = useToast();
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    const fn = mode === "login" ? signIn : signUp;
    const { error } = await fn(email, password);
    setLoading(false);
    if (error) {
      toast.show(error, "error");
      return;
    }
    toast.show(mode === "login" ? "✅" : "✅", "success");
    navigate("/merchant/dashboard");
  };

  return (
    <div className="px-4 pb-24 pt-3">
      <div className="mb-4 flex items-center gap-2">
        <Link to="/" className="text-slate-400">←</Link>
        <h1 className="text-lg font-extrabold text-white">
          {mode === "login" ? t("login") : t("signup")}
        </h1>
      </div>

      <div className="mt-8 rounded-3xl bg-gradient-to-b from-midnight-800/60 to-midnight-900/60 p-6 border border-white/5">
        <div className="mb-6 flex rounded-xl bg-midnight-900/60 p-1">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${mode === "login" ? "bg-neon-cyan/20 text-cyan-300" : "text-slate-500"}`}
          >
            {t("login")}
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${mode === "signup" ? "bg-neon-pink/20 text-pink-300" : "text-slate-500"}`}
          >
            {t("signup")}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("email")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="merchant@example.com"
              className="w-full rounded-xl bg-midnight-800/80 px-3 py-3 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-cyan/50 transition"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-midnight-800/80 px-3 py-3 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-pink/50 transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-neon-cyan to-neon-blue py-3 text-sm font-bold text-midnight-950 shadow-neon transition active:scale-95 disabled:opacity-50"
          >
            {loading ? t("loading") : mode === "login" ? t("login") : t("signup")}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
          <button
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="font-bold text-cyan-300 underline"
          >
            {mode === "login" ? t("signup") : t("login")}
          </button>
        </p>

        <div className="mt-4 text-center">
          <Link to="/merchant/register" className="text-[11px] text-pink-300 underline">
            {lang === "zh" ? "还没有店铺？免费入驻" : "No bar yet? Join free"}
          </Link>
        </div>
      </div>
    </div>
  );
}
