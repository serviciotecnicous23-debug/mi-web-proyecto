/** «Los viajes de Pablo»: el marcador del barco, los nombres sobre el mar y lo que se lee en cada puerto mientras se encienden las casas. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Flame, Sailboat, Umbrella, Wind } from "lucide-react";
import { AMIGOS, DURA, TABLAS, VIAJE, vale, type EstadoViaje, type Tipo } from "@shared/arcade/viajes";
import { SITIOS, type Amigo } from "@shared/arcade/viajes-puertos";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, rumor, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";
import { VISTAS } from "./viajes-costas";
import { AIRE_VIAJES, Viajes3D, type Rotulo, type VistaPuerto } from "./viajes3d";
import "./viajes.css";

const CARA = "/arte-juegos/v1/retratos/cara/";
export const NOMBRE_AMIGO: Record<Amigo, string> = { bernabe: "Bernabé", timoteo: "Timoteo", lidia: "Lidia", priscila: "Priscila", lucas: "Lucas" };
/** Lo que trae cada quien al subir. */
const TRAE: Record<Amigo, string> = { bernabe: "Bernabé trae 8 luces", timoteo: "Timoteo te acerca las luces", lidia: "Con Lidia, cada luz vale dos", priscila: "El toldo de Priscila aguanta un golpe", lucas: "Lucas repara el barco" };
/** El nombre de cada cosa la primera vez que sale. El paso de una ola y quien espera en su bote lo llevan siempre. */
const LETRERO: Partial<Record<Tipo, string>> = { g: "Vale 5 luces", r: "Esquiva las rocas", a: "La arena te frena", t: "Madero", n: "Un barco cruza", m: "Remolino", v: "Viento a favor", d: "Delfines", y: "Ahí cae el rayo", o: "¡Pasa por aquí!" };
const vista = (e: EstadoViaje) => ({
  i: e.i, va: Math.round(Math.min(1, e.s / e.tramos[e.i].largo) * 100), luces: e.luces, por: vale(e.racha) * (e.purpura ? 2 : 1), tablas: e.tablas, golpe: e.golpe > DURA.golpe - 30 ? 1 : 0,
  viento: Math.ceil((e.viento / DURA.viento) * 16), iman: Math.ceil((e.iman / DURA.iman) * 16), purpura: Math.ceil((e.purpura / DURA.purpura) * 16), toldo: e.toldo ? 1 : 0, empieza: e.i === 0 && e.s < 52, muelle: e.muelle !== null,
});

