import { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { isPromoExpired, isPromoLiveToday } from "../lib/time";
import type { Bar, Promotion } from "../lib/types";

type Tab = "active" | "pending" | "expired";

export function MerchantDashboardPage() {
  const { t, lang, dayName } = useI18n();
  const toast = useToast();
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [bars, setBars] = useState<Bar[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("active");
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);
  const [showPromoForm, setShowPromoForm] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: barData } = await supabase
      .from("bars")
      .select("*")
      .eq("merchant_id", user.id)
      .order("created_at", { ascending: false });
    setBars((barData as Bar[]) ?? []);
    if (barData && barData.length > 0) {
      const barIds = barData.map((b) => b.id);
      const { data: p } = await supabase
        .from("promotions")
        .select("*")
        .in("bar_id", barIds)
        .order("created_at", { ascending: false });
      setPromos((p as Promotion[]) ?? []);
    } else {
      setPromos([]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/merchant/login");
      return;
    }
    fetchData();
  }, [user, authLoading, navigate, fetchData]);

  // categorize promos
  const categorized = useMemo(() => {
    const active: Promotion[] = [];
    const pending: Promotion[] = [];
    const expired: Promotion[] = [];
    promos.forEach((p) => {
      if (p.status === "pending") pending.push(p);
      else if (p.status === "active") {
        if (isPromoExpired(p.valid_days, p.end_time)) expired.push(p);
        else active.push(p);
      } else if (p.status === "expired") expired.push(p);
    });
    return { active, pending, expired };
  }, [promos]);

  const currentList = categorized[tab];

  const handleApprove = async (promo: Promotion) => {
    const { error } = await supabase
      .from("promotions")
      .update({ status: "active", updated_at: new Date().toISOString() })
      .eq("id", promo.id);
    if (error) {
      toast.show(t("submitError"), "error");
      return;
    }
    toast.show(lang === "zh" ? "已开通，消费者可见" : "Activated & visible", "success");
    fetchData();
  };

  const handleDelete = async (promo: Promotion) => {
    if (!confirm(t("confirmDelete"))) return;
    const { error } = await supabase.from("promotions").delete().eq("id", promo.id);
    if (error) {
      toast.show(t("submitError"), "error");
      return;
    }
    toast.show("✅", "success");
    fetchData();
  };

  const handleSavePromo = async (data: Partial<Promotion>, barId: string, promoId?: string) => {
    if (promoId) {
      const { error } = await supabase
        .from("promotions")
        .update({ ...data, status: "pending", updated_at: new Date().toISOString() })
        .eq("id", promoId);
      if (error) {
        toast.show(t("submitError"), "error");
        return;
      }
      toast.show(lang === "zh" ? "已更新，重新审核中" : "Updated, re-pending", "success");
    } else {
      const { error } = await supabase.from("promotions").insert({
        bar_id: barId,
        title: data.title || "New Promo",
        description: data.description || "",
        poster_url: data.poster_url || "",
        end_time: data.end_time || "23:59",
        valid_days: data.valid_days || [1, 2, 3, 4, 5, 6, 0],
        status: "pending",
        tier: "RM49/month",
      });
      if (error) {
        toast.show(t("submitError"), "error");
        return;
      }
      toast.show(t("submitSuccess"), "success");
    }
    setShowPromoForm(false);
    setEditingPromo(null);
    fetchData();
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  if (authLoading || loading) {
    return <div className="p-4"><div className="h-40 rounded-2xl shimmer-bg" /></div>;
  }

  const tabs: { key: Tab; label: string; count: number; color: string }[] = [
    { key: "active", label: t("activePromos"), count: categorized.active.length, color: "text-emerald-300" },
    { key: "pending", label: t("pendingPromos"), count: categorized.pending.length, color: "text-amber-300" },
    { key: "expired", label: t("expiredPromos"), count: categorized.expired.length, color: "text-slate-400" },
  ];

  return (
    <div className="px-4 pb-24 pt-3">
      {/* header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-white">
          <span className="neon-text-cyan">📊</span> {t("merchantDashboard")}
        </h1>
        <div className="flex items-center gap-2">
          <Link to="/merchant/register" className="rounded-full bg-neon-pink/20 px-3 py-1.5 text-xs font-bold text-pink-300 neon-border-pink">
            + {t("createBar")}
          </Link>
          <button onClick={handleLogout} className="glass rounded-full px-3 py-1.5 text-xs text-slate-400">
            {t("logout")}
          </button>
        </div>
      </div>

      {/* my bars */}
      <section className="mb-5">
        <h2 className="mb-2 text-xs font-bold text-slate-400">{t("myBars")}</h2>
        {bars.length === 0 ? (
          <div className="rounded-2xl bg-midnight-800/40 p-6 text-center">
            <p className="text-sm text-slate-500">{t("noBars")}</p>
            <Link
              to="/merchant/register"
              className="mt-3 inline-block rounded-xl bg-gradient-to-r from-neon-pink to-neon-magenta px-5 py-2.5 text-sm font-bold text-white shadow-neon-pink"
            >
              🏪 {t("merchantJoin")}
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {bars.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-2xl bg-midnight-800/60 p-3 border border-white/5">
                {b.logo_url ? (
                  <img src={b.logo_url} alt={b.name} className="h-12 w-12 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-midnight-700">🏪</div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{b.name}</p>
                  <p className="text-[11px] text-slate-400">{b.area} · {b.region.split(" ")[0]}</p>
                </div>
                <Link to={`/bar/${b.id}`} className="text-[11px] text-cyan-300">查看</Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* add promo button */}
      {bars.length > 0 && (
        <button
          onClick={() => { setEditingPromo(null); setShowPromoForm(true); }}
          className="mb-4 w-full rounded-2xl bg-gradient-to-r from-neon-cyan/20 to-neon-blue/10 py-3 text-sm font-bold text-cyan-300 neon-border-cyan active:scale-95 transition"
        >
          + {t("addPromo")}
        </button>
      )}

      {/* tabs */}
      {bars.length > 0 && (
        <div className="mb-4 flex gap-2">
          {tabs.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`flex-1 rounded-xl py-2.5 text-[11px] font-bold transition ${
                tab === tb.key
                  ? "bg-midnight-700 text-white border border-white/10"
                  : "glass text-slate-500"
              }`}
            >
              <span className={tab === tb.key ? tb.color : ""}>{tb.label}</span>
              <span className="ml-1 rounded-full bg-midnight-900/60 px-1.5 text-[10px]">{tb.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* promo list */}
      {bars.length > 0 && currentList.length === 0 && (
        <div className="rounded-2xl bg-midnight-800/40 p-8 text-center text-sm text-slate-500">
          {tab === "expired" ? t("noPromos") : t("noPromos")}
        </div>
      )}

      <div className="space-y-3">
        {currentList.map((p) => {
          const bar = bars.find((b) => b.id === p.bar_id);
          const expired = tab === "expired";
          const todayLive = isPromoLiveToday(p.valid_days);
          return (
            <div
              key={p.id}
              className={`overflow-hidden rounded-2xl border bg-midnight-800/60 ${
                expired ? "border-slate-600/30 opacity-70" : p.status === "pending" ? "border-amber-400/30" : "border-emerald-400/30"
              }`}
            >
              {p.poster_url && (
                <div className="h-28 w-full overflow-hidden">
                  <img src={p.poster_url} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                </div>
              )}
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className={`text-sm font-bold ${expired ? "text-slate-400" : "text-white"}`}>{p.title}</h3>
                    <p className="text-[11px] text-slate-500">{bar?.name}</p>
                  </div>
                  <StatusBadge status={p.status} expired={expired} t={t} />
                </div>
                {p.description && <p className="mt-1 text-xs text-slate-400 line-clamp-2">{p.description}</p>}
                <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                  <span>⏰ {p.end_time}</span>
                  <span>·</span>
                  <span>{p.valid_days.map((d) => dayName(d)).join("/")}</span>
                  {todayLive && !expired && (
                    <span className="ml-auto rounded-full bg-neon-cyan/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                      {t("validToday")}
                    </span>
                  )}
                </div>

                {/* actions */}
                <div className="mt-3 flex gap-2">
                  {p.status === "pending" && (
                    <button
                      onClick={() => handleApprove(p)}
                      className="flex-1 rounded-lg bg-emerald-500/15 py-2 text-[11px] font-bold text-emerald-300 border border-emerald-400/30 active:scale-95"
                    >
                      ✓ {t("approveSimulate")}
                    </button>
                  )}
                  <button
                    onClick={() => { setEditingPromo(p); setShowPromoForm(true); }}
                    className="flex-1 rounded-lg bg-neon-cyan/15 py-2 text-[11px] font-bold text-cyan-300 border border-neon-cyan/30 active:scale-95"
                  >
                    ✏️ {t("edit")}
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="rounded-lg bg-rose-500/15 px-3 py-2 text-[11px] font-bold text-rose-300 border border-rose-400/30 active:scale-95"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* promo form modal */}
      {showPromoForm && bars.length > 0 && (
        <PromoFormModal
          bars={bars}
          editing={editingPromo}
          onSave={handleSavePromo}
          onClose={() => { setShowPromoForm(false); setEditingPromo(null); }}
        />
      )}
    </div>
  );
}

function StatusBadge({ status, expired, t }: { status: string; expired: boolean; t: (k: any) => string }) {
  if (expired || status === "expired") {
    return <span className="shrink-0 rounded-full bg-slate-600/30 px-2 py-0.5 text-[10px] font-bold text-slate-400">{t("expired")}</span>;
  }
  if (status === "pending") {
    return <span className="shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/40">{t("pending")}</span>;
  }
  return <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-400/40">{t("active")}</span>;
}

// ---- Promo form modal ----
import { TagPicker } from "../components/TagPicker";
import { ImageInput } from "../components/ImageInput";

const DAYS = [1, 2, 3, 4, 5, 6, 0];

function PromoFormModal({
  bars,
  editing,
  onSave,
  onClose,
}: {
  bars: Bar[];
  editing: Promotion | null;
  onSave: (data: Partial<Promotion>, barId: string, promoId?: string) => void;
  onClose: () => void;
}) {
  const { t, lang, dayName } = useI18n();
  const [barId, setBarId] = useState(editing?.bar_id ?? bars[0]?.id ?? "");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [poster, setPoster] = useState(editing?.poster_url ?? "");
  const [endTime, setEndTime] = useState(editing?.end_time ?? "23:59");
  const [validDays, setValidDays] = useState<number[]>(editing?.valid_days ?? [1, 2, 3, 4, 5, 6, 0]);

  const toggleDay = (d: number) => {
    setValidDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const inputCls = "w-full rounded-xl bg-midnight-800/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-cyan/50 transition";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-midnight-950/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-midnight-900 border-t border-white/10 p-5 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">{editing ? t("edit") : t("addPromo")}</h2>
          <button onClick={onClose} className="text-slate-500">✕</button>
        </div>

        <div className="space-y-3">
          {bars.length > 1 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("storeName")}</label>
              <select value={barId} onChange={(e) => setBarId(e.target.value)} className={inputCls}>
                {bars.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("promoTitle")}</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Tiger Bucket RM88" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("promoDesc")}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls} />
          </div>

          <ImageInput label={t("promoPoster")} value={poster} onChange={setPoster} />

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("endTime")}</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">{t("validDays")}</label>
            <div className="flex gap-1.5">
              {DAYS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`h-9 w-9 rounded-lg text-xs font-bold transition active:scale-90 ${
                    validDays.includes(d) ? "bg-neon-pink/25 text-pink-300 neon-border-pink" : "glass text-slate-500"
                  }`}
                >
                  {dayName(d)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-xl bg-midnight-700 py-3 text-sm font-semibold text-slate-300">
            {t("cancel")}
          </button>
          <button
            onClick={() => onSave({ title, description, poster_url: poster, end_time: endTime, valid_days: validDays }, barId, editing?.id)}
            className="flex-1 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-blue py-3 text-sm font-bold text-midnight-950 shadow-neon"
          >
            {t("save")}
          </button>
        </div>
        {editing && (
          <p className="mt-2 text-center text-[11px] text-amber-300/70">
            {lang === "zh" ? "编辑后状态将重置为审核中" : "Editing resets status to Pending"}
          </p>
        )}
      </div>
    </div>
  );
}
