/**
 * Hablar en una sala en línea: la voz (voz-red.ts), las caritas, las frases y los versículos. No hay texto libre, y cada quien lee
 * las frases en su idioma. Lo que dice alguien sale en un globo junto a su puesto; a quien habla se le enciende un aro.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import * as Ventana from "@radix-ui/react-dialog";
import { Ear, Headphones, Loader2, MessageCircle, Mic, MicOff, PhoneOff, Volume2, VolumeX, X } from "lucide-react";
import { VERSICULOS_RAPIDOS } from "@shared/ciudad";
import { CARITAS, FRASES_SALA, FRASE_SALA_CADA_MS, type FraseVista, type SalaVista } from "@shared/juegos-grupo";
import { juegosRed } from "@/games/templo/juegos-red";
import { nota } from "@/games/templo/mesa/mesa-sonido";
import { Cara, sinRobot } from "@/games/templo/mesa/vida";
import { sePuedeHablar, useVoz, vozRed, type PersonaVoz } from "./voz-red";
import "./charla.css";

/** Con quién se puede hablar: las personas de la sala que no soy yo. */
export const conQuien = (s: SalaVista) => s.miembros.filter((m) => !m.bot && !m.yo);
const frases = (s: SalaVista) => FRASES_SALA.filter((f) => (f.id !== "s-corre" || s.juego === "carrera") && (f.id !== "s-piedras" || s.juego === "muro"));

// ---------------------------------------------------------------- decir una frase
let libre = 0;
function useDecir(luego?: () => void) {
  const [aviso, setAviso] = useState<string | null>(null), [espera, setEspera] = useState(false);
  useEffect(() => {
    if (!espera) return;
    const x = setTimeout(() => setEspera(false), Math.max(60, libre - Date.now()));
    return () => clearTimeout(x);
  }, [espera]);
  const decir = async (id: string) => {
    if (Date.now() < libre) return;
    libre = Date.now() + FRASE_SALA_CADA_MS + 120;
    setEspera(true);
    luego?.();
    const r = await juegosRed.accion("/sala/frase", { id });
    setAviso(r.ok ? null : r.message);
  };
  return { decir: (id: string) => void decir(id), aviso, espera };
}
function Caritas({ decir, espera }: { decir: (id: string) => void; espera: boolean }) {
  return <div className="ch-caritas" role="group" aria-label="Caritas">{CARITAS.map((c) => <button key={c.id} type="button" disabled={espera} aria-label={c.nombre} onClick={() => decir(c.id)} data-testid={`charla-${c.id}`}><span aria-hidden="true">{c.cara}</span></button>)}</div>;
}

/** El asiento de cada uno en la sala: con él va el color de su aro, el mismo en todas partes. */
/** El número que da el color del aro. Sentados a una mesa es el del asiento, como en su placa. */
const silla = (sala: SalaVista, pj: number | undefined) => {
  const i = sala.miembros.findIndex((m) => m.pj === pj), m = sala.miembros[i], p = sala.partida;
  const a = m && p?.juego === "mesa" ? p.mesa.asientos.find((x) => (m.yo ? x.yo : x.nombre === m.nombre)) : undefined;
  return a ? a.n : Math.max(0, i);
};

