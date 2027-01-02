/**
 * El correo de la Cabina. La Cabina (en la página de la radio) no puede hablar con el servidor de la web: el marco de los
 * mensajes, que está siempre abierto aunque no se vea, le lleva sus cartas —el diario del programa, lo que se hizo en la radio
 * y las invitaciones— y le contesta si llegaron. Solo atiende a la Cabina que lo tiene dentro.
 */
import { useEffect } from "react";
import { CLAVE_PROGRAMA } from "@shared/cabina-reportes";
import { enLaCabina, origenDeLaRadio } from "@/lib/incrustado";

export type Motivo = "sesion" | "red" | "no";
export type Respuesta = { af: "mensajes"; tipo: "guardado"; id: string | number } & ({ ok: true; datos: unknown } | { ok: false; motivo: Motivo });
type Pedir = (ruta: string, metodo: string, cuerpo: unknown) => Promise<{ estado: number; datos: unknown }>;

const RUTA = "/api/radio/cabina";

/** A dónde va cada carta; `null` si no se puede llevar. */
export function destinoDe(que: unknown, datos: unknown): { ruta: string; metodo: "PUT" | "POST"; cuerpo: unknown } | null {
  const d = datos as { clave?: unknown; hechos?: unknown } | null | undefined;
  if (que === "programa") return typeof d?.clave === "string" && CLAVE_PROGRAMA.test(d.clave) ? { ruta: `${RUTA}/programas/${d.clave}`, metodo: "PUT", cuerpo: d } : null;
  if (que === "hechos") {
    const hechos = Array.isArray(datos) ? datos : d?.hechos;
    return Array.isArray(hechos) ? { ruta: `${RUTA}/hechos`, metodo: "POST", cuerpo: { hechos } } : null;
  }
  if (que === "invitacion") return { ruta: `${RUTA}/invitacion`, metodo: "POST", cuerpo: datos ?? {} };
  return null;
}

/** «sesion»: hay que entrar otra vez; «red»: se puede volver a probar; «no»: así no se va a poder. */
export const motivoDe = (estado: number): Motivo => (estado === 401 ? "sesion" : estado === 408 || estado === 429 || estado >= 500 ? "red" : "no");

const pedirALaWeb: Pedir = async (ruta, metodo, cuerpo) => {
  const r = await fetch(ruta, { method: metodo, credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  return { estado: r.status, datos: await r.json().catch(() => null) };
};

/** Lleva una carta y devuelve qué contestar; `null` si eso no era una carta. */
export async function atender(carta: unknown, pedir: Pedir = pedirALaWeb): Promise<Respuesta | null> {
  const c = carta as { af?: unknown; tipo?: unknown; id?: unknown; que?: unknown; datos?: unknown } | null;
  if (c?.af !== "cabina" || c.tipo !== "guarda" || (typeof c.id !== "string" && typeof c.id !== "number")) return null;
  const base = { af: "mensajes", tipo: "guardado", id: c.id } as const;
  const a = destinoDe(c.que, c.datos);
  if (!a) return { ...base, ok: false, motivo: "no" };
  try {
    const { estado, datos } = await pedir(a.ruta, a.metodo, a.cuerpo);
    return estado >= 200 && estado < 300 ? { ...base, ok: true, datos } : { ...base, ok: false, motivo: motivoDe(estado) };
  } catch {
    return { ...base, ok: false, motivo: "red" };
  }
}

export function useCorreo() {
  useEffect(() => {
    const origen = enLaCabina() ? origenDeLaRadio() : null;
    if (!origen) return;
    // las cartas salen en el orden en que llegan: un diario de antes no pisa al de después
    let cola = Promise.resolve();
    const oir = (e: MessageEvent) => {
      if (e.origin !== origen || e.source !== window.parent || e.data?.tipo !== "guarda") return;
      const carta = e.data;
      cola = cola.then(async () => {
        const respuesta = await atender(carta);
        if (respuesta) window.parent.postMessage(respuesta, origen);
      });
    };
    window.addEventListener("message", oir);
    return () => window.removeEventListener("message", oir);
  }, []);
}
