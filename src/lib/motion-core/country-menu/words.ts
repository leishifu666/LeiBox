/** The menu's languages, each by its own name, and what the page's `lang` says for it. */
export const LANGS = ["en", "de", "es", "pt", "tr", "ja", "zh"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: "English", de: "Deutsch", es: "Español", pt: "Português", tr: "Türkçe", ja: "日本語", zh: "简体中文" };
export const LANG_TAGS: Record<Lang, string> = { en: "en", de: "de", es: "es", pt: "pt", tr: "tr", ja: "ja", zh: "zh-Hans" };

/** The menu's words, as the site's own translations have them (lib/i18n/messages). */
export const WORDS = {
  feedback: { en: "Feedback", de: "Feedback", es: "Comentarios", pt: "Feedback", tr: "Geri bildirim", ja: "フィードバック", zh: "反馈" },
  follow: { en: "Follow on X", de: "Auf X folgen", es: "Síguenos en X", pt: "Seguir no X", tr: "X'te takip et", ja: "Xでフォロー", zh: "在 X 上关注" },
  theme: { en: "Theme", de: "Theme", es: "Tema", pt: "Tema", tr: "Tema", ja: "テーマ", zh: "主题" },
  columns: { en: "Columns", de: "Spalten", es: "Columnas", pt: "Colunas", tr: "Sütunlar", ja: "カラム", zh: "列" },
  language: { en: "Language", de: "Sprache", es: "Idioma", pt: "Idioma", tr: "Dil", ja: "言語", zh: "语言" },
  pricing: { en: "Pricing", de: "Preise", es: "Precios", pt: "Preços", tr: "Fiyatlar", ja: "料金", zh: "定价" },
  login: { en: "Log in", de: "Anmelden", es: "Iniciar sesión", pt: "Entrar", tr: "Giriş yap", ja: "ログイン", zh: "登录" },
} satisfies Record<string, Record<Lang, string>>;
