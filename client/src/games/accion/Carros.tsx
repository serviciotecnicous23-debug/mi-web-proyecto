/** «Los carros de Salomón»: el puesto, la vuelta y el tiempo, el mapa chico, el aliento en el botón de «¡Arre!», lo que pide cada capítulo y la primera lección. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { CloudRain, Footprints, History, Mail, Package, Pointer } from "lucide-react";
import { CARROS, DURA, QUIENES, VERSION, dif, metaDe, orden, vueltaDe, type Circuito, type EstadoCarros } from "@shared/arcade/carros";
import type { Suceso } from "@shared/arcade/base";
import { CAMINOS } from "@shared/mesa/caminos";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { t, tf } from "@/idioma/contexto";
import { vibra } from "@/games/chispa";
import { useAvance } from "@/games/camino/avance-red";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { LIBREAS } from "./carros-tiro";
import { AIRE_CARROS, Carros3D } from "./carros3d";
import { JUEGOS_DE_ACCION } from "./juegos";
import { Cabeza, num, useTablero, useVuelan } from "./piezas";
import { marcha, musica, rumor, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";
import "./carros.css";

/** Minutos, segundos y centésimas: 1:07.35 */
const reloj = (ms: number, fino = 2) => {
  const s = Math.floor(ms / 10 ** (3 - fino)) / 10 ** fino;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(fino).padStart(fino + 3, "0")}`;
};
/** Una unidad de la pista son dos pasos y medio. Nunca dice «1 pasos». */
const pasos = (u: number) => {
  const n = Math.round(u * 2.5);
  return Math.abs(n) === 1 ? n * 2 : n;
};

// ---------------------------------------------------------------- tu mejor carrera
type Mejor = { v: number; ms: number; partida: PartidaJugada };
const CLAVE = (e: EstadoCarros, nivel: string) => `carros:mejor:${e.c.id}:${nivel}`;
/** La que quedó guardada en este aparato. Si las reglas cambiaron, ya no se puede repetir y se bota. */
function guardada(k: string): Mejor | null {
  try {
    const m = JSON.parse(localStorage.getItem(k) ?? "null") as Mejor | null;
    if (m?.v === VERSION) return m;
    localStorage.removeItem(k);
  } catch {
    /* sin almacenamiento */
  }
  return null;
}
const anota = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* sin almacenamiento */
  }
};
const recuerda = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

// ---------------------------------------------------------------- la primera lección
/** Cada paso se dice una sola vez, cuando hace falta, y se va al hacerlo: con el dedo o con el teclado. */
const LECCION = {
  corre: ["Pon el dedo en la pista y déjalo puesto", "Deja apretada la flecha de arriba, o el ratón"],
  salida: ["Pon el dedo justo cuando digan «¡Corran!»", "Aprieta justo cuando digan «¡Corran!»"],
  antes: ["El carro transparente eres tú, en tu mejor carrera", "El carro transparente eres tú, en tu mejor carrera"],
  suelta: ["¡Curva! Levanta el dedo", "¡Curva! Suelta"],
  vuelve: ["¡Eso! Ahora ponlo otra vez", "¡Eso! Ahora aprieta otra vez"],
  solos: ["¡Curva! Frenan solos, pero si sueltas tú, van más rápido", "¡Curva! Frenan solos, pero si sueltas tú, van más rápido"],
  desliza: ["Sin levantar el dedo, deslízalo a un lado", "Cambia de huella con las flechas de los lados"],
  arre: ["¡Aliento de sobra! Toca el botón", "¡Aliento de sobra! Toca la barra espaciadora"],
};
type Paso = keyof typeof LECCION;
const sabidas = () => new Set((recuerda("carros:sabe") ?? "").split(",").filter(Boolean) as Paso[]);

/** Lo que cada capítulo dice al terminar: si salió, si faltó poco y si no. */
const TITULOS: [string, string, string][] = [
  ["¡Llegaron los carros!", "Se cayeron muchos sacos", "Otra vez será"], ["¡Llegaste primero!", "El etíope llegó antes", "Otra vez será"], ["¡Ganaste!", "¡Buena carrera!", "Otra vez será"], ["¡Antes que la lluvia!", "La lluvia te alcanzó", "La lluvia te alcanzó"],
  ["¡Todas entregadas!", "Faltaron pocas cartas", "Faltaron cartas"], ["¡Corriste a su lado!", "Faltó poco a su lado", "El carro se te fue"], ["¡Ganaste la carrera!", "¡Buena carrera!", "Otra vez será"],
];
const vista = (e: EstadoCarros) => {
  const [yo, otro] = e.carros;
  return {
    puesto: e.puesto, vuelta: vueltaDe(e), poco: !!e.reto?.plazo && e.reto.plazo * 1000 - e.ms < 10000, llena: yo.aliento >= 1 && e.fase === "corre", arde: yo.arre > 0, abrigo: yo.abrigo, fase: e.fase, sacos: e.sacos, cartas: e.cartas, junto: Math.floor(e.junto / 60),
    alLado: !!otro && Math.abs(dif(e.c, yo.s, otro.s)) < 2.1 && Math.abs(Math.abs(yo.d - otro.d) - 1.15) < 0.55,
    lluvia: e.lluvia === null ? 0 : Math.max(0, pasos(yo.s - e.lluvia)), va: otro ? pasos(otro.s - yo.s) : 0,
  };
};

/** La pista vista de arriba, con un punto por cada carro. */
function Mapa({ c, quienes, puntos }: { c: Circuito; quienes: string[]; puntos: RefObject<(SVGCircleElement | null)[]> }) {
  const { d, caja, m } = useMemo(() => {
    const p = c.q.filter((_, i) => i % 4 === 0), xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs) - 4, z0 = Math.min(...zs) - 4, [x, z] = c.q[0], nx = -c.tz[0] * 3, nz = c.tx[0] * 3;
    return { d: `M${p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}Z`, caja: `${x0} ${z0} ${Math.max(...xs) + 4 - x0} ${Math.max(...zs) + 4 - z0}`, m: [x - nx, z - nz, x + nx, z + nz] };
  }, [c]);
  return (
    <svg className="ca-mapa" viewBox={caja} aria-hidden="true">
      <path d={d} className="ca-orilla" /><path d={d} className="ca-pista" />
      <line x1={m[0]} y1={m[1]} x2={m[2]} y2={m[3]} className="ca-meta" />
      {[...quienes.keys()].reverse().map((i) => <circle key={i} ref={(x) => void (puntos.current[i] = x)} r={i ? 2.4 : 3.1} fill={LIBREAS[quienes[i]].color} className={i ? "" : "ca-yo"} />)}
    </svg>
  );
}

export default function Carros({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Carros3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number; grande?: boolean } | null>(null);
  const [paso, setPaso] = useState<Paso | null>(null);
  const [zurdo, setZurdo] = useState(() => recuerda("carros:lado") === "1");
  const [conLaDeAntes, setConLaDeAntes] = useState(() => recuerda("carros:antes") !== "0");
  const hora = useRef<HTMLElement>(null), aro = useRef<HTMLButtonElement>(null), lleva = useRef<HTMLElement>(null), puntos = useRef<(SVGCircleElement | null)[]>([]), fin = useRef(false), leccion = useRef({ sabe: sabidas(), va: null as Paso | null, n: 0, malas: 0 }), anda = useRef<ReturnType<typeof marcha> | null>(null), dicho = useRef<number[]>([]);
  const [capa, vuela] = useVuelan();
  const mano = useRef<Carros3D | null>(null), bucle = useRef<Bucle<EstadoCarros>>(null!);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(CARROS, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current, { reto } = b.e, aPie = b.e.carros[0].pie, carrera = b.e.carros.length === 4 || reto?.otro?.que === "corre";
  const [v, setV] = useTablero(vista(b.e));
  const clave = CLAVE(b.e, inicio.nivel), [mejor] = useState(() => (reto ? null : guardada(clave)));
  const tiempos = useAvance("carros").total, deAqui = `t${b.e.c.id[0].toUpperCase()}${b.e.c.id.slice(1).replace("-r", "Reves")}`, [antes] = useState(() => tiempos[deAqui] ?? 0);
  const dedo = useMemo(() => matchMedia("(pointer: coarse)").matches, []);
  const capitulo = reto ? CAMINOS.carros.historia!.capitulos[Number(inicio.opciones.reto) - 1] : null;
  b.pausa = pausa || !lista;

  const grita = (x: string, grande = false) => setAviso({ t: x, n: Date.now(), grande });
  /** Empieza (o termina) un paso de la lección. */
  const ensena = (k: Paso | null, aprendio?: Paso) => {
    const l = leccion.current;
    if (aprendio) l.sabe.add(aprendio), anota("carros:sabe", [...l.sabe].join());
    if (l.va === k) return;
    (mano.current!.lento = 1), (l.va = k), (l.n = b.e.n), setPaso(k);
  };
  const aprende = () => {
    const l = leccion.current, e = b.e, yo = e.carros[0], m = mano.current!, { sabe, va } = l, lleva = e.n - l.n;
    if (e.fase === "llega" || e.fin !== null) return ensena(null);
    if (va === "corre") return void (m.corre && e.fase === "corre" && e.f > 50 && ensena(null, "corre"));
    if (va === "salida") return void ((m.corre || e.fase === "corre" && e.f > DURA.salida) && ensena(null));
    if (va === "antes") return void (e.fase === "corre" && e.f > 90 && ensena(null, "antes"));
    if (va === "suelta") {
      // el tiempo casi se detiene, para que dé lugar a levantar el dedo
      m.lento = 0.22;
      if (!m.corre) ensena("vuelve", "suelta");
      else if (lleva > 40) ensena(null);
      return;
    }
    if (va === "vuelve") return void ((m.corre || lleva > 200) && ensena(null));
    if (va === "solos") return void ((lleva > 190 || e.solto > l.n) && ensena(null, "solos"));
    if (va === "desliza") {
      const estorba = e.cosas.some((q) => !q.ya && /bache|charco/.test(q.t) && q.huella === yo.huella && dif(e.c, yo.s, q.s) > 0 && dif(e.c, yo.s, q.s) < 5);
      m.lento = estorba && lleva < 60 ? 0.35 : 1;
      if (Math.abs(yo.huella - 1) > 0.5 || lleva > 420) ensena(null, yo.huella !== 1 ? "desliza" : undefined);
      return;
    }
    if (va === "arre") return void ((yo.arre || lleva > 420) && ensena(null, yo.arre ? "arre" : undefined));
    if (!sabe.has("corre")) return ensena("corre");
    if (e.fase === "cuenta") return mejor && conLaDeAntes && !sabe.has("antes") ? ensena("antes") : void (sabe.has("salida") || m.corre || ensena("salida"));
    if (e.n - l.n < 50) return;
    const roja = e.aviso === 2, lejos = !e.raya || !e.raya.subarray(0, 22).includes(2);
    if (roja && m.corre && !e.nivel.solos && !sabe.has("suelta")) ensena("suelta");
    else if (e.aviso && e.nivel.solos && !aPie && !sabe.has("solos")) ensena("solos");
    else if (!sabe.has("desliza") && (lejos && yo.s > 12 && !e.reto?.junto || e.cosas.some((q) => !q.ya && /bache|charco/.test(q.t) && q.huella === yo.huella && dif(e.c, yo.s, q.s) > 2 && dif(e.c, yo.s, q.s) < 6))) ensena("desliza");
    else if (!sabe.has("arre") && yo.aliento >= 1 && lejos) ensena("arre");
  };

  pasa.current = (s, x, y) => {
    const k = Number(s.k ?? 0), yo = k === 0, n = s.n ?? 0, e = b.e;
    if (s.t === "cuenta") grita(String(n), true), suena.cuenta(n);
    else if (s.t === "sale") grita("¡Corran!"), suena.cuenta(0), suena.gente(1);
    else if (s.t === "salida") ensena(leccion.current.va === "salida" ? null : leccion.current.va, "salida"), vuela(t("¡Gran salida!"), x, y, "grande"), suena.arre(aPie), vibra([30, 20, 60]);
    else if (s.t === "limpia") {
      const justo = n > 1;
      vuela(e.cadena > 1 ? tf(justo ? "¡Justo a tiempo! ×{0}" : "¡Curva limpia! ×{0}", e.cadena) : t(justo ? "¡Justo a tiempo!" : "¡Curva limpia!"), x, y, justo ? "mucho" : "regalo");
      suena.junta(Math.min(10, e.cadena));
    } else if (s.t === "patina") {
      if (yo) {
        vuela(t("¡Patinazo!"), x, y, "alerta"), vibra([70, 40, 110]);
        // a quien se le va el carro una y otra vez se le vuelve a enseñar a soltar
        if (++leccion.current.malas % 3 === 0) leccion.current.sabe.delete("suelta");
      }
      suena.patinazo(yo ? 1 : 0.3);
    } else if (s.t === "roza") yo && (suena.hondo(), vibra(40));
    else if (s.t === "arre") yo ? (vuela(t(aPie ? "¡Ánimo!" : "¡Arre!"), x, y, "grande"), suena.arre(aPie), vibra([30, 20, 60])) : 0;
    else if (s.t === "pasa" || s.t === "lopasan") {
      // en el montón se pasan y se vuelven a pasar: de cada uno se avisa una vez por rato
      if (!carrera || e.n - (dicho.current[k] ?? -999) < 170) return;
      dicho.current[k] = e.n;
      // se dice arriba, junto al puesto, para no tapar la pista
      const quien = t(QUIENES[e.carros[k].quien]);
      if (s.t === "pasa") vuela(reto?.otro ? t("¡Pasaste al etíope!") : tf("¡Pasaste a {0}!", quien), 0, 0, "mucho"), suena.regalo(), suena.gente(0.7);
      else vuela(tf("{0} te pasó", quien), 0, 0, "alerta"), suena.cuidado();
    }
    else if (s.t === "cebada" || s.t === "agua") yo && (vuela(t(s.t === "agua" ? "¡Agua fresca!" : "¡Cebada!"), x, y, "regalo"), suena.junta(4), suena.junta(6));
    else if (s.t === "charco") yo && (vuela(t("¡El suelo resbala!"), x, y, "alerta"), suena.chapoteo(1), vibra(50));
    else if (s.t === "bache") suena.hondo(), vibra(60);
    else if (s.t === "saco") vuela(tf("Se cayó un saco: quedan {0}", n), x, y, "alerta");
    else if (s.t === "carta") vuela(tf("¡Carta {0} de {1}!", n, reto!.cartas!), x, y, "mucho"), suena.junta(n % 11), suena.gente(0.4);
    else if (s.t === "junto") n % 10 === 0 && (vuela(tf("{0} segundos a su lado", n), x, y, "regalo"), suena.regalo());
    else if (s.t === "vuelta") grita(tf("Vuelta {0}", n)), suena.gente(0.8), suena.sale();
    else if (s.t === "ultima") grita("¡Última vuelta!"), suena.gente(1), suena.bocina(1);
    else if (s.t === "alcanza") grita("La lluvia te alcanzó"), suena.viento(), suena.pena();
    else if (s.t === "tarde") grita("Se acabó el tiempo"), suena.pena();
    else if (s.t === "llego" && e.cuenta.gano) {
      grita(e.cuenta.gano < 1 ? "¡Llegaste!" : carrera ? "¡Primer lugar!" : reto ? TITULOS[Number(inicio.opciones.reto) - 1][0] : "¡Llegaste!");
      suena.gente(1.2);
      if (e.cuenta.gano === 1) suena.triunfo(), vibra([30, 40, 30, 40, 120]);
    }
  };
  /** Los cuatro, como van llegando: a los que faltan se les calcula lo que les queda. */
  const tabla = (e: EstadoCarros) => {
    const ms = e.carros.map((c) => c.llego ?? ((e.n - DURA.cuenta) / 60 + (metaDe(e) - c.s) / (e.nivel.v * c.fuerza * 0.85)) * 1000), l = orden(e);
    return l.map((i) => ({ nombre: i ? QUIENES[e.carros[i].quien] : "Tú", color: LIBREAS[e.carros[i].quien].color, v: i === l[0] ? reloj(ms[i]) : `+${((ms[i] - ms[l[0]]) / 1000).toFixed(2)}`, yo: !i }));
  };
  const cuadro = () => {
    const e = b.e, m = mano.current!, yo = e.carros[0];
    if (e.n) aprende();
    setV(vista(e));
    aro.current?.style.setProperty("--q", `${Math.floor(yo.aliento * 100)}%`);
    const d = mejor && m.ventaja();
    if (lleva.current && d !== null) (lleva.current.textContent = `${d >= 0 ? "▲" : "▼"} ${Math.abs(d).toFixed(1)}`), lleva.current.toggleAttribute("data-va", d >= 0);
    if (hora.current) hora.current.textContent = reloj(reto?.plazo ? Math.max(0, reto.plazo * 1000 - e.ms) : e.ms, 1);
    e.carros.forEach((c, i) => {
      const o = puntos.current[i];
      o?.setAttribute("cx", c.x.toFixed(2));
      o?.setAttribute("cy", c.z.toFixed(2));
    });
    anda.current?.va(m.fase, yo.v, aPie, e.lluvia !== null, yo.pasa);
    // el botón se pone del lado del otro pulgar, y ya no se mueve en toda la carrera
    if (m.lado && e.f < 240 && e.n < 500 && m.lado < 0 === zurdo) setZurdo(!zurdo), anota("carros:lado", zurdo ? "0" : "1");
    if (e.fin === null || fin.current) return;
    fin.current = true;
    const c = e.cuenta, r = Number(inicio.opciones.reto), llego = yo.llego !== null, nuevo = !reto && llego && (!antes || e.ms < antes), tiempo = { t: "Tu tiempo", v: reloj(e.ms) }, limpias = { t: "Curvas limpias seguidas", v: num(c.cadena ?? 0) }, patinazos = { t: "Patinazos", v: num(c.patinazos ?? 0) };
    if (!reto && llego && (!mejor || e.ms < mejor.ms)) anota(clave, JSON.stringify({ v: VERSION, ms: e.ms, partida: b.partida() } satisfies Mejor));
    const filas = reto?.sacos ? [{ t: "Sacos que llegaron", v: `${e.sacos}/${reto.sacos}` }, tiempo] : reto?.cartas ? [{ t: "Cartas entregadas", v: `${e.cartas}/${reto.cartas}` }, tiempo] : reto?.junto ? [{ t: "Segundos a su lado", v: num(c.junto ?? 0) }, patinazos]
      : reto ? [tiempo, c.gano === 1 ? limpias : patinazos] : [tiempo, { t: nuevo ? "Tu mejor tiempo aquí, ¡nuevo!" : "Tu mejor tiempo aquí", v: reloj(Math.min(antes || 1e9, llego ? e.ms : 1e9)) }, limpias, patinazos];
    setTimeout(() => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos, titulo: (TITULOS[r - 1] ?? TITULOS[2])[e.fin === 1 ? 0 : e.fin ? 1 : 2],
      filas, tabla: carrera ? tabla(e) : undefined,
    }), 350);
  };
  const cuadroYa = useRef(cuadro);
  cuadroYa.current = cuadro;

  useEffect(() => {
    if (!mesa) return;
    let viva = true;
    void mesa.listas().then(() => viva && setLista(true));
    return () => {
      viva = false;
    };
  }, [mesa]);
  // los carteles se van por reloj: con «reducir movimiento» no hay animación que avise
  useEffect(() => {
    if (!aviso) return;
    const x = setTimeout(() => setAviso(null), aviso.grande ? 980 : 1900);
    return () => clearTimeout(x);
  }, [aviso]);
  useEffect(() => {
    if (!lista || pausa) return;
    const gente = b.e.aire === "estadio" ? 0.13 : b.e.lluvia !== null ? 0.16 : 0.05, calla = [musica(JUEGOS_DE_ACCION.carros.musica, 0.15), rumor(gente)];
    anda.current = marcha();
    return () => {
      calla.forEach((f) => f());
      anda.current?.para();
      anda.current = null;
    };
  }, [lista, pausa, b]);
  useEffect(() => {
    if (pausa) mesa?.olvida();
  }, [pausa, mesa]);
  useEffect(() => {
    if (mesa) mesa.verAntes = conLaDeAntes;
  }, [conLaDeAntes, mesa]);
  useEffect(() => {
    if (!mesa) return;
    const CORRE = /^(arrowup|w)$/i;
    const baja = (ev: KeyboardEvent) => {
      // en un botón, la barra es del botón
      if (CORRE.test(ev.key)) mesa.corra(true);
      else if (/^(arrowleft|a)$/i.test(ev.key)) ev.repeat || mesa.mueve(-1);
      else if (/^(arrowright|d)$/i.test(ev.key)) ev.repeat || mesa.mueve(1);
      else if (ev.key === " " && !(ev.target as HTMLElement).closest?.("button")) ev.repeat || mesa.arre();
      else return;
      ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => void (CORRE.test(ev.key) && mesa.corra(false)), nada = () => mesa.olvida();
    // el dedo se queda puesto mucho rato: que el teléfono no abra su menú
    const menu = (ev: Event) => ev.preventDefault();
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    addEventListener("contextmenu", menu);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada), removeEventListener("contextmenu", menu));
  }, [mesa]);

  const alSalir = /^(corre|salida|antes)$/.test(paso ?? ""), lugar = JUEGOS_DE_ACCION.carros.elige!.lista.find((x) => x.id === b.e.c.id)!.nombre;
  return (
    <Lienzo<Carros3D>
      juego="carros" aire={AIRE_CARROS[b.e.lluvia === null ? "sol" : "lluvia"]} lista={lista} espera={aPie ? "Ya casi salimos…" : "Enganchando los caballos…"}
      crea={(e) => new Carros3D(e, b, { suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current() }, mejor?.partida ?? null)}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba ca-arriba">
          <Cabeza salir={salir} pausar={pausar}>
            <div className="ca-pildora" data-poco={v.poco || undefined}>{b.e.vueltas > 0 && <span>{tf("Vuelta {0}/{1}", v.vuelta, b.e.vueltas)}</span>}<b ref={hora} translate="no">0:00.0</b></div>
          </Cabeza>
          <div className="ac-fila ca-fila">
            <div className="ca-izq">
              {carrera && <p className="ca-puesto" aria-label={tf("Vas en el puesto {0} de {1}", v.puesto, b.e.carros.length)} data-testid="carros-puesto"><b translate="no" key={v.puesto}>{tf("{0}.º", v.puesto)}</b><small>{tf("de {0}", b.e.carros.length)}</small></p>}
              {reto?.sacos && <p className="ca-tarea" data-poco={v.sacos < 7 || undefined}><Package aria-hidden="true" /><b translate="no">{v.sacos}</b> sacos</p>}
              {reto?.cartas && <p className="ca-tarea"><Mail aria-hidden="true" /><b translate="no">{v.cartas}/{reto.cartas}</b> cartas</p>}
              {reto?.otro?.que === "corre" && <p className="ca-tarea"><Footprints aria-hidden="true" />{v.va > 0 ? tf("Va a {0} pasos", v.va) : tf("Le llevas {0} pasos", -v.va)}</p>}
              {reto?.lluvia && <p className="ca-tarea" data-poco={v.lluvia < 26 || undefined}><CloudRain aria-hidden="true" />{tf("La lluvia, a {0} pasos", v.lluvia)}</p>}
              {reto?.junto && <p className="ca-tarea ca-junto" data-si={v.alLado || undefined} style={{ "--va": `${Math.min(100, (v.junto / reto.junto) * 100)}%` } as CSSProperties}><Footprints aria-hidden="true" /><b translate="no">{v.junto}/{reto.junto}</b> a su lado</p>}
            </div>
            <div className="ca-der">
              <Mapa c={b.e.c} quienes={b.e.carros.map((c) => c.quien)} puntos={puntos} />
              {mejor && <button type="button" className="ca-antes" aria-pressed={conLaDeAntes} aria-label="Ver tu mejor carrera al lado" onClick={() => (anota("carros:antes", conLaDeAntes ? "0" : "1"), setConLaDeAntes(!conLaDeAntes))} data-testid="carros-antes"><History aria-hidden="true" />{conLaDeAntes ? <b translate="no" ref={lleva}>{reloj(mejor.ms, 1)}</b> : <span>Tu mejor</span>}</button>}
            </div>
          </div>
        </div>
      }
      abajo={null}
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      <button ref={aro} type="button" className="ca-arre" aria-disabled={!v.llena} aria-label={t(aPie ? "¡Ánimo!" : "¡Arre!")} data-zurdo={zurdo || undefined} data-lista={v.llena || undefined} data-arde={v.arde || undefined} data-abrigo={v.abrigo || undefined} data-fuera={v.fase === "llega" || undefined}
        // el botón también es pista: quien juega con un solo dedo grita y sigue corriendo sin moverlo de ahí
        onPointerDown={(ev) => (ev.preventDefault(), ev.currentTarget.setPointerCapture(ev.pointerId), mesa?.arre(), mesa?.baja(ev.nativeEvent))} onPointerMove={(ev) => mesa?.arrastra(ev.nativeEvent)} onPointerUp={(ev) => mesa?.sube(ev.nativeEvent)} onPointerCancel={(ev) => mesa?.sube(ev.nativeEvent)}
        onClick={(ev) => ev.detail === 0 && mesa?.arre()} data-testid="carros-arre">
        <img src={`/arte-juegos/v1/accion/carros-${aPie ? "animo" : "arre"}.webp`} alt="" width={64} height={64} /><span aria-hidden="true">{t(aPie ? "¡Ánimo!" : "¡Arre!")}</span>
      </button>
      {lista && v.fase === "cuenta" && <div className="ca-salida"><h2 className="font-serif italic">{t(capitulo?.titulo ?? lugar)}</h2><p>{t(capitulo ? capitulo.gana ?? CAMINOS.carros.gana! : "Cinco vueltas: llega en primer lugar")}</p></div>}
      {lista && paso && !pausa && (
        <div className="ca-leccion" data-paso={paso} data-sale={alSalir || undefined} data-zurdo={zurdo || undefined} role="status" key={paso}>
          <p>{t(LECCION[paso][dedo ? 0 : 1])}</p>
          {dedo && !/^(arre|antes)$/.test(paso) && <Pointer aria-hidden="true" />}
        </div>
      )}
      {aviso && (!paso || alSalir) && <p className={`ac-cartel ca-cartel${aviso.grande ? " ca-tres" : ""}`} key={aviso.n} role="status">{t(aviso.t)}</p>}
      <p className="sr-only" role="status">{carrera && v.fase === "corre" ? tf("Puesto {0}", v.puesto) : ""}</p>
    </Lienzo>
  );
}
