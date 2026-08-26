import { useI18n } from "../context/I18nContext";
import { useToast } from "../context/ToastContext";
import type { Bar } from "../lib/types";

interface Props {
  bar: Bar;
}

export function ActionButtons({ bar }: Props) {
  const { t } = useI18n();
  const toast = useToast();

  const handleWaze = async () => {
    if (bar.lat != null && bar.lng != null) {
      const url = `https://waze.com/ul?ll=${bar.lat}%2C${bar.lng}&navigate=yes`;
      try {
        window.open(url, "_blank", "noopener,noreferrer");
        // backup: if window.open returns null or blocked, copy address
        setTimeout(() => {
          const text = `${bar.name} ${bar.area}`;
          navigator.clipboard?.writeText(text).then(
            () => toast.show(t("wazeFailed"), "info"),
            () => {}
          );
        }, 300);
      } catch {
        copyAddress();
      }
    } else {
      copyAddress();
    }
  };

  const copyAddress = () => {
    const text = `${bar.name} ${bar.area}`;
    navigator.clipboard?.writeText(text).then(
      () => toast.show(t("copied"), "success"),
      () => toast.show(t("wazeFailed"), "error")
    );
  };

  const handleGmaps = () => {
    if (bar.google_maps_url) {
      window.open(bar.google_maps_url, "_blank", "noopener,noreferrer");
    } else if (bar.lat != null && bar.lng != null) {
      window.open(`https://www.google.com/maps?q=${bar.lat},${bar.lng}`, "_blank", "noopener,noreferrer");
    } else {
      copyAddress();
    }
  };

  const handleWhatsapp = () => {
    const num = bar.whatsapp_number.replace(/[^0-9]/g, "");
    const msg = encodeURIComponent("老板你好，我在促销App看到你们的优惠，想要订台…");
    if (num) {
      window.open(`https://wa.me/${num}?text=${msg}`, "_blank", "noopener,noreferrer");
    } else {
      copyAddress();
    }
  };

  return (
    <div className="grid grid-cols-3 gap-2.5">
      <button
        onClick={handleWaze}
        className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-b from-sky-500/15 to-sky-500/5 py-3.5 text-sky-300 neon-border-cyan transition active:scale-95"
      >
        <span className="text-xl">🧭</span>
        <span className="text-[11px] font-semibold">{t("waze")}</span>
      </button>
      <button
        onClick={handleGmaps}
        className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-b from-emerald-500/15 to-emerald-500/5 py-3.5 text-emerald-300 border border-emerald-400/40 transition active:scale-95"
      >
        <span className="text-xl">📍</span>
        <span className="text-[11px] font-semibold">{t("gmaps")}</span>
      </button>
      <button
        onClick={handleWhatsapp}
        className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-b from-emerald-400/15 to-emerald-400/5 py-3.5 text-emerald-400 border border-emerald-400/50 transition active:scale-95"
      >
        <span className="text-xl">💬</span>
        <span className="text-[11px] font-semibold">{t("whatsapp")}</span>
      </button>
    </div>
  );
}
