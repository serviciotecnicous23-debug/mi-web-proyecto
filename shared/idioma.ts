// Los idiomas de la web. El original es el español: todo se escribe en español y las demás lenguas salen de los
// catálogos de client/src/idioma/catalogos (texto en español → traducción). Ver docs/idiomas.md.

export type Idioma = {
  /** Código BCP 47 corto: el de los catálogos, el de <html lang> y el de la cookie. */
  codigo: string;
  /** Su nombre en su propia lengua (así se muestra en la lista, sin traducir). */
  nombre: string;
  /** Para fechas y números (Intl). */
  locale: string;
  /** Lenguas que se escriben de derecha a izquierda. */
  dir: "ltr" | "rtl";
  /** El aviso para quien llega con el navegador en esa lengua (se muestra antes de bajar el catálogo). */
  aviso: { pregunta: string; si: string; no: string };
};

export const IDIOMA_ORIGINAL = "es";
export const COOKIE_IDIOMA = "idioma";
export const CLAVE_IDIOMA = "avivando:idioma";
export const CLAVE_AVISO_IDIOMA = "avivando:idioma-aviso";

export const IDIOMAS: readonly Idioma[] = [
  { codigo: "es", nombre: "Español", locale: "es-US", dir: "ltr", aviso: { pregunta: "", si: "", no: "" } },
  { codigo: "en", nombre: "English", locale: "en-US", dir: "ltr", aviso: { pregunta: "This site is in Spanish. Would you like to see it in English?", si: "View in English", no: "Keep Spanish" } },
  { codigo: "pt", nombre: "Português", locale: "pt-BR", dir: "ltr", aviso: { pregunta: "Este site está em espanhol. Quer vê-lo em português?", si: "Ver em português", no: "Manter em espanhol" } },
  { codigo: "fr", nombre: "Français", locale: "fr-FR", dir: "ltr", aviso: { pregunta: "Ce site est en espagnol. Voulez-vous le voir en français ?", si: "Voir en français", no: "Rester en espagnol" } },
  { codigo: "ht", nombre: "Kreyòl ayisyen", locale: "fr-HT", dir: "ltr", aviso: { pregunta: "Sit sa a an panyòl. Ou vle wè l an kreyòl?", si: "Wè l an kreyòl", no: "Kite l an panyòl" } },
  { codigo: "it", nombre: "Italiano", locale: "it-IT", dir: "ltr", aviso: { pregunta: "Questo sito è in spagnolo. Vuoi vederlo in italiano?", si: "Vedi in italiano", no: "Resta in spagnolo" } },
  { codigo: "de", nombre: "Deutsch", locale: "de-DE", dir: "ltr", aviso: { pregunta: "Diese Seite ist auf Spanisch. Möchtest du sie auf Deutsch sehen?", si: "Auf Deutsch ansehen", no: "Auf Spanisch lassen" } },
  { codigo: "nl", nombre: "Nederlands", locale: "nl-NL", dir: "ltr", aviso: { pregunta: "Deze site is in het Spaans. Wil je hem in het Nederlands zien?", si: "Bekijk in het Nederlands", no: "Spaans houden" } },
  { codigo: "pl", nombre: "Polski", locale: "pl-PL", dir: "ltr", aviso: { pregunta: "Ta strona jest po hiszpańsku. Chcesz zobaczyć ją po polsku?", si: "Zobacz po polsku", no: "Zostaw po hiszpańsku" } },
  { codigo: "ro", nombre: "Română", locale: "ro-RO", dir: "ltr", aviso: { pregunta: "Acest site este în spaniolă. Vrei să-l vezi în română?", si: "Vezi în română", no: "Rămâi la spaniolă" } },
  { codigo: "ru", nombre: "Русский", locale: "ru-RU", dir: "ltr", aviso: { pregunta: "Этот сайт на испанском. Показать его на русском?", si: "Открыть на русском", no: "Оставить на испанском" } },
  { codigo: "uk", nombre: "Українська", locale: "uk-UA", dir: "ltr", aviso: { pregunta: "Цей сайт іспанською. Показати його українською?", si: "Відкрити українською", no: "Залишити іспанською" } },
  { codigo: "tr", nombre: "Türkçe", locale: "tr-TR", dir: "ltr", aviso: { pregunta: "Bu site İspanyolca. Türkçe görmek ister misiniz?", si: "Türkçe göster", no: "İspanyolca kalsın" } },
  { codigo: "ar", nombre: "العربية", locale: "ar", dir: "rtl", aviso: { pregunta: "هذا الموقع باللغة الإسبانية. هل تريد رؤيته بالعربية؟", si: "اعرضه بالعربية", no: "أبقِه بالإسبانية" } },
  { codigo: "fa", nombre: "فارسی", locale: "fa-IR", dir: "rtl", aviso: { pregunta: "این سایت به زبان اسپانیایی است. می‌خواهید آن را به فارسی ببینید؟", si: "نمایش به فارسی", no: "به اسپانیایی بماند" } },
  { codigo: "he", nombre: "עברית", locale: "he-IL", dir: "rtl", aviso: { pregunta: "האתר הזה בספרדית. לראות אותו בעברית?", si: "הצג בעברית", no: "השאר בספרדית" } },
  { codigo: "hi", nombre: "हिन्दी", locale: "hi-IN", dir: "ltr", aviso: { pregunta: "यह साइट स्पेनिश में है। क्या आप इसे हिन्दी में देखना चाहेंगे?", si: "हिन्दी में देखें", no: "स्पेनिश में रहने दें" } },
  { codigo: "zh", nombre: "中文（简体）", locale: "zh-CN", dir: "ltr", aviso: { pregunta: "本网站为西班牙语。要以中文查看吗？", si: "以中文查看", no: "保留西班牙语" } },
  { codigo: "ja", nombre: "日本語", locale: "ja-JP", dir: "ltr", aviso: { pregunta: "このサイトはスペイン語です。日本語で表示しますか？", si: "日本語で表示", no: "スペイン語のまま" } },
  { codigo: "ko", nombre: "한국어", locale: "ko-KR", dir: "ltr", aviso: { pregunta: "이 사이트는 스페인어로 되어 있습니다. 한국어로 보시겠어요?", si: "한국어로 보기", no: "스페인어 유지" } },
  { codigo: "vi", nombre: "Tiếng Việt", locale: "vi-VN", dir: "ltr", aviso: { pregunta: "Trang này bằng tiếng Tây Ban Nha. Bạn có muốn xem bằng tiếng Việt không?", si: "Xem bằng tiếng Việt", no: "Giữ tiếng Tây Ban Nha" } },
  { codigo: "tl", nombre: "Tagalog", locale: "fil-PH", dir: "ltr", aviso: { pregunta: "Nasa Espanyol ang site na ito. Gusto mo bang makita ito sa Tagalog?", si: "Tingnan sa Tagalog", no: "Manatili sa Espanyol" } },
  { codigo: "id", nombre: "Bahasa Indonesia", locale: "id-ID", dir: "ltr", aviso: { pregunta: "Situs ini berbahasa Spanyol. Ingin melihatnya dalam bahasa Indonesia?", si: "Lihat dalam bahasa Indonesia", no: "Tetap bahasa Spanyol" } },
  { codigo: "sw", nombre: "Kiswahili", locale: "sw-KE", dir: "ltr", aviso: { pregunta: "Tovuti hii iko kwa Kihispania. Ungependa kuiona kwa Kiswahili?", si: "Ona kwa Kiswahili", no: "Baki na Kihispania" } },
];

export const CODIGOS_IDIOMA = IDIOMAS.map((i) => i.codigo);

export function idiomaDe(codigo: string | null | undefined): Idioma | null {
  if (!codigo) return null;
  const base = codigo.toLowerCase().split(/[-_]/)[0];
  return IDIOMAS.find((i) => i.codigo === base) ?? (base === "fil" ? IDIOMAS.find((i) => i.codigo === "tl")! : null);
}

/**
 * La primera lengua del navegador que tenemos, para ofrecerla una vez. Si el navegador lista el español en
 * cualquier lugar, no se ofrece nada: muchos hermanos tienen el teléfono en inglés y leen español.
 */
export function idiomaSugerido(delNavegador: readonly string[]): Idioma | null {
  const propios = delNavegador.map((l) => idiomaDe(l));
  if (propios.some((i) => i?.codigo === IDIOMA_ORIGINAL)) return null;
  return propios.find((i): i is Idioma => !!i) ?? null;
}
