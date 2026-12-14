import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Globe2, HandHeart, MessageCircle, ShieldCheck, MapPin, Eye, ArrowRight } from "lucide-react";

// Homepage section for Jaringan Masjid (#341): what it is + the no-account volunteer path.
const points = [
  { icon: HandHeart, key: "ask" },
  { icon: MessageCircle, key: "respond" },
  { icon: Eye, key: "transparency" },
  { icon: ShieldCheck, key: "privacy" },
];

export default function MosqueNetwork() {
  const { t } = useTranslation("home");
  return (
    <section id="mosque-network" className="relative overflow-hidden bg-brand-800 py-20 text-white sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-brand-100">
            <Globe2 size={15} /> {t("network.badge")}
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">{t("network.title")}</h2>
          <p className="mt-4 text-base leading-relaxed text-brand-100">{t("network.subtitle")}</p>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-100"><Icon size={18} /></span>
                <span>
                  <span className="block font-semibold">{t(`network.points.${key}.title`)}</span>
                  <span className="block text-sm text-brand-100/90">{t(`network.points.${key}.desc`)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-white p-6 text-ink-900 shadow-2xl sm:p-8">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600"><MapPin size={16} /> {t("network.publicBadge")}</p>
          <h3 className="mt-2 font-display text-2xl font-extrabold">{t("network.publicTitle")}</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-500">{t("network.publicDesc")}</p>
          <ol className="mt-6 space-y-3">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                <span className="text-ink-700">{t(`network.steps.${i}`)}</span>
              </li>
            ))}
          </ol>
          <Link to="/mosques" data-testid="network-cta"
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">
            {t("network.cta")} <ArrowRight size={16} />
          </Link>
          <p className="mt-3 text-center text-xs text-ink-400">{t("network.optOut")}</p>
        </div>
      </div>
    </section>
  );
}
