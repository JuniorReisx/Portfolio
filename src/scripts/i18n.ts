import { isLocale, localeHtml, messages, type Locale, type MessageKey } from "@/i18n/messages";

const STORAGE_KEY = "portfolio-lang";

declare global {
  interface Window {
    __i18n?: Record<MessageKey, string>;
    __locale?: Locale;
  }
}

function readLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* private mode */
  }
  return "pt";
}

export function applyLocale(locale: Locale) {
  const dict = messages[locale];
  window.__i18n = dict;
  window.__locale = locale;

  document.documentElement.lang = localeHtml[locale];
  document.title = dict["meta.title"];

  const description = document.querySelector('meta[name="description"]');
  description?.setAttribute("content", dict["meta.description"]);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", dict["meta.title"]);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", dict["meta.description"]);

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n as MessageKey | undefined;
    if (!key || !(key in dict)) return;
    el.textContent = dict[key];
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-aria]").forEach((el) => {
    const key = el.dataset.i18nAria as MessageKey | undefined;
    if (!key || !(key in dict)) return;
    el.setAttribute("aria-label", dict[key]);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-alt]").forEach((el) => {
    const key = el.dataset.i18nAlt as MessageKey | undefined;
    if (!key || !(key in dict)) return;
    el.setAttribute("alt", dict[key]);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-href]").forEach((el) => {
    const key = el.dataset.i18nHref as MessageKey | undefined;
    if (!key || !(key in dict)) return;
    el.setAttribute("href", dict[key]);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-cursor]").forEach((el) => {
    const key = el.dataset.i18nCursor as MessageKey | undefined;
    if (!key || !(key in dict)) return;
    el.dataset.cursorLabel = dict[key];
  });

  document.querySelectorAll<HTMLButtonElement>("[data-set-lang]").forEach((btn) => {
    const on = btn.dataset.setLang === locale;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }

  window.dispatchEvent(new CustomEvent("portfolio:lang", { detail: locale }));
}

export function initI18n() {
  applyLocale(readLocale());

  document.addEventListener("click", (event) => {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>("[data-set-lang]");
    if (!btn) return;
    const next = btn.dataset.setLang ?? null;
    if (!isLocale(next) || next === window.__locale) return;
    applyLocale(next);
  });
}
