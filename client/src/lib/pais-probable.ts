/**
 * El país que se deja elegido al registrarse, según la zona horaria del equipo (no se pide la ubicación ni se consulta a
 * nadie). Es solo una ayuda: la persona lo cambia si no es. Los nombres son los de MINISTRY_COUNTRIES (shared/schema.ts).
 */
const POR_ZONA: Record<string, string> = {
  "America/Guatemala": "Guatemala", "America/Tegucigalpa": "Honduras", "America/El_Salvador": "El Salvador", "America/Managua": "Nicaragua",
  "America/Costa_Rica": "Costa Rica", "America/Panama": "Panama", "America/Havana": "Cuba", "America/Puerto_Rico": "Puerto Rico",
  "America/Santo_Domingo": "Republica Dominicana", "America/Caracas": "Venezuela", "America/Bogota": "Colombia", "America/Guayaquil": "Ecuador",
  "Pacific/Galapagos": "Ecuador", "America/Lima": "Peru", "America/La_Paz": "Bolivia", "America/Santiago": "Chile", "America/Punta_Arenas": "Chile",
  "Pacific/Easter": "Chile", "America/Buenos_Aires": "Argentina", "America/Asuncion": "Paraguay", "America/Montevideo": "Uruguay",
  "Europe/Madrid": "Espana", "Atlantic/Canary": "Espana", "Africa/Ceuta": "Espana",
};
const ESTADOS_UNIDOS = /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Juneau|Nome|Sitka|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)$|^Pacific\/Honolulu$|^US\//;
const MEXICO = /^America\/(Mexico_City|Monterrey|Tijuana|Cancun|Merida|Chihuahua|Ciudad_Juarez|Hermosillo|Mazatlan|Matamoros|Ojinaga|Bahia_Banderas)$/;
const BRASIL = /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Maceio|Araguaina|Noronha|Santarem|Eirunepe)$/;

export function paisDeZona(zona: string): string {
  if (POR_ZONA[zona]) return POR_ZONA[zona];
  if (zona.startsWith("America/Argentina/")) return "Argentina";
  if (ESTADOS_UNIDOS.test(zona)) return "Estados Unidos";
  if (MEXICO.test(zona)) return "Mexico";
  if (BRASIL.test(zona)) return "Brasil";
  return "";
}

export function paisProbable(): string {
  try {
    return paisDeZona(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  } catch {
    return "";
  }
}