export default function Viajes({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Viajes3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; sub?: string; n: number } | null>(null);
  const [puerto, setPuerto] = useState<VistaPuerto | null>(null);
  const [telon, setTelon] = useState(false);
  const puntos = useRef<HTMLElement>(null), visto = useRef(0), fin = useRef(false), sonada = useRef(0);
  const raiz = useRef<HTMLDivElement>(null), meta = useRef<HTMLDivElement>(null), islas = useRef<HTMLDivElement>(null), letreros = useRef<HTMLDivElement>(null), salieron = useRef(new Map<Tipo, number>());
  const [capa, vuela] = useVuelan();
  const mano = useRef<Viajes3D | null>(null), bucle = useRef<Bucle<EstadoViaje>>(null!);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(VIAJE, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;
  const tramo = b.e.tramos[v.i], a = SITIOS[tramo.a].nombre, con = VISTAS[tramo.a] ?? [];

  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s;
    if (que === "luz") {
      suena.luz(Math.min(14, n % 15));
      if (k === "g") vuela("+5", x, y - 20, "mucho");
      if (vale(n) > vale(n - (k === "g" ? 5 : 1))) setAviso({ t: vale(n) === 2 ? "¡Las luces valen el doble!" : "¡Las luces valen el triple!", n: Date.now() }), suena.regalo();
    } else if (que === "golpe") {
      if (k === "y") suena.derrumbe();
      else if (k === "o") suena.chapoteo(1.6);
      else suena.piedra(1, true);
      suena.hondo();
      suena.cuidado();
      vuela(n > 1 ? tf("Se apagan {0} luces", n) : n ? t("Se apaga una luz") : t("¡Cuidado!"), x, y, "alerta");
      navigator.vibrate?.([70, 40, 50]);
    } else if (que === "toldo") {
      suena.liga();
      vuela(t("¡El toldo aguantó el golpe!"), x, y, "regalo");
      navigator.vibrate?.(50);
    } else if (que === "amigo") {
      suena.regalo();
      setAviso({ t: TRAE[k as Amigo], n: Date.now() });
      navigator.vibrate?.(30);
    } else if (que === "viento") {
      suena.viento();
      vuela(t("¡Viento a favor!"), x, y - 20, "regalo");
    } else if (que === "arena") {
      suena.patinazo(0.5);
      vuela(t("Arena"), x, y, "alerta");
    } else if (que === "remolino") {
      suena.zumba();
      vuela(t("¡Remolino!"), x, y, "alerta");
    } else if (que === "delfines") {
      suena.chapoteo(0.7);
      suena.regalo();
      vuela(`+${n}`, x, y, "mucho");
    } else if (que === "paso") {
      suena.chapoteo(0.9);
      vuela(tf("¡Bien pasada! +{0}", n), x, y, "regalo");
    } else if (que === "refuerzo") {
      suena.liga();
      suena.regalo();
      setAviso({ t: "¡Ciñen la nave con refuerzos!", n: Date.now() });
    } else if (que === "rayo") suena.derrumbe();
    else if (que === "puerto") {
      if (b.e.tramos[n].mar === "tempestad") suena.derrumbe(), suena.chapoteo(1.6), navigator.vibrate?.([120, 60, 120]);
      else suena.gente(0.5), suena.gong();
    } else if (que === "roto") suena.derrumbe(), suena.pena();
  };
  const cuadro = () => {
    const e = b.e, m = mano.current;
    if (!m) return;
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    // los nombres van con lo que nombran
    const tabla = raiz.current?.closest(".m3")?.querySelector("[data-orilla=arriba]")?.getBoundingClientRect(), alLado = !!tabla && tabla.width < innerWidth * 0.45, bajo = tabla && !alLado ? tabla.bottom + 48 : 60, izq = alLado ? tabla!.right + 8 : 0;
    const pon = (el: HTMLElement | undefined | null, r: Rotulo, arriba = 0) => {
      if (!el) return;
      el.style.opacity = r.a.toFixed(2);
      if (r.a < 0.02) return;
      // dentro de la pantalla y ningún nombre encima de otro: el que llega después sube
      const mide = el.offsetWidth / 2, x = Math.max(izq + mide + 8, Math.min(raiz.current!.clientWidth - mide - 8, r.x));
      let y = Math.max(arriba, r.y);
      for (const p of puestos) if (Math.abs(p.x - x) < p.w + mide + 6 && Math.abs(p.y - y) < 34) y = p.y - 36 < arriba ? p.y + 36 : p.y - 36;
      puestos.push({ x, y, w: mide });
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }, puestos: { x: number; y: number; w: number }[] = [];
    pon(meta.current, m.rotuloMeta(), bajo);
    [...(islas.current?.children ?? [])].forEach((el, i) => pon(el as HTMLElement, m.rotuloIsla(i), bajo + 30));
    const quieren: number[] = [];
    if (e.muelle === null && e.s > 17) for (let i = e.k; i < e.cosas.length && e.cosas[i].s < e.s + 66 && quieren.length < 3; i++) {
      const c = e.cosas[i], id = e.i * 1000 + i;
      if (c.ya || c.s < e.s || (c.t !== "c" && !LETRERO[c.t])) continue;
      if (c.t === "o" && quieren.some((j) => e.cosas[j].t === "o")) continue;
      if (c.t !== "o" && c.t !== "c") {
        if ((salieron.current.get(c.t) ?? id) !== id) continue;
        salieron.current.set(c.t, id);
      }
      quieren.push(i);
    }
    [...(letreros.current?.children ?? [])].forEach((el, j) => {
      const x = el as HTMLElement, i = quieren[j], c = e.cosas[i];
      if (!c) return void (x.style.opacity = "0");
      const quien = c.t === "c" ? AMIGOS[c.k] : "", dice = t(quien ? NOMBRE_AMIGO[quien as Amigo] : LETRERO[c.t]!);
      if (x.dataset.dice !== dice) {
        x.dataset.dice = dice;
        x.dataset.t = c.t;
        x.lastElementChild!.textContent = dice;
        const foto = x.firstElementChild as HTMLImageElement;
        foto.hidden = !quien;
        if (quien) foto.src = `${CARA}${quien}.webp`;
      }
      pon(x, m.rotuloCosa(i), bajo + 20);
    });
    if (fin.current || (e.fin !== 0 && e.fin !== 0.5)) return;
    fin.current = true;
    setTimeout(termina, 2600);
  };
  const termina = () => {
    const e = b.e, c = e.cuenta;
    alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? "¡La luz llegó a las ciudades!" : e.fin ? "El barco no aguantó más golpes" : "El barco se partió en el mar",
      filas: [{ t: "Casas encendidas", v: num(c.casas ?? 0) }, { t: "Ciudades completas", v: num(c.ciudades ?? 0) }, { t: "Luces del mar", v: num(c.luces ?? 0) }, { t: "Golpes", v: num(c.golpes ?? 0) }],
    });
  };
  const cuadroYa = useRef(cuadro);
  cuadroYa.current = cuadro;
  const rumbo = (i: number) => setAviso({ t: tf("Rumbo a {0}", t(SITIOS[b.e.tramos[i].a].nombre)), sub: tf("Saliendo de {0}", t(SITIOS[b.e.tramos[i].de].nombre)), n: Date.now() });
  const zarpa = () => {
    if (b.e.fin !== null) return termina();
    suena.toque();
    setTelon(true);
    setTimeout(() => mano.current?.zarpa(), 420);
  };

  useEffect(() => {
    if (!mesa) return;
    let viva = true;
    void mesa.listas().then(() => viva && (setLista(true), rumbo(0)));
    return () => {
      viva = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesa]);
  const brava = tramo.mar === "tempestad" && !puerto;
  useEffect(() => {
    if (!lista || pausa) return;
    const calla = [musica(brava ? "juegos-rapidos" : "portada", 0.2), rumor(brava ? 0.22 : 0.1)];
    return () => calla.forEach((f) => f());
  }, [lista, pausa, brava]);
  useEffect(() => {
    if (!mesa) return;
    const x = new Set<number>(), mueve = () => mesa.tecla((x.has(1) ? 1 : 0) - (x.has(-1) ? 1 : 0));
    const lado = (ev: KeyboardEvent) => (/^(arrowleft|a)$/i.test(ev.key) ? -1 : /^(arrowright|d)$/i.test(ev.key) ? 1 : 0);
    const baja = (ev: KeyboardEvent) => {
      const l = lado(ev);
      if (l) x.add(l), mueve(), ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => (x.delete(lado(ev)), mueve()), nada = () => (x.clear(), mueve());
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada));
  }, [mesa]);

  const aro = (nombre: string, q: number, hijo: React.ReactNode, clase = "") => <span className={`ac-ayuda ${clase}`} style={{ "--q": `${Math.round(q * 100)}%` } as CSSProperties} role="img" aria-label={t(nombre)}>{hijo}</span>;
  const cara = (k: Amigo) => <img src={`${CARA}${k}.webp`} alt="" width={30} height={30} className="vj-cara" />;
  const pueblos = tramo.pueblos, sitio = puerto && SITIOS[pueblos[puerto.k][0]], casas = puerto ? pueblos[puerto.k][1] : 0, ultimo = v.i === b.e.tramos.length - 1;
  return (
    <Lienzo<Viajes3D>
      juego="viajes" aire={AIRE_VIAJES} lista={lista} espera="Aparejando el barco…"
      crea={(e) => new Viajes3D(e, b, {
        suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current(), puerto: setPuerto,
        casa: (n) => { const ya = performance.now(); if (ya - sonada.current > 62) (sonada.current = ya), suena.luz(Math.min(14, Math.floor(n / 2.6))); },
        llena: () => suena.triunfo(),
        tramo: (i) => i && (setTimeout(() => setTelon(false), 260), rumbo(i)),
      })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba vj-arriba" data-puerto={!!puerto || undefined}>
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila vj-rumbo">
            <span className="ac-dato vj-a"><small>Rumbo a</small> <b data-testid="viaje-rumbo">{a}</b></span>
            <span className="ac-ruta vj-ruta" role="img" aria-label={tf("Vas por el {0} % del camino", v.va)} style={{ "--va": `${v.va}%` } as CSSProperties}>{con.map(([n, d]) => <em key={n} style={{ left: `${d * 100}%` }} />)}<Sailboat aria-hidden="true" /></span>
          </div>
          <div className="ac-fila">
            <span className="ac-dato vj-luces" data-por={v.por > 1 || undefined}><Flame aria-hidden="true" /><b translate="no" data-testid="viaje-luces">{v.luces}</b>{v.por > 1 && <i translate="no" key={v.por}>×{v.por}</i>}</span>
            <span className="vj-tablas" role="img" data-golpe={v.golpe || undefined} data-poco={v.tablas < 2 || undefined} aria-label={tf("Al barco le quedan {0} tablas de {1}", v.tablas, TABLAS)}>{Array.from({ length: TABLAS }, (_, i) => <i key={i} data-si={i < v.tablas || undefined} />)}</span>
            <span className="ac-ayudas">
              {v.toldo > 0 && aro("El toldo de Priscila", 1, <Umbrella aria-hidden="true" />)}
              {v.viento > 0 && aro("Viento a favor", v.viento / 16, <Wind aria-hidden="true" />, "ac-aire")}
              {v.iman > 0 && aro("Timoteo te acerca las luces", v.iman / 16, cara("timoteo"))}
              {v.purpura > 0 && aro("Con Lidia, cada luz vale dos", v.purpura / 16, cara("lidia"), "vj-purpura")}
            </span>
          </div>
        </div>
      }
      abajo={null}
    >
      <div ref={raiz} className="vj-nombres" aria-hidden="true">
        <div ref={meta} className="vj-meta" style={{ opacity: 0 }}><b>{a}</b><i /></div>
        <div ref={islas} key={v.i}>{con.map(([n]) => <span key={n} className="vj-isla" style={{ opacity: 0 }}>{n}</span>)}</div>
        <div ref={letreros}>{[0, 1, 2].map((i) => <span key={i} className="vj-letrero" style={{ opacity: 0 }}><img alt="" width={34} height={34} hidden /><b data-no-traducir /></span>)}</div>
      </div>
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.empieza && !pausa && !(aviso && !aviso.sub) && <p className="ac-pista vj-pista" role="status">Desliza el dedo hacia los lados: el barco va por donde tú digas. Junta las luces.</p>}
      {aviso && !puerto && <p className={`ac-cartel vj-cartel ${aviso.sub ? "ac-cartel-alto" : "vj-cartel-bajo"}`} key={aviso.n} role="status" onAnimationEnd={(ev) => ev.target === ev.currentTarget && setAviso(null)}>{t(aviso.t)}{aviso.sub && <small>{aviso.sub}</small>}</p>}
      {puerto && sitio && (
        <section className="vj-puerto" aria-live="polite" data-testid="viaje-puerto" data-fin={puerto.fin || undefined}>
          {puerto.naufragio ? (
            <div className="vj-dice" key="n"><h2>¡A tierra!</h2><p>El barco se parte en la arena, pero los 276 que iban en él se salvan.</p><cite>Hechos 27:44</cite></div>
          ) : puerto.fin ? (
            <>
              <ul>{pueblos.map(([id, n], k) => { const hay = b.e.prendidas[k] ?? 0; return <li key={id} data-si={hay === n || undefined}>{hay === n ? <Check aria-hidden="true" /> : <Flame aria-hidden="true" />}<span>{SITIOS[id].nombre}</span><b translate="no">{hay}/{n}</b></li>; })}</ul>
              <button type="button" className="jg-jugar" onClick={zarpa} data-testid="viaje-zarpar"><Sailboat aria-hidden="true" /> {ultimo ? "Terminar el viaje" : tf("Zarpar a {0}", t(SITIOS[b.e.tramos[v.i + 1].a].nombre))}</button>
            </>
          ) : (
            <div className="vj-dice" key={puerto.k}><h2>{sitio.nombre}</h2><span className="vj-casas" style={{ "--va": `${(puerto.n / casas) * 100}%` } as CSSProperties} data-lleno={puerto.lleno || undefined}><b translate="no">{puerto.n}</b> <small>{tf("de {0} casas", casas)}</small></span>{sitio.dicho && <p>{sitio.dicho}</p>}<cite>{sitio.ref}</cite></div>
          )}
        </section>
      )}
      <div className="vj-telon" data-si={telon || undefined} aria-hidden="true" />
    </Lienzo>
  );
}
