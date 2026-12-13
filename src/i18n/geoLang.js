// First-visit language from the visitor's country (Cloudflare edge geo-IP).
//
// Rules:
//  - An explicit choice (header toggle or language dialog) always wins.
//  - No choice yet: Indonesia -> "id", any other country -> "en".
//  - If the country can't be determined, keep whatever i18next detected
//    (browser language) and let the dialog ask.
//
// Source: /cdn-cgi/trace is served by Cloudflare on every proxied hostname
// (same origin, no CORS, no third-party geo API, returns e.g. "loc=ID").

export const CHOSEN_KEY = "marbot_lang_chosen";

export function hasChosenLanguage() {
  try { return !!localStorage.getItem(CHOSEN_KEY); } catch { return false; }
}

export function markLanguageChosen() {
  try { localStorage.setItem(CHOSEN_KEY, "1"); } catch { /* private mode */ }
}

export function languageForCountry(country) {
  if (!country) return null;
  return country.toUpperCase() === "ID" ? "id" : "en";
}

export async function fetchCountry(timeoutMs = 1500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch("/cdn-cgi/trace", { signal: ctrl.signal, cache: "no-store" });
    if (!res.ok) return null;
    const m = (await res.text()).match(/^loc=([A-Z]{2})$/m);
    return m && m[1] !== "XX" ? m[1] : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Returns the applied language, or null when the country is unknown.
export async function applyGeoLanguage(i18n) {
  if (hasChosenLanguage()) return i18n.language;
  const lang = languageForCountry(await fetchCountry());
  if (!lang) return null;
  if (!i18n.language?.startsWith(lang)) await i18n.changeLanguage(lang);
  return lang;
}
