/** «Atrapa el fuego»: el aceite que queda, las lámparas de la calle que ya alumbran, cuánto vale cada llama y el botón que aviva el fuego. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DURA, FUEGO, type EstadoFuego } from "@shared/arcade/fuego";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { golpe, nota } from "@/games/templo/mesa/mesa-sonido";
import { Bucle } from "./bucle";
import { AIRE_FUEGO, Fuego3D } from "./fuego3d";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, rumor, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";
import "./fuego.css";

const LUGAR = ["Las calles de Jerusalén", "El campamento en el desierto", "El templo de Salomón", "El monte Carmelo", "El aposento alto"];
const GLORIA = ["¡Jerusalén está encendida!", "¡La columna de fuego!", "¡La gloria llenó la casa!", "¡Cayó fuego del cielo!", "¡Lenguas como de fuego!"];
/** Lo que se dice mientras hace falta: cada cosa, las primeras veces que sale. */
const PISTAS = {
  mueve: "Desliza el dedo y atrapa las llamas", raton: "Mueve el ratón, o usa las flechas, y atrapa las llamas", agua: "Esquiva el agua: apaga tu lámpara", aceite: "La vasija trae aceite para tu lámpara",
  lista: "¡Tu llama está llena! Toca el botón y todo el fuego vendrá a ti", sopla: "Sal del viento, o se llevará tu llama", humea: "¡Rápido! Atrapa una llama antes de que se apague",
};
type Pista = keyof typeof PISTAS;
const sabe = (k: Pista, mas = false): number => {
  try {
    const v = JSON.parse(localStorage.getItem("fuego:pistas") ?? "{}") as Record<string, number>;
    if (mas) localStorage.setItem("fuego:pistas", JSON.stringify({ ...v, [k]: (v[k] ?? 0) + 1 }));
    return v[k] ?? 0;
  } catch {
    return 0;
  }
};
const vista = (e: EstadoFuego) => ({
  luz: Math.ceil(e.luz / 2) * 2, poca: !e.aviva && !e.final && e.luz < 26, por: (1 + e.calor) * (e.aviva ? 2 : 1), calor: e.calor, van: e.encendidas, de: e.por, en: e.en, lugares: e.lugares.length,
  fervor: Math.round(e.aviva ? (e.aviva / DURA.aviva) * 50 : e.fervor / 2) * 2, lista: e.fervor >= 100 && !e.aviva && !e.final && !e.fiesta, arde: e.aviva > 0,
});

// cada llama es una nota, y una figura entera, una melodía: sube mientras no se corte, y empieza más arriba con cada calor
const ESCALA = [0, 2, 4, 7, 9], PASOS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 8, 7, 6, 7, 8, 9, 10, 9, 8, 7];
const tono = (n: number) => 440 * 2 ** ((ESCALA[n % 5] + 12 * Math.floor(n / 5) + 3) / 12);
const toca = {
  llama(n: number, calor: number, oro: boolean) {
    const f = tono(PASOS[n % PASOS.length] + calor);
    nota(f, 0, 0.17, "sine", 0.1);
    nota(f * 2, 0, 0.08, "sine", 0.025);
    golpe(0, 0.05, 760, 0.07, 0.8);
    if (oro) nota(f * 1.5, 0.05, 0.36, "triangle", 0.09), nota(f * 2, 0.1, 0.42, "sine", 0.07);
  },
  cae: () => golpe(0, 0.07, 260, 0.1),
  sube: (n: number) => [0, 2, 4, 7].forEach((x, i) => nota(tono(x + n), i * 0.05, 0.26, "triangle", 0.11)),
  baja: () => nota(440, 0, 0.2, "triangle", 0.09, 294),
  aceite: () => (golpe(0, 0.12, 420, 0.16), [0, 2, 5].forEach((x, i) => nota(tono(x) / 2, i * 0.07, 0.24, "sine", 0.14, (tono(x) / 2) * 1.06))),
  moja: () => (golpe(0, 0.1, 480, 0.26), golpe(0.02, 0.5, 4600, 0.13, 0.5), nota(330, 0, 0.3, "triangle", 0.12, 165)),
  vapor: () => golpe(0, 0.2, 4200, 0.05, 0.5),
  llena: () => [3, 5, 8].forEach((x, i) => nota(tono(x), i * 0.08, 0.5, "sine", 0.1)),
  /** La luz llega a la casa del vecino medio segundo después de salir de la mano. */
  lampara: (n: number) => (golpe(0, 0.3, 1100, 0.07, 1.2), nota(tono(n % 8) / 2, 0.46, 0.8, "sine", 0.15), nota(tono((n % 8) + 2), 0.5, 0.6, "sine", 0.06)),
  humea: () => (golpe(0, 0.8, 3600, 0.09, 0.5), [392, 330, 262].forEach((f, i) => nota(f, i * 0.14, 0.26, "triangle", 0.11))),
};

