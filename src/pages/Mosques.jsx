import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { MapPin, Navigation, Search, HandHeart, CalendarDays, Megaphone, Gift, ArrowLeft, MessageCircle, LocateFixed, Loader2 } from "lucide-react";

// Jaringan Masjid public pages (#344): anyone, without an account, can find the nearest
// mosques, see what they need, and go there to help. Location is used only to sort and
// is never stored or sent anywhere except as a query to the marbot API.
const API = "https://api.marbot.app/api/v1/public/masjid";
const TYPE_ICON = { need: HandHeart, offer: Gift, event: CalendarDays, update: Megaphone };
const TYPE_TONE = {
  need: "bg-red-50 text-red-700", offer: "bg-emerald-50 text-emerald-700",
  event: "bg-violet-50 text-violet-700", update: "bg-sky-50 text-sky-700",
};

function useT() { return useTranslation("mosques"); }

function TypeBadge({ type }) {
  const { t } = useT();
  const Icon = TYPE_ICON[type] || Megaphone;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TYPE_TONE[type] || ""}`}>
      <Icon size={12} /> {t(`type.${type}`)}
    </span>
  );
}

// "Masjid Al-Muntasyir" -> "M"(untasyir), "Masjid Jami Nurdjanah" -> "N"
function initial(name) {
  const words = name.replace(/^Masjid\s+/i, "").split(/\s+/).filter((w) => !/^(al|jami|jami')$/i.test(w));
  const w = (words[0] || name).replace(/^al-/i, "");
  return (w[0] || "M").toUpperCase();
}

function waLink(num, text) { return `https://wa.me/${num}?text=${encodeURIComponent(text)}`; }
function dirLink(loc) { return `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`; }

