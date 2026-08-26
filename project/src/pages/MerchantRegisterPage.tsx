import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { TagPicker } from "../components/TagPicker";
import { ImageInput } from "../components/ImageInput";
import { BarCard } from "../components/BarCard";
import type { Bar, Promotion } from "../lib/types";

const UNIT_TAGS = ["Bucket 桶", "Tower 酒柱", "Jug 壶", "Mug 大杯", "Bottle 整瓶"];
const LIQUOR_TAGS = ["生啤 Draught", "烈酒 Spirit", "红酒 Wine", "鸡尾酒 Cocktail"];
const REGIONS = ["南马 Southern", "中马 Central", "东马 Eastern"];
const DAYS = [1, 2, 3, 4, 5, 6, 0];

export function MerchantRegisterPage() {
  const { t, lang, dayName } = useI18n();
  const toast = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [region, setRegion] = useState(REGIONS[1]);
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [signboard, setSignboard] = useState("");
  const [logo, setLogo] = useState("");
  const [poster, setPoster] = useState("");
  const [promoTitle, setPromoTitle] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [endTime, setEndTime] = useState("23:59");
  const [validDays, setValidDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 0]);
  const [gmaps, setGmaps] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [unitTags, setUnitTags] = useState<string[]>([]);
  const [liquorTags, setLiquorTags] = useState<string[]>([]);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // parse lat/lng from google maps URL
  const parseGmaps = (url: string) => {
    setGmaps(url);
    const m = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (m) {
      setLat(parseFloat(m[1]));
      setLng(parseFloat(m[2]));
    } else {
      const q = url.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (q) {
        setLat(parseFloat(q[1]));
        setLng(parseFloat(q[2]));
      }
    }
  };

  const toggleDay = (d: number) => {
    setValidDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  // live preview bar
  const previewBar: Bar = {
    id: "preview",
    merchant_id: user?.id ?? null,
    name: name || (lang === "zh" ? "你的店名" : "Your Store"),
    region,
    area: area || (lang === "zh" ? "区域" : "Area"),
    address,
    lat,
    lng,
    signboard_url: signboard,
    logo_url: logo,
    gallery_urls: poster ? [poster] : [],
    rating: 4.8,
    business_hours: "18:00-02:00",
    open_status: "open",
    google_maps_url: gmaps,
    whatsapp_number: whatsapp,
    unit_tags: unitTags,
    liquor_tags: liquorTags,
    created_at: new Date().toISOString(),
  };
  const previewPromo: Promotion = {
    id: "preview-p",
    bar_id: "preview",
    title: promoTitle || (lang === "zh" ? "你的主打优惠" : "Your Top Promo"),
    description: promoDesc,
    poster_url: poster,
    end_time: endTime,
    valid_days: validDays,
    status: "pending",
    tier: "RM49/month",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.show(t("loginPrompt"), "error");
      navigate("/merchant/login");
      return;
    }
    if (!name.trim()) {
      toast.show(lang === "zh" ? "请填写店名" : "Store name required", "error");
      return;
    }
    setSubmitting(true);
    const { data: barData, error: barErr } = await supabase
      .from("bars")
      .insert({
        merchant_id: user.id,
        name,
        region,
        area,
        address,
        lat,
        lng,
        signboard_url: signboard,
        logo_url: logo,
        gallery_urls: poster ? [poster] : [],
        rating: 4.8,
        google_maps_url: gmaps,
        whatsapp_number: whatsapp,
        unit_tags: unitTags,
        liquor_tags: liquorTags,
      })
      .select()
      .single();
    if (barErr || !barData) {
      toast.show(t("submitError"), "error");
      setSubmitting(false);
      return;
    }
    const { error: pErr } = await supabase.from("promotions").insert({
      bar_id: barData.id,
      title: promoTitle || name,
      description: promoDesc,
      poster_url: poster,
      end_time: endTime,
      valid_days: validDays,
      status: "pending",
      tier: "RM49/month",
    });
    if (pErr) {
      toast.show(t("submitError"), "error");
      setSubmitting(false);
      return;
    }
    toast.show(t("submitSuccess"), "success");
    setSubmitting(false);
    navigate("/merchant/dashboard");
  };

  return (
    <div className="px-4 pb-24 pt-3">
      <div className="mb-4 flex items-center gap-2">
        <Link to="/" className="text-slate-400">←</Link>
        <h1 className="text-lg font-extrabold text-white">
          <span className="neon-text-pink">🏪</span> {t("merchantJoin")}
        </h1>
      </div>

      {!user && (
        <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-300">
          {t("loginPrompt")} ·{" "}
          <Link to="/merchant/login" className="font-bold underline">{t("login")}</Link>
        </div>
      )}

      {/* live preview */}
      <div className="mb-5">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-cyan-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-cyan" />
          {t("preview")}
        </div>
        <div className="rounded-2xl bg-midnight-800/40 border border-white/5 p-2">
          <BarCard bar={previewBar} promotions={[previewPromo]} index={1} />
        </div>
      </div>

      {/* form */}
      <div className="space-y-4">
        <Field label={t("storeName")}>
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="The Sky Bar" />
        </Field>

        <Field label={t("region")}>
          <div className="flex gap-2">
            {REGIONS.map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRegion(r)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  region === r ? "bg-neon-cyan/20 text-cyan-300 neon-border-cyan" : "glass text-slate-400"
                }`}
              >
                {lang === "zh" ? r.split(" ")[0] : r.split(" ")[1]}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t("area")}>
          <input value={area} onChange={(e) => setArea(e.target.value)} className={inputCls} placeholder="SS15 / Mount Austin" />
        </Field>

        <Field label={t("address")}>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} placeholder="No. 15, Jalan..." />
        </Field>

        <ImageInput label={t("signboard")} value={signboard} onChange={setSignboard} />
        <ImageInput label={t("logo")} value={logo} onChange={setLogo} />
        <ImageInput label={t("promoPoster")} value={poster} onChange={setPoster} />

        <Field label={t("promoTitle")}>
          <input value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} className={inputCls} placeholder="Tiger Beer Bucket RM88" />
        </Field>

        <Field label={t("promoDesc")}>
          <textarea value={promoDesc} onChange={(e) => setPromoDesc(e.target.value)} rows={2} className={inputCls} placeholder={lang === "zh" ? "优惠详情…" : "Promo details..."} />
        </Field>

        <Field label={t("endTime")}>
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputCls} />
        </Field>

        <Field label={t("validDays")}>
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
        </Field>

        <Field label={t("gmapsLink")}>
          <input value={gmaps} onChange={(e) => parseGmaps(e.target.value)} className={inputCls} placeholder="https://maps.google.com/..." />
        </Field>
        {lat != null && lng != null && (
          <div className="rounded-lg bg-midnight-800/60 px-3 py-2 text-[11px] text-emerald-300 border border-emerald-400/20">
            {t("latlng")}: {lat.toFixed(4)}, {lng.toFixed(4)}
          </div>
        )}

        <Field label={t("whatsappNum")}>
          <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={inputCls} placeholder="6012345678" />
        </Field>

        <TagPicker label={t("unitTagsLabel")} selected={unitTags} onChange={setUnitTags} options={UNIT_TAGS} accent="pink" />
        <TagPicker label={t("liquorTagsLabel")} selected={liquorTags} onChange={setLiquorTags} options={LIQUOR_TAGS} accent="cyan" />
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="mt-6 w-full rounded-2xl bg-gradient-to-r from-neon-pink to-neon-magenta py-3.5 text-sm font-bold text-white shadow-neon-pink transition active:scale-95 disabled:opacity-50"
      >
        {submitting ? t("loading") : `🚀 ${t("submit")}`}
      </button>
      <p className="mt-2 text-center text-[11px] text-slate-500">{t("pendingHint")}</p>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl bg-midnight-800/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-cyan/50 transition";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-400">{label}</label>
      {children}
    </div>
  );
}
