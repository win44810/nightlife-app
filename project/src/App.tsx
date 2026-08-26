import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { I18nProvider } from "./context/I18nContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { LangSwitch } from "./components/LangSwitch";
import { HomePage } from "./pages/HomePage";
import { BarDetailPage } from "./pages/BarDetailPage";
import { MerchantRegisterPage } from "./pages/MerchantRegisterPage";
import { MerchantLoginPage } from "./pages/MerchantLoginPage";
import { MerchantDashboardPage } from "./pages/MerchantDashboardPage";

function TopBar() {
  const { user, signOut } = useAuth();
  return (
    <header className="sticky top-0 z-40 glass border-b border-white/5">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl">🌙</span>
          <span className="text-sm font-extrabold tracking-tight">
            <span className="neon-text-cyan">夜蒲</span>
            <span className="ml-1 text-slate-300">MY</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to="/merchant/dashboard"
              className="glass rounded-full px-3 py-1.5 text-xs font-medium text-cyan-300 active:scale-95"
            >
              商家台
            </Link>
          ) : (
            <Link
              to="/merchant/login"
              className="glass rounded-full px-3 py-1.5 text-xs font-medium text-slate-300 active:scale-95"
            >
              商家登录
            </Link>
          )}
          <LangSwitch />
        </div>
      </div>
    </header>
  );
}

function MerchantSidebar() {
  const location = useLocation();
  // hide on merchant pages (they have their own entry)
  if (location.pathname.startsWith("/merchant")) return null;
  return (
    <Link
      to="/merchant/register"
      className="fixed right-0 top-1/2 z-40 -translate-y-1/2 origin-right rotate-180 [writing-mode:vertical-rl] rounded-l-2xl bg-gradient-to-l from-neon-pink to-neon-magenta px-2.5 py-4 text-sm font-bold text-white shadow-neon-pink transition active:scale-95"
      style={{ textDecoration: "none" }}
    >
      🏪 商家免费入驻
    </Link>
  );
}

function AppRoutes() {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-midnight-950">
      <TopBar />
      <main className="min-h-[calc(100vh-56px)]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bar/:id" element={<BarDetailPage />} />
          <Route path="/merchant/register" element={<MerchantRegisterPage />} />
          <Route path="/merchant/login" element={<MerchantLoginPage />} />
          <Route path="/merchant/dashboard" element={<MerchantDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <MerchantSidebar />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