export function MosqueList() {
  const { t } = useT();
  const [coords, setCoords] = useState(null);
  const [locState, setLocState] = useState("idle"); // idle | asking | ok | denied
  const [q, setQ] = useState("");
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  const ask = () => {
    if (!navigator.geolocation) { setLocState("denied"); return; }
    setLocState("asking");
    navigator.geolocation.getCurrentPosition(
      (p) => { setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocState("ok"); },
      () => setLocState("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  useEffect(() => {
    const ctrl = new AbortController();
    const h = setTimeout(async () => {
      try {
        const p = new URLSearchParams();
        if (coords) { p.set("lat", coords.lat.toFixed(4)); p.set("lng", coords.lng.toFixed(4)); }
        if (q.trim()) p.set("q", q.trim());
        const r = await fetch(`${API}/nearby?${p}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(String(r.status));
        setItems((await r.json()).items || []); setError(false);
      } catch (e) { if (e.name !== "AbortError") setError(true); }
    }, q ? 300 : 0);
    return () => { clearTimeout(h); ctrl.abort(); };
  }, [coords, q]);

  return (
    <div className="bg-gray-50 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-brand-600"><MapPin size={16} /> {t("badge")}</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-ink-500">{t("subtitle")}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm focus-within:border-brand-400">
            <Search size={18} className="text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPh")}
              className="w-full bg-transparent text-sm outline-none" aria-label={t("searchPh")} data-testid="mosque-search" />
          </label>
          <button onClick={ask} disabled={locState === "asking"} data-testid="use-location"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60">
            {locState === "asking" ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
            {locState === "ok" ? t("sortedByDistance") : t("useLocation")}
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-400">
          {locState === "denied" ? t("locationDenied") : t("locationNote")}
        </p>

        {error ? <p className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">{t("error")}</p> : null}
        {items === null && !error ? <p className="mt-8 text-sm text-ink-400">{t("loading")}</p> : null}
        {items && items.length === 0 ? <p className="mt-8 rounded-xl bg-white p-6 text-center text-ink-500">{t("empty")}</p> : null}

        <div className="mt-8 grid gap-4" data-testid="mosque-list">
          {(items || []).map((m) => (
            <article key={m.slug} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" data-testid={`mosque-${m.slug}`}>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 font-display text-lg font-bold text-brand-700">
                  {initial(m.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/mosques/${m.slug}`} className="font-display text-lg font-bold text-ink-900 hover:text-brand-700">{m.name}</Link>
                  <p className="truncate text-sm text-ink-500">
                    {m.distance_km != null ? <span className="font-semibold text-brand-700">{t("km", { n: m.distance_km })} · </span> : null}{m.area}
                  </p>
                </div>
              </div>
              <p className={`mt-3 text-sm font-semibold ${m.open_needs ? "text-brand-700" : "text-ink-400"}`}>
                {m.open_needs ? t("openNeeds", { count: m.open_needs }) : t("noNeeds")}
              </p>
              {m.public_posts.slice(0, 3).map((p) => (
                <div key={p.id} className="mt-2 flex items-center gap-2 text-sm text-ink-700"><TypeBadge type={p.type} /><span className="truncate">{p.title}</span></div>
              ))}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/mosques/${m.slug}`} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-gray-50">{t("viewMosque")}</Link>
                {m.whatsapp ? (
                  <a href={waLink(m.whatsapp, t("waVolunteer", { name: m.name }))} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"><MessageCircle size={15} /> {t("iWantToHelp")}</a>
                ) : null}
                {m.location ? (
                  <a href={dirLink(m.location)} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-gray-50"><Navigation size={15} /> {t("directions")}</a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MosqueDetail() {
  const { t, i18n } = useT();
  const { slug } = useParams();
  const [m, setM] = useState(null);
  const [state, setState] = useState("loading");
  const fmt = useMemo(() => new Intl.NumberFormat(i18n.language?.startsWith("id") ? "id-ID" : "en-US"), [i18n.language]);

  useEffect(() => {
    setState("loading");
    fetch(`${API}/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { setM(d); setState("ok"); })
      .catch((s) => setState(s === 404 ? "notfound" : "error"));
  }, [slug]);

  return (
    <div className="bg-gray-50 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link to="/mosques" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"><ArrowLeft size={15} /> {t("back")}</Link>
        {state === "loading" ? <p className="mt-8 text-ink-400">{t("loading")}</p> : null}
        {state === "notfound" ? <p className="mt-8 rounded-xl bg-white p-6 text-ink-500">{t("notFound")}</p> : null}
        {state === "error" ? <p className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">{t("error")}</p> : null}
        {state === "ok" && m ? (
          <>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-ink-900" data-testid="mosque-name">{m.name}</h1>
            {m.area ? <p className="mt-1 flex items-center gap-1 text-ink-500"><MapPin size={15} /> {m.area}</p> : null}
            {m.bio ? <p className="mt-4 text-ink-700">{m.bio}</p> : null}
            <div className="mt-5 flex flex-wrap gap-2">
              {m.whatsapp ? <a href={waLink(m.whatsapp, t("waVolunteer", { name: m.name }))} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"><MessageCircle size={15} /> {t("iWantToHelp")}</a> : null}
              {m.location_lat != null ? <a href={dirLink({ lat: m.location_lat, lng: m.location_lng })} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-gray-50"><Navigation size={15} /> {t("directions")}</a> : null}
            </div>

            {m.stats && (m.stats.ziswaf_collected || m.stats.ziswaf_distributed || m.stats.members) ? (
              <div className="mt-6 rounded-2xl border border-brand-100 bg-white p-5" data-testid="transparency">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{t("transparency")}</p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div><p className="font-display text-lg font-bold text-ink-900">{m.stats.mode === "masked" ? "± " : ""}Rp {fmt.format(m.stats.ziswaf_collected)}</p><p className="text-xs text-ink-500">{t("collected")}</p></div>
                  <div><p className="font-display text-lg font-bold text-ink-900">{m.stats.mode === "masked" ? "± " : ""}Rp {fmt.format(m.stats.ziswaf_distributed)}</p><p className="text-xs text-ink-500">{t("distributed")}</p></div>
                  <div><p className="font-display text-lg font-bold text-ink-900">{fmt.format(m.stats.members)}</p><p className="text-xs text-ink-500">{t("members")}</p></div>
                </div>
                <p className="mt-3 text-xs text-ink-400">{t(m.stats.mode === "masked" ? "maskedNote" : "fullNote")}</p>
              </div>
            ) : null}

            <h2 className="mt-8 font-display text-xl font-bold text-ink-900">{t("postsTitle")}</h2>
            {m.posts.length === 0 ? <p className="mt-3 rounded-xl bg-white p-5 text-ink-500">{t("noNeeds")}</p> : null}
            <div className="mt-3 grid gap-3">
              {m.posts.map((p) => (
                <article key={p.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2"><TypeBadge type={p.type} />{p.status !== "open" ? <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{t(`status.${p.status}`)}</span> : null}</div>
                  <h3 className="mt-2 font-display text-lg font-bold text-ink-900">{p.title}</h3>
                  {p.body ? <p className="mt-1 text-sm text-ink-600">{p.body}</p> : null}
                  <p className="mt-2 text-xs text-ink-400">
                    {[p.people_hint ? t("people", { count: p.people_hint }) : null, p.event_date ? new Date(p.event_date).toLocaleDateString(i18n.language) : null].filter(Boolean).join(" · ")}
                  </p>
                </article>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
