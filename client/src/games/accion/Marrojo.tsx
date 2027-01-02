/** «En seco»: el camino por el fondo del mar, cuánta gente va, la familia que falta por juntar y lo lejos que vienen los carros. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TreePalm } from "lucide-react";
import { BRASAS, DURA, MAR, MARROJO, type EstadoMar } from "@shared/arcade/marrojo";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { AIRE_MAR, Mar3D } from "./marrojo3d";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, rumor, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";

const FAMILIA = ["hombre", "mujer", "nino", "anciano"], QUIEN = ["un hombre", "una mujer", "un niño", "un anciano"];
const vista = (e: EstadoMar) => ({
  van: e.fila.length, va: Math.round(Math.min(1, e.z / e.largo) * 100), lejos: Math.max(0, Math.min(24, Math.round(((e.z - e.carros) / -MAR.sale) * 24))), brasas: e.columna ? Math.ceil((e.columna / DURA.columna) * 24) / 24 : e.brasas / BRASAS, arde: e.columna > 0,
  hay: e.familia.map((n) => (n > 0 ? "1" : "0")).join(""), pandero: Math.ceil((e.pandero / DURA.pandero) * 20), viento: Math.ceil((e.viento / DURA.viento) * 20), empieza: e.z < 26 && !e.fila.length,
});
/** Un relojito con su pintura al centro. */
function Aro({ arte, q, clase, nombre }: { arte: string; q: number; clase?: string; nombre: string }) {
  return <span className={`ac-ayuda ${clase ?? ""}`} style={{ "--q": `${Math.round(q * 100)}%` } as CSSProperties} role="img" aria-label={nombre}><img src={`/arte-juegos/v1/accion/${arte}.webp`} alt="" width={26} height={26} /></span>;
}