// ---------------------------------------------------------------- la voz
const COMO: Record<PersonaVoz["estado"] | "mudo" | "oye" | "habla", string> = { uniendo: "Conectando…", sin: "Su red no deja pasar la voz", listo: "Puede hablar", habla: "Hablando", mudo: "Micrófono cerrado", oye: "Solo oye" };
export function VozDeLaSala({ sala }: { sala: SalaVista }) {
  const v = useVoz(), otros = sala.miembros.filter((m) => m.voz && !m.yo);
  if (!sePuedeHablar()) return <p className="ch-nota">Este navegador no deja hablar. Usa las caritas y las frases.</p>;
  if (v.fase !== "dentro")
    return (
      <section className="ch-voz" aria-label="Hablar con la voz">
        {otros.length > 0 && <p className="ch-dentro"><span>{otros.slice(0, 5).map((m) => <Cara key={m.pj} nombre={m.nombre} n={silla(sala, m.pj)} tam={30} />)}</span><b>{otros.length === 1 ? "Ya hay alguien en la voz" : "Ya están hablando"}</b></p>}
        <div className="ch-entra">
          <button type="button" className="ch-hablar" data-chispa disabled={v.fase === "entrando"} onClick={() => void vozRed.entra(true)} data-testid="voz-hablar">{v.fase === "entrando" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Mic aria-hidden="true" />} Hablar</button>
          <button type="button" disabled={v.fase === "entrando"} onClick={() => void vozRed.entra(false)} data-testid="voz-oir"><Headphones aria-hidden="true" /> Solo oír</button>
        </div>
        {v.aviso && <p className="ch-aviso" role="alert">{v.aviso}</p>}
        <p className="ch-nota">La voz va directa de un teléfono a otro. No se graba.</p>
      </section>
    );
  const habla = v.modo === "habla";
  return (
    <section className="ch-voz" aria-label="Hablar con la voz" data-testid="voz-dentro">
      <div className="ch-entra">
        <button type="button" className="ch-hablar" data-abierto={habla || undefined} data-hablo={v.hablo || undefined} aria-pressed={habla} onClick={() => void vozRed.modo(habla ? "mudo" : "habla")} data-testid="voz-micro">{habla ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />} {habla ? "Te oyen" : "Abrir micrófono"}</button>
        <button type="button" onClick={() => vozRed.sale()} data-testid="voz-salir"><PhoneOff aria-hidden="true" /> Salir</button>
      </div>
      {(v.aviso || v.sordo) && <p className="ch-aviso" role="alert">{v.aviso ?? "A tu micrófono no le llega sonido. Revisa que no esté apagado o elige otro."}</p>}
      {v.gente.length ? (
        <ul className="ch-gente">
          {v.gente.map((p) => (
            <li key={p.id} data-habla={p.habla || undefined}>
              <Cara nombre={p.nombre} n={silla(sala, p.pj)} tam={38} />
              <span><b translate="no">{p.nombre}</b><small>{COMO[p.estado !== "listo" ? p.estado : p.modo !== "habla" ? p.modo : p.habla ? "habla" : "listo"]}</small></span>
              {p.estado === "sin" ? <button type="button" onClick={() => vozRed.otraVez()}>Probar otra vez</button> : <button type="button" className="ch-redondo" aria-pressed={p.callado} aria-label={p.callado ? "Volver a oír" : "Callar solo para mí"} onClick={() => vozRed.calla(p.pj)}>{p.callado ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}</button>}
            </li>
          ))}
        </ul>
      ) : <p className="ch-nota">Ya estás en la voz. Cuando entre alguien más, se oirán.</p>}
      {v.micros.length > 1 && v.modo !== "oye" && (
        <details className="ch-cual" open={v.sordo || undefined}><summary>Cambiar de micrófono</summary><select translate="no" aria-label="Micrófono" value={v.micro} onChange={(ev) => void vozRed.micro(ev.target.value)}>{v.micros.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}</select></details>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- mientras se juega
/** Los botones de arriba de la mesa: el micrófono (si ya se entró a la voz) y el de hablar. Trae también los globos. */
export function BotonCharla({ sala }: { sala: SalaVista }) {
  const [abierta, setAbierta] = useState(false), v = useVoz(), habla = v.modo === "habla";
  useAros(sala);
  if (!conQuien(sala).length) return null;
  return (
    <>
      {v.fase === "dentro" && v.modo !== "oye" && <button type="button" className="ch-arriba" data-abierto={habla || undefined} data-hablo={v.hablo || undefined} aria-pressed={habla} aria-label={habla ? "Cerrar mi micrófono" : "Abrir mi micrófono"} onClick={() => void vozRed.modo(habla ? "mudo" : "habla")} data-testid="charla-micro">{habla ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}</button>}
      <button type="button" className="ch-arriba" aria-label="Hablar con los demás" onClick={() => setAbierta(true)} data-testid="charla-abrir">{v.fase === "dentro" && v.modo === "oye" ? <Ear aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}</button>
      {abierta && <Hoja sala={sala} cerrar={() => setAbierta(false)} />}
      <Globos sala={sala} />
    </>
  );
}
function Hoja({ sala, cerrar }: { sala: SalaVista; cerrar: () => void }) {
  const { decir, aviso, espera } = useDecir(cerrar);
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal>
        <Ventana.Overlay className="ch-tapa" />
        <Ventana.Content className="cj-hoja ch-hoja" aria-describedby={undefined} data-testid="charla-hoja">
          <Ventana.Title>Hablar con los demás</Ventana.Title>
          <div className="ch-rollo">
            <VozDeLaSala sala={sala} />
            <Caritas decir={decir} espera={espera} />
            {aviso && <p className="ch-aviso" role="alert">{aviso}</p>}
            <div className="ch-frases" role="group" aria-label="Frases">{frases(sala).map((f) => <button key={f.id} type="button" disabled={espera} onClick={() => decir(f.id)} data-testid={`charla-${f.id}`}>{f.texto}</button>)}</div>
            <details className="ch-versos"><summary>Un versículo</summary><div data-no-traducir>{VERSICULOS_RAPIDOS.map((x) => <button key={x.id} type="button" disabled={espera} onClick={() => decir(x.id)}>{x.texto} <small>{x.ref}</small></button>)}</div></details>
          </div>
          <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}

/** El puesto de alguien en la pantalla: su placa en la mesa, o su lugar en la carrera. */
function puestoDe(sala: SalaVista, pj: number | undefined): Element | null {
  const m = sala.miembros.find((x) => x.pj === pj), p = sala.partida;
  if (!m) return null;
  const suyo = document.querySelector(`[data-charla-pj="${m.pj}"]`);
  if (suyo || p?.juego !== "mesa") return suyo;
  const a = p.mesa.asientos.find((x) => (m.yo ? x.yo : x.nombre === m.nombre));
  return a ? document.querySelector(`.jm-mesa :is([data-testid="mesa-asiento-${a.n}"],.jb-persona[data-de="${a.n}"])`) : null;
}
/** Un aro en el puesto de quien está hablando. */
function useAros(sala: SalaVista) {
  const v = useVoz(), quienes = [...v.gente.filter((p) => p.habla && !p.callado).map((p) => p.pj), ...(v.hablo ? [sala.miembros.find((m) => m.yo)?.pj ?? 0] : [])].join();
  const s = useRef(sala);
  s.current = sala;
  useEffect(() => {
    const l = quienes ? quienes.split(",").flatMap((x) => puestoDe(s.current, Number(x)) ?? []) : [];
    l.forEach((e) => e.setAttribute("data-habla", ""));
    return () => l.forEach((e) => e.removeAttribute("data-habla"));
  }, [quienes]);
}
const dura = (f: FraseVista) => (f.cara ? 2600 : f.ref ? 7000 : 3800);
export function Globos({ sala }: { sala: SalaVista }) {
  const visto = useRef(sala.frases.at(-1)?.n ?? 0);
  const [l, setL] = useState<(FraseVista & { hasta: number })[]>([]);
  useEffect(() => {
    const ya = Date.now(), nuevas = sala.frases.filter((f) => f.n > visto.current).slice(-3).map((f) => ({ ...f, hasta: ya + dura(f) }));
    if (!nuevas.length) return;
    visto.current = nuevas.at(-1)!.n;
    // de cada persona, solo lo último
    setL((x) => [...x.filter((g) => !nuevas.some((f) => f.pj === g.pj)), ...nuevas].slice(-4));
    nota(660, 0, 0.09, "sine", 0.1, 880);
    nota(990, 0.07, 0.12, "sine", 0.07);
  }, [sala.frases]);
  useEffect(() => {
    if (!l.length) return;
    const x = setTimeout(() => setL((y) => y.filter((g) => g.hasta > Date.now())), Math.max(40, Math.min(...l.map((g) => g.hasta)) - Date.now() + 20));
    return () => clearTimeout(x);
  }, [l]);
  return createPortal(<div className="ch-globos" aria-live="polite" data-testid="charla-globos">{l.map((f, i) => <Globo key={f.n} f={f} i={i} sala={sala} />)}</div>, document.body);
}
function Globo({ f, i, sala }: { f: FraseVista; i: number; sala: SalaVista }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!, r = puestoDe(sala, f.pj)?.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    // sin un puesto a la vista, va arriba, uno debajo de otro
    if (!r?.width || r.bottom < 8 || r.top > innerHeight - 8) return void Object.assign(el.style, { left: "12px", top: `calc(var(--app-safe-top) + ${68 + i * 62}px)` });
    const medio = r.left + r.width / 2, x = Math.max(10, Math.min(innerWidth - w - 10, medio - w / 2)), abajo = r.top + r.height / 2 < innerHeight / 2;
    let y = abajo ? r.bottom + 11 : Math.max(8, r.top - h - 11);
    // dos que hablan a la vez desde puestos vecinos: el segundo se corre para no tapar al primero
    for (const o of el.parentElement!.children) {
      const b = o.getBoundingClientRect();
      if (o !== el && x < b.right + 4 && b.left - 4 < x + w && y < b.bottom + 4 && b.top - 4 < y + h) y = abajo ? b.bottom + 8 : b.top - h - 8;
    }
    Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
    el.dataset.punta = abajo ? "arriba" : "abajo";
    el.style.setProperty("--punta", `${Math.max(20, Math.min(w - 20, medio - x))}px`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="ch-globo" data-cara={f.cara || undefined} style={{ "--dura": `${dura(f)}ms` } as CSSProperties}>
      {!f.cara && <Cara nombre={f.de} n={silla(sala, f.pj)} tam={34} />}
      <span>{!f.cara && <b translate="no">{sinRobot(f.de)}</b>}<span translate={f.cara ? "no" : undefined}>{f.texto}</span>{f.ref && <small>{f.ref}</small>}</span>
    </div>
  );
}

// ---------------------------------------------------------------- mientras se espera, y al terminar
export function CharlaEnSala({ sala }: { sala: SalaVista }) {
  const { decir, aviso, espera } = useDecir(), lista = useRef<HTMLUListElement>(null);
  const dichas = sala.frases.slice(-5), ultima = dichas.at(-1)?.n;
  useEffect(() => {
    lista.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [ultima]);
  if (!conQuien(sala).length) return null;
  return (
    <section className="ch-espera" aria-labelledby="ch-t" data-testid="charla-sala">
      <h2 id="ch-t">Hablen mientras esperan</h2>
      <VozDeLaSala sala={sala} />
      {dichas.length > 0 && <ul ref={lista} className="ch-dichas" aria-live="polite">{dichas.map((f) => <li key={f.n} data-cara={f.cara || undefined}><Cara nombre={f.de} n={silla(sala, f.pj)} tam={30} /><span><b translate="no">{sinRobot(f.de)}</b><span translate={f.cara ? "no" : undefined}>{f.texto}</span></span></li>)}</ul>}
      <Caritas decir={decir} espera={espera} />
      <div className="ch-frases" data-fila role="group" aria-label="Frases">{frases(sala).map((f) => <button key={f.id} type="button" disabled={espera} onClick={() => decir(f.id)}>{f.texto}</button>)}</div>
      {aviso && <p className="ch-aviso" role="alert">{aviso}</p>}
    </section>
  );
}
/** Dos frases y tres caritas junto al resultado. */
export function CharlaDelFinal({ sala }: { sala: SalaVista }) {
  const { decir, espera } = useDecir();
  if (!conQuien(sala).length) return null;
  return (
    <div className="ch-final" role="group" aria-label="Hablar con los demás">
      {FRASES_SALA.filter((f) => f.id === "s-jugada" || f.id === "s-gracias").map((f) => <button key={f.id} type="button" disabled={espera} onClick={() => decir(f.id)}>{f.texto}</button>)}
      {CARITAS.slice(0, 5).map((c) => <button key={c.id} type="button" className="ch-sola" disabled={espera} aria-label={c.nombre} onClick={() => decir(c.id)}><span aria-hidden="true">{c.cara}</span></button>)}
    </div>
  );
}
