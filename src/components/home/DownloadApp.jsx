import { useTranslation } from "react-i18next";
import { Download, Smartphone, Languages, ShieldCheck, WifiOff } from "lucide-react";

// Public APK on Cloudflare R2 (the GitHub repo is private). Link the immutable,
// versioned file: a new release = a new URL, so the CDN can never serve a stale
// build (marbot-latest.apk is kept for old links). Bump both on every release.
export const APK_VERSION = "0.8.1";
export const APK_URL = `https://assets.marbot.app/apk/marbot-${APK_VERSION}.apk`;

const points = [
  { icon: Languages, key: "bilingual" },
  { icon: WifiOff, key: "offline" },
  { icon: ShieldCheck, key: "secure" },
];

export default function DownloadApp() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("id") ? "id" : "en";

  return (
    <section id="download" className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-brand-500">
            <Smartphone size={16} />
            {t("download.badge")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            {t("download.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-500">{t("download.subtitle")}</p>

          <ul className="mt-6 space-y-3">
            {points.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-start gap-3 text-sm text-ink-600">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
                  <Icon size={15} />
                </span>
                {t(`download.points.${key}`)}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={APK_URL}
              download
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
              data-testid="download-apk"
            >
              <Download size={18} />
              {t("download.cta")}
            </a>
            <span className="text-xs text-ink-400">
              {t("download.meta", { version: APK_VERSION })}
            </span>
          </div>

          <details className="mt-6 rounded-xl border border-gray-100 bg-white p-4 text-sm text-ink-600">
            <summary className="cursor-pointer font-semibold text-ink-800">{t("download.howTitle")}</summary>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              {[0, 1, 2].map((i) => (
                <li key={i}>{t(`download.how.${i}`)}</li>
              ))}
            </ol>
          </details>
        </div>

        <div className="flex justify-center gap-4">
          <img
            src={`/app/screens/home-${lang}.webp`}
            alt={t("download.shotHome")}
            loading="lazy"
            className="w-40 rotate-[-4deg] rounded-[1.75rem] border-4 border-ink-900 shadow-xl sm:w-52"
          />
          <img
            src={`/app/screens/login-${lang}.webp`}
            alt={t("download.shotLogin")}
            loading="lazy"
            className="mt-10 w-40 rotate-[4deg] rounded-[1.75rem] border-4 border-ink-900 shadow-xl sm:w-52"
          />
        </div>
      </div>
    </section>
  );
}
