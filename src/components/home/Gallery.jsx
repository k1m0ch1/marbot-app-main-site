import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Instagram, ExternalLink, X, ChevronLeft, ChevronRight, Monitor, Smartphone } from "lucide-react";

// Every feature of the current app (v0.8.1) and web dashboard, captured from production
// (demo masjid). One set per language; the gallery follows the site language.
const WEB_KEYS = ["dashboard", "members", "finance", "finance-summary", "ziswaf", "events", "qurban", "inventory", "tasks", "network", "staff"];
const MOBILE_KEYS = ["home", "members", "finance", "finance-summary", "accounts", "ziswaf", "ziswaf-summary", "events", "qurban", "inventory", "tasks", "network", "staff", "more"];
const src = (kind, key, lang) => `/app/v4/${kind}-${key}-${lang === "id" ? "id" : "en"}.webp`;

function Lightbox({ images, labels, descs, index, onClose, onPrev, onNext, onGo }) {
  const closeRef = useRef(null);
  const touch = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); onNext(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); onPrev(); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow; };
  }, [onNext, onPrev, onClose]);

  // preload neighbours so switching is instant
  useEffect(() => {
    [index - 1, index + 1].forEach((i) => { const j = (i + images.length) % images.length; const im = new Image(); im.src = images[j]; });
  }, [index, images]);

  const onTouchStart = (e) => { touch.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? onNext : onPrev)();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={labels[index]}
      onClick={onClose} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} data-testid="lightbox">
      <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm font-medium text-white/80" data-testid="lightbox-counter">{index + 1} / {images.length}</p>
        <button ref={closeRef} onClick={onClose} aria-label="Close" data-testid="lightbox-close"
          className="rounded-full bg-white/10 p-2 transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60"><X size={22} /></button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-14 sm:px-20">
        <button onClick={(e) => { e.stopPropagation(); onPrev(); }} aria-label="Previous" data-testid="lightbox-prev"
          className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white shadow-lg transition hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/60 sm:left-6">
          <ChevronLeft size={30} />
        </button>
        <img key={images[index]} src={images[index]} alt={labels[index]} onClick={(e) => e.stopPropagation()} data-testid="lightbox-image"
          className="max-h-full max-w-full select-none rounded-xl object-contain shadow-2xl" draggable={false} />
        <button onClick={(e) => { e.stopPropagation(); onNext(); }} aria-label="Next" data-testid="lightbox-next"
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white shadow-lg transition hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/60 sm:right-6">
          <ChevronRight size={30} />
        </button>
      </div>

      <div className="px-4 pb-4 pt-3 text-center text-white sm:pb-6" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-base font-bold" data-testid="lightbox-label">{labels[index]}</p>
        <p className="mx-auto mt-1 max-w-xl text-sm text-white/70">{descs[index]}</p>
        <div className="mt-3 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <button key={i} onClick={() => onGo(i)} aria-label={`${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"}`} />
          ))}
        </div>
        <p className="mt-2 hidden text-xs text-white/40 sm:block">← → · Esc</p>
      </div>
    </div>
  );
}

export default function Gallery() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("id") ? "id" : "en";
  const [tab, setTab] = useState("mobile");
  const [idx, setIdx] = useState(-1);

  const isWeb = tab === "web";
  const keys = isWeb ? WEB_KEYS : MOBILE_KEYS;
  const kind = isWeb ? "web" : "mobile";
  const images = keys.map((k) => src(kind, k, lang));
  const labels = keys.map((k) => t(`gallery.shots.${k}.label`));
  const descs = keys.map((k) => t(`gallery.shots.${k}.desc`));

  const open = useCallback((i) => setIdx(i), []);
  const close = useCallback(() => setIdx(-1), []);
  const prev = useCallback(() => setIdx((i) => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setIdx((i) => (i + 1) % images.length), [images.length]);

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-brand-500">{t("gallery.badge")}</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{t("gallery.title")}</h2>
          <p className="mt-4 text-base text-ink-500">{t("gallery.subtitle")}</p>
        </div>

        <div className="mt-10 flex justify-center">
          <div className="inline-flex gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
            {[["mobile", Smartphone, "gallery.tabMobile"], ["web", Monitor, "gallery.tabWeb"]].map(([k, Icon, l]) => (
              <button key={k} onClick={() => { setTab(k); setIdx(-1); }} data-testid={`gallery-tab-${k}`}
                className={`flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-all ${tab === k ? "bg-white text-brand-600 shadow-sm" : "text-ink-500 hover:text-ink-700"}`}>
                <Icon size={15} /> {t(l)}
              </button>
            ))}
          </div>
        </div>

        <div className={`mt-10 grid gap-4 ${isWeb ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"}`} data-testid="gallery-grid">
          {keys.map((k, i) => (
            <button key={k} onClick={() => open(i)} data-testid={`gallery-item-${k}`}
              className={`group relative overflow-hidden rounded-2xl bg-gray-100 text-left shadow-md transition-shadow hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-400 ${isWeb ? "aspect-[16/10]" : "aspect-[1/2.165]"}`}>
              <img src={images[i]} alt={labels[i]} loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3">
                <p className="font-display text-xs font-bold leading-tight text-white">{labels[i]}</p>
                {isWeb ? <p className="mt-0.5 text-xs leading-tight text-white/80">{descs[i]}</p> : null}
              </div>
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-ink-400">{t("gallery.hint", { count: keys.length })}</p>

        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <a href="https://www.instagram.com/marbot.app" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink-700 shadow-sm hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">
            <Instagram size={16} /> {t("gallery.followInstagram")}
          </a>
          <a href="https://marbot.app/register"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
            <ExternalLink size={16} /> {t("gallery.tryDashboard")}
          </a>
        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-6 text-center">
          <p className="mt-1 text-sm font-medium text-ink-700">{t("gallery.uploadQuestion")}</p>
          <p className="mt-1 text-xs text-ink-400">
            {t("gallery.uploadDesc").split("WhatsApp")[0]}
            <a href="https://wa.me/6285659289271?text=Assalamu%27alaikum%2C+kami+mau+berbagi+dokumentasi+penggunaan+marbot.app"
              target="_blank" rel="noopener noreferrer" className="font-medium text-brand-600 hover:underline">WhatsApp</a>
            {t("gallery.uploadDesc").split("WhatsApp")[1]}
          </p>
        </div>
      </div>

      {idx >= 0 && (
        <Lightbox images={images} labels={labels} descs={descs} index={idx} onClose={close} onPrev={prev} onNext={next} onGo={setIdx} />
      )}
    </section>
  );
}