export default function Marrojo({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Mar3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number } | null>(null);
  /** El destello con que se pasa a mirar el mar desde la otra orilla. */
  const [destello, setDestello] = useState(false);
  const puntos = useRef<HTMLElement>(null), visto = useRef(0), fin = useRef(false), racha = useRef(0), cerca = useRef(false);
  const [capa, vuela] = useVuelan();
  /** Lo que falta para dar el resultado (al llegar, primero se cierra el mar; un toque no espera más). */
  const acaba = useRef<(() => void) | null>(null);
  const mano = useRef<Mar3D | null>(null), bucle = useRef<Bucle<EstadoMar>>(null!);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(MARROJO, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;

  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s;
    if (que === "junta") suena.junta(racha.current++, k === "oveja" || k === "cabra" || k === "burro" || k === "vaca");
    else if (que === "paso") racha.current = 0;
    else if (que === "familia") {
      suena.regalo();
      vuela(tf("¡Familia completa! +{0}", n), x, y - 10, "regalo");
      navigator.vibrate?.(30);
    } else if (que === "brasa") suena.luz(n % 8);
    else if (que === "columna") {
      suena.fuego();
      setAviso({ t: "¡Columna de fuego!", n: Date.now() });
      navigator.vibrate?.([40, 30, 90]);
    } else if (que === "tropieza") {
      racha.current = 0;
      suena.hondo();
      suena.cuidado();
      vuela(n === 1 ? t("Se rezagó uno") : n ? tf("Se rezagaron {0}", n) : t("¡Cuidado!"), x, y, "alerta");
      navigator.vibrate?.(90);
    } else if (que === "alcanzan") {
      suena.regalo();
      vuela(t("¡Ya los alcanzaron!"), innerWidth / 2, y, "regalo");
    } else if (que === "enreda") {
      suena.toque();
      vuela(t("Algas"), x, y, "alerta");
    } else if (que === "ola") {
      suena.chapoteo(1);
      vuela(t("¡La ola!"), x, y, "alerta");
    } else if (que === "charco") suena.chapoteo(0.5);
    else if (que === "rompe") {
      suena.piedra(4);
      vuela(`+${n}`, x, y, "mucho");
    } else if (que === "pandero") {
      suena.pandero();
      vuela(t("El pandero de María"), x, y, "regalo");
    } else if (que === "viento") {
      suena.viento();
      vuela(t("El viento del oriente"), x, y, "regalo");
    } else if (que === "llego") {
      suena.triunfo();
      setAviso({ t: "¡La otra orilla!", n: Date.now() });
    } else if (que === "alcanzado") suena.pena();
    else if (que === "destello") setDestello(true);
    else if (que === "vara") suena.viento();
    else if (que === "cae") {
      suena.derrumbe();
      setAviso({ t: "¡El mar se cierra!", n: Date.now() });
      navigator.vibrate?.([60, 40, 120, 40, 200]);
    } else if (que === "choca") {
      suena.chapoteo(1.6);
      suena.derrumbe();
      suena.hondo();
      addEventListener("pointerdown", () => acaba.current?.(), { once: true });
    } else if (que === "calma") {
      suena.triunfo();
      suena.gente();
    } else if (que === "listo") acaba.current?.();
  };
  const cuadro = () => {
    const e = b.e;
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    // avisa una vez cada que se acercan
    const lejos = e.z - e.carros;
    if (lejos < 13 && !cerca.current && e.fin === null) {
      cerca.current = true;
      suena.carros();
      vuela(t("¡Los carros se acercan!"), innerWidth / 2, innerHeight * 0.42, "alerta");
      navigator.vibrate?.([60, 60, 60]);
    } else if (lejos > 19) cerca.current = false;
    if (e.fin === null || fin.current) return;
    fin.current = true;
    const c = e.cuenta;
    const resultado = () => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? "¡Pasaron en seco!" : e.fin ? "¡Ya se veía la orilla!" : "Los carros los alcanzaron",
      filas: [{ t: "Pueblo que va contigo", v: num(e.fila.length) }, { t: "Familias completas", v: num(c.familias ?? 0) }, { t: "Animales", v: num(c.animales ?? 0) }, { t: "Tropiezos", v: num(c.tropiezos ?? 0) }],
    });
    let ya = false;
    acaba.current = () => void (!ya && ((ya = true), resultado()));
    // si se cierra el mar, él avisa cuándo acaba; lo demás es por si acaso
    setTimeout(() => acaba.current?.(), e.fin !== 1 ? 900 : matchMedia("(prefers-reduced-motion: reduce)").matches ? 2100 : 10_500);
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
  useEffect(() => {
    if (!lista || pausa) return;
    const calla = [musica("juegos-rapidos-2", 0.2), rumor(0.1)];
    return () => calla.forEach((f) => f());
  }, [lista, pausa]);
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

  const faltan = QUIEN.filter((_, i) => v.hay[i] === "0").map((x) => t(x));
  return (
    <Lienzo<Mar3D>
      juego="marrojo" aire={AIRE_MAR} lista={lista} espera="Llegando a la orilla del mar…"
      crea={(e) => new Mar3D(e, b, { suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba" data-final={destello || undefined}>
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="ac-dato ac-con"><img src="/arte-juegos/v1/accion/mr-moises.webp" alt={t("Pueblo que va contigo")} width={20} height={26} /><b translate="no" data-testid="mar-pueblo">{v.van}</b></span>
            <span className="ac-ruta" role="img" aria-label={tf("Vas por el {0} % del camino", v.va)} style={{ "--va": `${v.va}%` } as CSSProperties}><i /><TreePalm aria-hidden="true" /></span>
            <Aro arte="mr-rueda" q={v.lejos / 24} clase={v.lejos <= 9 ? "ac-peligro" : ""} nombre={v.lejos <= 9 ? t("Los carros vienen cerca") : t("Los carros vienen lejos")} />
          </div>
          <div className="ac-fila">
            <span className="ac-familia" role="img" aria-label={tf("Para completar la familia falta: {0}", faltan.join(", "))}>{FAMILIA.map((f, i) => <img key={f} src={`/arte-juegos/v1/accion/mr-${f}.webp`} alt="" width={16} height={38} data-si={v.hay[i] === "1" || undefined} />)}</span>
            <span className="ac-ayudas">
              {v.pandero > 0 && <Aro arte="mr-pandero" q={v.pandero / 20} nombre={t("El pandero de María")} />}
              {v.viento > 0 && <Aro arte="mr-viento" q={v.viento / 20} clase="ac-aire" nombre={t("El viento del oriente")} />}
              <Aro arte="re-llama" q={v.brasas} clase={v.arde ? "ac-arde" : "ac-brasas"} nombre={v.arde ? t("Columna de fuego encendida") : tf("Brasas: {0} de {1}", Math.round(v.brasas * BRASAS), BRASAS)} />
            </span>
          </div>
        </div>
      }
      abajo={null}
    >
      <div className="ac-polvareda" data-cerca={v.lejos <= 9 || undefined} aria-hidden="true" />
      {destello && <i className="ac-destello" aria-hidden="true" />}
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.empieza && !pausa && <p className="ac-pista ac-pista-mar" role="status">Desliza el dedo para guiar al pueblo. Junta a todos y esquiva las rocas.</p>}
      {aviso && <p className="ac-cartel ac-cartel-alto" key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{t(aviso.t)}</p>}
    </Lienzo>
  );
}