export default function Fuego({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Fuego3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number } | null>(null);
  const [pista, setPista] = useState<Pista | null>(null);
  const puntos = useRef<HTMLElement>(null), visto = useRef(0), fin = useRef(false), frase = useRef({ n: 0, t: 0 }), dicho = useRef({ k: null as Pista | null, n: 0, ya: new Set<Pista>() });
  const oro = useRef<{ t: string; x: number; y: number } | null>(null);
  const [capa, vuela] = useVuelan();
  const mano = useRef<Fuego3D | null>(null), bucle = useRef<Bucle<EstadoFuego>>(null!);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(FUEGO, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;

  /** Una pista a la vez: cada una sale en las dos primeras partidas en que hace falta, y la del pábilo, siempre. */
  const di = (k: Pista, cuadros: number) => {
    const d = dicho.current;
    if (d.ya.has(k) && k !== "humea") return;
    d.ya.add(k);
    if (k !== "humea" && sabe(k) > 1) return;
    sabe(k, true);
    (d.k = k), (d.n = b.e.n + cuadros), setPista(k);
  };
  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s, e = b.e;
    if (que === "llama") {
      const f = frase.current;
      f.n = e.n - f.t > 40 ? 0 : f.n + 1;
      f.t = e.n;
      toca.llama(f.n, e.calor, k === "oro");
      if (k === "oro" && !e.final && !e.fiesta) oro.current = { t: `+${50 * (1 + e.calor) * (e.aviva ? 2 : 1)}`, x, y };
    } else if (que === "cae") toca.cae();
    else if (que === "entera") {
      // la última de una figura es la dorada: con un aviso basta
      oro.current = null;
      vuela(tf("¡Entera! +{0}", n), x, y - 92, "regalo");
    }
    else if (que === "sube") {
      toca.sube(n);
      vuela(tf("Todo vale ×{0}", n + 1), x, y - 120, "grande");
    } else if (que === "baja") toca.baja();
    else if (que === "aceite") {
      toca.aceite();
      vuela(t("¡Aceite!"), x, y - 60, "regalo");
    } else if (que === "moja") {
      toca.moja();
      vuela(t("¡Agua!"), x, y - 60, "alerta");
      navigator.vibrate?.(80);
    } else if (que === "vapor") n && toca.vapor();
    else if (que === "sopla") {
      suena.zumba();
      vuela(t("¡La ráfaga!"), x, y - 60, "alerta");
      navigator.vibrate?.(60);
    } else if (que === "aviso") di("sopla", 200);
    else if (que === "viento") suena.viento();
    else if (que === "lista") {
      toca.llena();
      di("lista", 420);
    } else if (que === "aviva") {
      suena.fuego();
      // si acaba de llegar a un lugar, su nombre no se tapa
      setAviso((a) => (a && LUGAR.includes(a.t) ? a : { t: "¡Aviva el fuego!", n: Date.now() }));
      navigator.vibrate?.([40, 30, 90]);
    } else if (que === "deshace") vuela(tf("¡Se fue la nube! +{0}", n), x, y, "regalo");
    else if (que === "lampara") toca.lampara(n);
    else if (que === "calle") {
      suena.triunfo();
      setAviso({ t: GLORIA[n], n: Date.now() });
      navigator.vibrate?.([30, 40, 30, 40, 120]);
    } else if (que === "lugar") {
      suena.zumba();
      setAviso({ t: LUGAR[n], n: Date.now() });
    } else if (que === "poca") {
      suena.cuidado();
      vuela(t("Queda poco aceite"), x, y - 70, "alerta");
    } else if (que === "humea") {
      toca.humea();
      di("humea", n);
      navigator.vibrate?.([60, 60, 60]);
    } else if (que === "salva") {
      suena.regalo();
      vuela(t("¡Volvió la llama!"), x, y - 70, "regalo");
    } else if (que === "gano") suena.regalo();
    else if (que === "apaga") suena.pena();
  };
  const cuadro = () => {
    const e = b.e, d = dicho.current, o = oro.current;
    if (o) vuela(o.t, o.x, o.y - 46, "mucho"), (oro.current = null);
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    // las pistas: la primera hasta que atrapa unas cuantas, y las demás cuando lo suyo asoma por arriba
    if (e.n === 20) di(matchMedia("(pointer: coarse)").matches ? "mueve" : "raton", 420);
    for (const c of e.cosas) if (c.k > 1 && c.y > 9 && c.y < 13 && !d.k) di(c.k === 2 ? "aceite" : "agua", 210);
    if (d.k && (e.n > d.n || (d.k === "humea" && !e.humea) || (d.k === "lista" && e.aviva) || (/^(mueve|raton)$/.test(d.k) && (e.cuenta.llamas ?? 0) > 5) || e.fin !== null)) (d.k = null), setPista(null);
    if (e.fin === null || fin.current) return;
    fin.current = true;
    const c = e.cuenta;
    setTimeout(() => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? (e.lugares.length > 1 ? "¡La noche entera se iluminó!" : "¡Todo quedó encendido!") : e.fin ? "¡Ya casi amanecía!" : "Tu lámpara se apagó",
      filas: [{ t: "Lámparas encendidas", v: num(c.lamparas ?? 0) }, { t: "Racha más larga", v: num(e.mejor) }, { t: "Figuras enteras", v: num(c.figuras ?? 0) }, { t: "Veces que te mojaste", v: num(c.mojadas ?? 0) }],
    }), e.fin === 1 ? 900 : 1500);
  };
  const cuadroYa = useRef(cuadro);
  cuadroYa.current = cuadro;

  useEffect(() => {
    if (!mesa) return;
    let viva = true;
    void mesa.listas().then(() => viva && (setLista(true), setAviso({ t: LUGAR[b.e.lugares[0]], n: Date.now() })));
    return () => {
      viva = false;
    };
  }, [mesa, b]);
  // el cartel se va por reloj: con «reducir movimiento» no hay animación que avise
  useEffect(() => {
    if (!aviso) return;
    const x = setTimeout(() => setAviso(null), 1900);
    return () => clearTimeout(x);
  }, [aviso]);
  useEffect(() => {
    if (!lista || pausa) return;
    const calla = [musica("siervos-2", 0.2), rumor(0.05)];
    return () => calla.forEach((f) => f());
  }, [lista, pausa]);
  useEffect(() => {
    if (!mesa) return;
    const x = new Set<number>(), mueve = () => mesa.tecla((x.has(1) ? 1 : 0) - (x.has(-1) ? 1 : 0));
    const lado = (ev: KeyboardEvent) => (/^(arrowleft|a)$/i.test(ev.key) ? -1 : /^(arrowright|d)$/i.test(ev.key) ? 1 : 0);
    const baja = (ev: KeyboardEvent) => {
      const l = lado(ev);
      if (l) x.add(l), mueve(), ev.preventDefault();
      // en un botón, la barra y «Entrar» son del botón
      else if (/^( |enter|arrowup|w)$/i.test(ev.key) && !ev.repeat && !(ev.target as HTMLElement).closest?.("button")) mesa.aviva(), ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => (x.delete(lado(ev)), mueve()), nada = () => (x.clear(), mueve());
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada));
  }, [mesa]);

  return (
    <Lienzo<Fuego3D>
      juego="fuego" aire={AIRE_FUEGO} lista={lista} espera="Llenando tu lámpara de aceite…"
      crea={(e) => new Fuego3D(e, b, { suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="fu-aceite" role="img" aria-label={tf("Aceite: {0} %", v.luz)} data-poca={v.poca || undefined} style={{ "--va": `${v.luz}%` } as CSSProperties} data-testid="fuego-aceite"><img src="/arte-juegos/v1/aceite.webp" alt="" width={16} height={25} /><i /></span>
            <span className="ac-dato ac-veces fu-por" data-calor={v.calor} data-si={v.por > 1 || undefined} translate="no" key={v.por}>×{v.por}</span>
          </div>
          <div className="ac-fila fu-calle">
            <span className="fu-lamparas" role="img" aria-label={tf("Lámparas encendidas: {0} de {1}", v.van, v.de)} data-testid="fuego-lamparas">{Array.from({ length: v.de }, (_, i) => <i key={i} data-si={i < v.van || undefined} />)}</span>
            {v.lugares > 1 && <span className="ac-dato">{tf("{0} de {1}", v.en + 1, v.lugares)}</span>}
          </div>
        </div>
      }
      abajo={
        <div data-orilla="abajo" className="ac-abajo fu-abajo">
          <button type="button" className="fu-aviva" disabled={!v.lista} data-lista={v.lista || undefined} data-arde={v.arde || undefined} style={{ "--q": `${v.fervor}%` } as CSSProperties} aria-label={t("Aviva el fuego")} data-testid="fuego-aviva"
            onPointerDown={() => mano.current?.aviva()} onClick={() => mano.current?.aviva()}>
            {v.lista && <b>¡Aviva el fuego!</b>}
            <span className="ac-toma"><img src="/arte-juegos/v1/accion/re-llama.webp" alt="" width={44} height={44} /></span>
          </button>
        </div>
      }
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {/* mientras carga se pinta, casi invisible, lo que saldrá a media partida: la primera vez que el navegador lo dibuja, traba el juego un instante */}
      {!lista && (
        <div className="fu-tibio" aria-hidden="true">
          {[{ "data-lista": true }, { "data-arde": true }].map((x, i) => (
            <span key={i} className="fu-aviva" {...x} style={{ "--q": "60%" } as CSSProperties}>{!i && <b>¡Aviva el fuego!</b>}<span className="ac-toma"><img src="/arte-juegos/v1/accion/re-llama.webp" alt="" width={44} height={44} /></span></span>
          ))}
          <span className="ac-vuelan">{["mucho", "regalo", "alerta", "grande"].map((c) => <span key={c} className={c}>+0123456789×</span>)}</span>
          <p className="ac-cartel fu-cartel">¡Aviva el fuego!</p>
        </div>
      )}
      {lista && pista && !pausa && <p className="ac-pista fu-pista" key={pista} role="status" data-prisa={pista === "humea" || undefined}>{t(PISTAS[pista])}</p>}
      {aviso && <p className="ac-cartel fu-cartel" key={aviso.n} role="status">{t(aviso.t)}</p>}
    </Lienzo>
  );
}
