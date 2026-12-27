/**
 * Los hechos de un juego que sacó el servidor mientras se jugaba (las lámparas de «¿Quién es sabio?»), firmados. Quien juega
 * sin cuenta guarda el sello en su aparato y, al entrar, lo entrega para sumarlo a la suya: nadie puede escribir uno a mano.
 */
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { NivelBot } from "@shared/mesa";
import type { Hechos } from "@shared/mesa/avance";

/** `j` el juego, `n` el nivel, `c` el capítulo de su historia y `x` lo que lo hace único. */
export type Sellado = { j: string; h: Hechos; n: NivelBot; c: number | null; x: string };

const SECRETO = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? randomBytes(32).toString("hex") : "dev_secret");
const firma = (s: string) => createHmac("sha256", SECRETO).update(`avance:${s}`).digest("base64url");

export function sellar(x: Omit<Sellado, "x">): string {
  const s = Buffer.from(JSON.stringify({ ...x, x: randomUUID() } satisfies Sellado)).toString("base64url");
  return `${s}.${firma(s)}`;
}
export function abrirSello(v: unknown): Sellado | null {
  if (typeof v !== "string" || v.length > 2000) return null;
  const [s, f] = v.split("."), buena = Buffer.from(firma(s ?? "")), dada = Buffer.from(f ?? "");
  if (!s || buena.length !== dada.length || !timingSafeEqual(buena, dada)) return null;
  return JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Sellado;
}
