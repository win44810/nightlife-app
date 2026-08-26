import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Bar, Promotion } from "../lib/types";
import { useI18n } from "../context/I18nContext";
import { isPromoVisibleToConsumer, isPromoLiveToday } from "../lib/time";

interface Props {
  bar: Bar;
  promotions: Promotion[];
  distanceKm?: number | null;
  index: number;
}

export function BarCard({ bar, promotions, distanceKm, index }: Props) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [imgLoaded, setImgLoaded] = useState(false);

  const visiblePromos = promotions.filter((p) =>
    p.status === "active" && isPromoVisibleToConsumer(p.valid_days, p.end_time)
  );
  const todayValidPromos = promotions.filter(
    (p) => p.status === "active" && isPromoLiveToday(p.valid_days)
  );
  const topPromo = visiblePromos[0] ?? todayValidPromos[0] ?? promotions[0];

  const isOpen = bar.open_status === "open";
  const isTodayValid = visiblePromos.length > 0;

  // waterfall: alternate column span for visual variety
  const tall = index % 3 === 1;

  return (
    <button
      onClick={() => navigate(`/bar/${bar.id}`)}
      className="group relative w-full overflow-hidden rounded-2xl text-left transition duration-300 active:scale-[0.98]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* signboard image */}
      <div className={`relative w-full overflow-hidden ${tall ? "h-56" : "h-44"} bg-midnight-800`}>
        {!imgLoaded && <div className="shimmer-bg absolute inset-0" />}
        {bar.signboard_url ? (
          <img
            src={bar.signboard_url}
            alt={bar.name}
            onLoad={() => setImgLoaded(true)}
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-midnight-700 to-midnight-800 text-slate-600">
            <span className="text-3xl">🏮</span>
          </div>
        )}
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-midnight-950/20 to-transparent" />

        {/* business status badge */}
        <div className="absolute right-2.5 top-2.5">
          <span
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
              isOpen
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/50"
                : "bg-rose-500/20 text-rose-300 border border-rose-400/50"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-rose-400"} ${isOpen ? "animate-pulse" : ""}`} />
            {isOpen ? t("openNow") : t("closed")}
          </span>
        </div>

        {/* today-valid badge */}
        {isTodayValid && (
          <div className="absolute left-2.5 top-2.5">
            <span className="flex items-center gap-1 rounded-full bg-neon-cyan/20 px-2.5 py-1 text-[11px] font-bold text-cyan-300 backdrop-blur-md neon-border-cyan">
              ⚡ {t("validToday")}
            </span>
          </div>
        )}

        {/* logo overlay bottom-left */}
        {bar.logo_url && (
          <div className="absolute -bottom-5 left-3 z-10">
            <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-midnight-900 bg-midnight-800 shadow-lg">
              <img src={bar.logo_url} alt={bar.name} className="h-full w-full object-cover" loading="lazy" />
            </div>
          </div>
        )}
      </div>

      {/* text content */}
      <div className="relative px-3 pb-3 pt-6">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-[15px] font-bold text-white">{bar.name}</h3>
          <div className="flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-amber-300">
            <span>⭐</span>
            <span>{bar.rating.toFixed(1)}</span>
          </div>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
          <span className="rounded bg-midnight-700/60 px-1.5 py-0.5">{bar.area}</span>
          {distanceKm != null && (
            <span className="text-cyan-400">· {distanceKm.toFixed(1)} {t("km")}</span>
          )}
        </div>
        {topPromo && (
          <p className={`mt-2 line-clamp-2 text-[12px] leading-relaxed ${isTodayValid ? "neon-text-pink font-medium" : "text-slate-300"}`}>
            {lang === "zh" ? "🔥 " : "🔥 "}
            {topPromo.title}
          </p>
        )}
      </div>
    </button>
  );
}
