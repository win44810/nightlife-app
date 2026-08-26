import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { fetchBarById } from "../hooks/useBarsData";
import { ActionButtons } from "../components/ActionButtons";
import { isPromoVisibleToConsumer, isPromoLiveToday } from "../lib/time";
import type { Bar, Promotion } from "../lib/types";

export function BarDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, lang, dayName } = useI18n();
  const [bar, setBar] = useState<Bar | null>(null);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchBarById(id).then((res) => {
      if (res.error) setError(res.error);
      setBar(res.bar);
      setPromos(res.promos);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="p-4">
        <div className="h-64 rounded-2xl shimmer-bg" />
      </div>
    );
  }
  if (error || !bar) {
    return (
      <div className="p-8 text-center text-sm text-rose-300">
        {error || "Bar not found"}
        <button onClick={() => navigate(-1)} className="mt-4 block w-full rounded-xl bg-midnight-700 py-2.5 text-slate-200">
          {t("back")}
        </button>
      </div>
    );
  }

  // gallery = promo posters + signboard
  const galleryImages = [
    ...promos.filter((p) => p.poster_url).map((p) => p.poster_url),
    ...(bar.signboard_url ? [bar.signboard_url] : []),
    ...bar.gallery_urls,
  ];
  const visiblePromos = promos.filter(
    (p) => p.status === "active" && isPromoVisibleToConsumer(p.valid_days, p.end_time)
  );
  const todayPromos = promos.filter((p) => p.status === "active" && isPromoLiveToday(p.valid_days));
  const isOpen = bar.open_status === "open";

  return (
    <div className="animate-fade-in pb-10">
      {/* hero signboard */}
      <div className="relative h-64 w-full overflow-hidden bg-midnight-800">
        {bar.signboard_url && (
          <img src={bar.signboard_url} alt={bar.name} className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-midnight-950/30 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-midnight-900/70 text-white backdrop-blur-md active:scale-90"
        >
          ←
        </button>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-end gap-3">
            {bar.logo_url && (
              <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-white/20 shadow-lg">
                <img src={bar.logo_url} alt={bar.name} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-xl font-extrabold text-white drop-shadow-lg">{bar.name}</h1>
              <div className="mt-1 flex items-center gap-2 text-xs">
                <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                  isOpen ? "bg-emerald-500/25 text-emerald-300 border border-emerald-400/50" : "bg-rose-500/25 text-rose-300 border border-rose-400/50"
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-rose-400"}`} />
                  {isOpen ? t("openNow") : t("closed")}
                </span>
                <span className="flex items-center gap-0.5 text-amber-300">⭐ {bar.rating.toFixed(1)}</span>
                <span className="text-slate-300">· {bar.area}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* business hours */}
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-midnight-800/60 px-3 py-2.5 text-xs text-slate-300 border border-white/5">
          <span>🕘</span>
          <span className="font-medium">{t("businessHours")}:</span>
          <span className="text-cyan-300">{bar.business_hours}</span>
        </div>

        {/* golden trio action buttons */}
        <ActionButtons bar={bar} />

        {/* sliding gallery */}
        {galleryImages.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2.5 text-sm font-bold text-white">🖼️ {t("gallery")}</h2>
            <div className="-mx-4 overflow-x-auto px-4">
              <div className="flex gap-3" style={{ width: "max-content" }}>
                {galleryImages.map((img, i) => (
                  <div
                    key={i}
                    className={`relative h-40 w-32 shrink-0 overflow-hidden rounded-xl border transition ${
                      i === galleryIndex ? "neon-border-cyan" : "border-white/5"
                    }`}
                    onClick={() => setGalleryIndex(i)}
                  >
                    <img src={img} alt={`poster ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* unit tags */}
        {bar.unit_tags.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2.5 text-sm font-bold text-white">🍶 {t("unitTags")}</h2>
            <div className="flex flex-wrap gap-2">
              {bar.unit_tags.map((tag) => (
                <span key={tag} className="rounded-lg bg-neon-pink/15 px-3 py-1.5 text-xs font-semibold text-pink-300 border border-neon-pink/30">
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* liquor tags */}
        {bar.liquor_tags.length > 0 && (
          <section className="mt-4">
            <h2 className="mb-2.5 text-sm font-bold text-white">🍸 {t("liquorTags")}</h2>
            <div className="flex flex-wrap gap-2">
              {bar.liquor_tags.map((tag) => (
                <span key={tag} className="rounded-lg bg-neon-cyan/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 border border-neon-cyan/30">
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* promotions list */}
        <section className="mt-6">
          <h2 className="mb-2.5 text-sm font-bold text-white">🔥 {t("promotions")}</h2>
          {visiblePromos.length === 0 && todayPromos.length === 0 && promos.length === 0 && (
            <p className="rounded-xl bg-midnight-800/50 p-4 text-center text-sm text-slate-500">{t("noPromos")}</p>
          )}
          <div className="space-y-3">
            {/* visible now */}
            {visiblePromos.map((p) => (
              <PromoCard key={p.id} promo={p} dayName={dayName} lang={lang} live />
            ))}
            {/* today valid but past end time */}
            {todayPromos
              .filter((p) => !visiblePromos.includes(p))
              .map((p) => (
                <PromoCard key={p.id} promo={p} dayName={dayName} lang={lang} ended />
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function PromoCard({
  promo,
  dayName,
  lang,
  live,
  ended,
}: {
  promo: Promotion;
  dayName: (i: number) => string;
  lang: string;
  live?: boolean;
  ended?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className={`overflow-hidden rounded-2xl border ${live ? "neon-border-pink" : "border-white/5"} bg-midnight-800/60`}>
      {promo.poster_url && (
        <div className="h-36 w-full overflow-hidden">
          <img src={promo.poster_url} alt={promo.title} className="h-full w-full object-cover" loading="lazy" />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`text-sm font-bold ${live ? "neon-text-pink" : "text-slate-200"}`}>{promo.title}</h3>
          {live && (
            <span className="shrink-0 rounded-full bg-neon-cyan/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300 neon-border-cyan">
              {t("validToday")}
            </span>
          )}
          {ended && (
            <span className="shrink-0 rounded-full bg-slate-600/30 px-2 py-0.5 text-[10px] font-bold text-slate-400">
              {t("expired")}
            </span>
          )}
        </div>
        {promo.description && <p className="mt-1 text-xs text-slate-400">{promo.description}</p>}
        <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
          <span>⏰ {promo.end_time}</span>
          <span>·</span>
          <span>
            {promo.valid_days.map((d) => dayName(d)).join(" / ")}
          </span>
        </div>
      </div>
    </div>
  );
}
