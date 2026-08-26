import { useState, useMemo, useEffect } from "react";
import { useI18n } from "../context/I18nContext";
import { useBarsData } from "../hooks/useBarsData";
import { BarCard } from "../components/BarCard";
import { isPromoVisibleToConsumer, isPromoLiveToday } from "../lib/time";
import { haversineKm, getDeviceLocation } from "../lib/geo";

type RegionTab = "all" | "southern" | "central" | "eastern";

const regionMap: Record<RegionTab, string> = {
  all: "",
  southern: "南马 Southern",
  central: "中马 Central",
  eastern: "东马 Eastern",
};

export function HomePage() {
  const { t } = useI18n();
  const { bars, promosByBar, loading, error } = useBarsData();
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<RegionTab>("all");
  const [nearby, setNearby] = useState(false);
  const [deviceLoc, setDeviceLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!nearby) return;
    setLocating(true);
    getDeviceLocation().then((loc) => {
      setDeviceLoc(loc);
      setLocating(false);
    });
  }, [nearby]);

  const filtered = useMemo(() => {
    let list = bars.slice();
    // region filter
    if (region !== "all") {
      list = list.filter((b) => b.region === regionMap[region]);
    }
    // search filter
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.area.toLowerCase().includes(q)
      );
    }
    // nearby 15km
    let distances: Record<string, number> = {};
    if (nearby && deviceLoc) {
      list = list.filter((b) => {
        if (b.lat == null || b.lng == null) return false;
        const d = haversineKm(deviceLoc.lat, deviceLoc.lng, b.lat, b.lng);
        distances[b.id] = d;
        return d <= 15;
      });
    }
    // smart sort: today-valid promos bubble to top
    list.sort((a, b) => {
      const aPromos = promosByBar[a.id] ?? [];
      const bPromos = promosByBar[b.id] ?? [];
      const aToday = aPromos.some((p) => p.status === "active" && isPromoVisibleToConsumer(p.valid_days, p.end_time));
      const bToday = bPromos.some((p) => p.status === "active" && isPromoVisibleToConsumer(p.valid_days, p.end_time));
      if (aToday && !bToday) return -1;
      if (!aToday && bToday) return 1;
      // secondary: has any promo valid today (even if past end time today)
      const aTodayLive = aPromos.some((p) => p.status === "active" && isPromoLiveToday(p.valid_days));
      const bTodayLive = bPromos.some((p) => p.status === "active" && isPromoLiveToday(p.valid_days));
      if (aTodayLive && !bTodayLive) return -1;
      if (!aTodayLive && bTodayLive) return 1;
      return 0;
    });
    return { list, distances };
  }, [bars, promosByBar, search, region, nearby, deviceLoc]);

  const list = filtered.list;
  const distances = filtered.distances;

  const tabs: { key: RegionTab; label: string }[] = [
    { key: "all", label: t("allRegions") },
    { key: "southern", label: t("southern") },
    { key: "central", label: t("central") },
    { key: "eastern", label: t("eastern") },
  ];

  return (
    <div className="px-4 pb-24 pt-3">
      {/* search bar */}
      <div className="relative mb-3">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-2xl bg-midnight-800/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none border border-white/5 focus:border-neon-cyan/50 focus:shadow-neon transition"
        />
      </div>

      {/* region tabs */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setRegion(tab.key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
              region === tab.key
                ? "bg-gradient-to-r from-neon-cyan/30 to-neon-blue/20 text-cyan-300 neon-border-cyan"
                : "glass text-slate-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* nearby toggle */}
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-midnight-800/60 px-4 py-2.5 border border-white/5">
        <span className="text-xs font-medium text-slate-300">📍 {t("nearby15")}</span>
        <button
          onClick={() => setNearby((n) => !n)}
          className={`relative h-6 w-11 rounded-full transition ${nearby ? "bg-neon-pink/80 shadow-neon-pink" : "bg-midnight-700"}`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${nearby ? "left-[22px]" : "left-0.5"}`}
          />
        </button>
      </div>

      {/* status */}
      {loading && (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-52 rounded-2xl shimmer-bg" />
          ))}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-500/10 p-4 text-center text-sm text-rose-300 border border-rose-400/30">
          {error}
        </div>
      )}
      {!loading && !error && list.length === 0 && (
        <div className="mt-16 text-center text-sm text-slate-500">
          <div className="mb-2 text-4xl">🌃</div>
          {nearby && locating ? t("loading") : t("noResults")}
        </div>
      )}

      {/* waterfall grid */}
      {!loading && list.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {list.map((bar, i) => (
            <div key={bar.id} className="animate-fade-in rounded-2xl bg-midnight-800/40 border border-white/5">
              <BarCard
                bar={bar}
                promotions={promosByBar[bar.id] ?? []}
                distanceKm={nearby ? distances[bar.id] ?? null : null}
                index={i}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
