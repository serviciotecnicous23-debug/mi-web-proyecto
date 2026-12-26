// De dónde llegó esta persona a la web (shared/de-donde-viene.ts). Se mira al abrir la primera página y se guarda en este
// navegador 60 días: solo la red social o el anuncio, nada de quién es. Si crea su cuenta, se manda con lo demás y la
// Administración lo ve en Miembros como «cómo llegó». Lo primero que se anotó manda, salvo que después llegue por un anuncio.
import { leerCodigo } from "@shared/comunidad";
import { deDondeViene, leerLlegada, type Llegada } from "@shared/de-donde-viene";

const CLAVE = "avivando-llegada-v1";
/** El enlace para invitar de un miembro (/bienvenida?invita=…): al crear la cuenta llega como «Invitado» por medio de él. */
const INVITA = "avivando-invita-v1";
const DURA = 60 * 24 * 60 * 60 * 1000;

function guardada(): Llegada | null {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (!g || typeof g.t !== "number" || Date.now() - g.t > DURA) return null;
    return leerLlegada(g);
  } catch {
    return null;
  }
}

/** Al abrir la web: anota por dónde llegó, si se sabe, y el enlace para invitar con el que vino (el último manda). */
export function anotarLlegada() {
  try {
    const codigo = leerCodigo(new URLSearchParams(location.search).get("invita"));
    if (codigo) localStorage.setItem(INVITA, JSON.stringify({ codigo, t: Date.now() }));
  } catch {
    // sin almacenamiento: no se anota
  }
  try {
    const nueva = deDondeViene(location.href, document.referrer, location.hostname);
    if (!nueva) return;
    const antes = guardada();
    if (antes && !(nueva.anuncio && !antes.anuncio)) return;
    localStorage.setItem(CLAVE, JSON.stringify({ ...nueva, t: Date.now() }));
  } catch {
    // sin almacenamiento (modo privado estricto): no se anota
  }
}

/** Lo que se manda al crear la cuenta. */
export const llegadaGuardada = guardada;
export function invitacionGuardada(): string | null {
  try {
    const g = JSON.parse(localStorage.getItem(INVITA) || "null");
    return g && typeof g.t === "number" && Date.now() - g.t <= DURA ? leerCodigo(g.codigo) : null;
  } catch {
    return null;
  }
}

/** Ya se mandó: otra persona que cree su cuenta en este aparato no hereda la llegada. */
export function olvidarLlegada() {
  try {
    localStorage.removeItem(CLAVE);
    localStorage.removeItem(INVITA);
  } catch {
    // nada
  }
}
