import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Play, PlayCircle } from "lucide-react";

// Demo video on YouTube. Click-to-load: the page only shows the thumbnail;
// the player (youtube-nocookie) loads after the visitor presses play.
export const YT_ID = "h_n93O3AhiM"; // marbot demo full (3:55, incl. Mosque Network)

export default function DemoVideo() {
  const { t } = useTranslation("home");
  const [play, setPlay] = useState(false);

  return (
    <section id="demo" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-brand-500">
            <PlayCircle size={16} />
            {t("demo.badge")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{t("demo.title")}</h2>
          <p className="mt-4 text-base text-ink-500">{t("demo.subtitle")}</p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl bg-ink-900 shadow-xl ring-1 ring-black/5">
          <div className="relative aspect-video w-full">
            {play ? (
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&rel=0&cc_load_policy=1`}
                title={t("demo.title")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                data-testid="demo-iframe"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlay(true)}
                className="group absolute inset-0 h-full w-full"
                aria-label={t("demo.play")}
                data-testid="demo-play"
              >
                <img
                  src="/app/v3/demo-poster.webp"
                  alt={t("demo.title")}
                  className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                  loading="lazy"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition-transform group-hover:scale-105 sm:h-24 sm:w-24">
                    <Play size={36} className="ml-1" fill="currentColor" />
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-ink-400">{t("demo.caption")}</p>
      </div>
    </section>
  );
}
