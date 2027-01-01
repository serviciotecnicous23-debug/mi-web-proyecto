/**
 * «Las doce tribus»: la misma pantalla en un aparato, en línea y en la ciudad. Arriba el campamento, con el nombre y los puntos de
 * cada tribu junto a su bandera; abajo, la pregunta, sus respuestas y lo que puede hacer quien tiene el turno.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { BookOpen, Flame, HandHelping, Zap } from "lucide-react";
import type { TribusVista } from "@shared/juegos-grupo";
import { AYUDAS, tribuDe } from "@shared/tribus";
import { t, tf } from "@/idioma/contexto";
import { brasas, calorDe, centro, vibra } from "@/games/chispa";
import { Sube } from "@/games/Sube";
import { suena } from "@/games/mente/sonido";
import { Cara, sinRobot } from "@/games/templo/mesa/vida";
import Campamento, { type Lugar } from "./Campamento";
import { Emblema } from "./Emblema";
import { TAPA, TAPA_FIN, Cuenta, Mecha, Opciones, Pasar, Sabe, Seguir, Voz, estilo, teclaDe, useCabe, useDeAntes, useLuz, useRachas, useSuma, useTeclas, type Pantalla } from "./piezas";
import { suenaPregunta } from "./sonido";

/** Cada letrero junto a su bandera, sin salirse de la escena ni meterse debajo de los botones; si dos quedan encima, se apartan. */
function useLetreros(fichas: RefObject<(HTMLElement | null)[]>, lugares: Lugar[]) {
  useLayoutEffect(() => {
    const caja = fichas.current.find((e) => e)?.parentElement;
    if (!caja || !lugares.length) return;
    const W = caja.clientWidth, H = caja.clientHeight, cabeza = caja.closest(".jq")?.querySelector(".jq-cabeza"), techo = cabeza ? cabeza.getBoundingClientRect().bottom - caja.getBoundingClientRect().top + 2 : 6;
    const dentro = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));
    const l = lugares.flatMap((d) => {
      const e = fichas.current[d.n];
      if (!e) return [];
      const w = e.offsetWidth, h = e.offsetHeight;
      return [{ e, w, h, x: dentro(d.x - w / 2, 6, W - w - 6), y: dentro(d.y - h / 2, techo, H - h - 26) }];
    });
    for (let vez = 0; vez < 8; vez++)
      for (const a of l) for (const b of l) {
        if (a === b || a.y > b.y || (a.y === b.y && a.x >= b.x)) continue;
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 4, oy = a.y + a.h - b.y + 4;
        if (ox <= 0 || oy <= 0) continue;
        // de arriba abajo, que es lo que menos las aleja; si no hay alto, a los lados
        if (vez < 4) (a.y = dentro(a.y - oy / 2, techo, H - a.h - 26)), (b.y = dentro(b.y + oy / 2, techo, H - b.h - 26));
        else { const s = a.x < b.x ? 1 : -1; (a.x = dentro(a.x - (s * ox) / 2, 6, W - a.w - 6)), (b.x = dentro(b.x + (s * ox) / 2, 6, W - b.w - 6)); }
      }
    for (const a of l) (a.e.style.setProperty("--x", `${Math.round(a.x)}px`), a.e.style.setProperty("--y", `${Math.round(a.y)}px`));
  });
}

export default function Tribus({ p, queda, hace, gente, dibujo, fin }: Pantalla<TribusVista>) {
  const l = p.local, r = p.revelado, revela = p.fase === "revelar", robo = p.fase === "robo", q = useDeAntes(p.pregunta, p.turno), luz = useLuz(revela && !!q, p.turno) && !!q;
  const deTurno = p.tribus[p.enTurno], toco = l?.toco ?? null, juega = p.fase === "pregunta" || robo, mia = p.miTribu, color = (n: number) => p.tribus[n].color;
  const raiz = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), abajo = useRef<HTMLDivElement>(null), fichas = useRef<(HTMLElement | null)[]>([]), botones = useRef<(HTMLElement | null)[]>([]);
  const buena = () => raiz.current?.querySelector("[data-va=bien]") ?? hoja.current;
  const puntos = useSuma(p.tribus.map((x) => ({ n: x.n, puntos: x.puntos })), buena, (n) => fichas.current[n], color);
  const racha = useRachas(p.turno, revela, r?.gano?.como === "turno" ? [r.gano.tribu] : [], r?.gano?.como === "turno" ? [] : [p.enTurno]);
  const [lugares, setLugares] = useState<Lugar[]>([]), [aviso, setAviso] = useState(false);
  // mientras contesta otra tribu, escojo la mía: si falla, sale sola a robarla
  const [guardo, guarda] = useState({ texto: "", o: "" }), espero = p.fase === "pregunta" && mia !== null && mia !== p.enTurno && !fin, lista = q && guardo.texto === q.texto ? guardo.o : null;
  const roba = robo && mia !== null && p.puedoResponder && !p.respondioMiTribu && !!lista && lista !== q?.quitada, tambien = revela && !!lista && lista === r!.correcta && r!.gano?.tribu !== mia;
  useEffect(() => hace.lista?.(espero && !!lista), [espero, lista]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!roba) return;
    const id = setTimeout(() => responde(lista!), 900);
    return () => clearTimeout(id);
  }, [roba]); // eslint-disable-line react-hooks/exhaustive-deps
  useLetreros(fichas, lugares);
  useCabe(abajo, `${p.turno} ${p.fase} ${luz} ${toco} ${q?.texto ?? ""}`);

  // lo que se oye y se siente al cambiar de momento
  const momento = `${p.turno} ${p.fase}`, antes = useRef("");
  useEffect(() => {
    if (antes.current === momento) return;
    const primera = !antes.current;
    antes.current = momento;
    if (revela) {
      const gane = !!r?.gano && (mia === null || mia === r.gano.tribu);
      if (gane) {
        suena.bien(racha(r!.gano!.tribu));
        const f = buena();
        if (f) brasas(...centro(f), { n: 16, ancho: 200, colores: [color(r!.gano!.tribu), ...calorDe(racha(r!.gano!.tribu))] });
      } else if (tambien) suena.bien(0);
      else if (!primera) suena.no();
    } else if (robo) (suena.no(), setTimeout(suenaPregunta.robo, 220));
    else if (p.fase === "pregunta") (suenaPregunta.turno(), (mia === null || mia === p.enTurno) && vibra(20));
  });
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(false), 2200);
    return () => clearTimeout(id);
  }, [aviso]);

  const personas = l ? p.tribus.filter((x) => l.pueden.includes(x.n) || (robo && x.n !== p.enTurno && l.varios)) : [];
  const puede = l ? l.contesta !== null : p.puedoResponder && !p.respondioMiTribu;
  const responde = (o: string) => (suenaPregunta.puesta(), espero ? guarda({ texto: q!.texto, o }) : hace.responde(o));
  useTeclas((k) => {
    const n = Number(k);
    if (n >= 1 && n <= 4 && (puede || espero) && q) return q.opciones.includes(q.todas[n - 1]) && (responde(q.todas[n - 1]), true);
    if (k === "Enter" && revela && l) return hace.jugada?.("seguir"), true;
    if (k === "0" && l?.puedePasar) return hace.jugada?.("pasar"), true;
    if (k === "+" && p.puedoAyuda) return hace.ayuda(), true;
    const quien = l?.pueden.find((x) => teclaDe(x, p.tribus.length) === k);
    if (quien !== undefined) return toca(quien), true;
  });
  const toca = (n: number) => (suenaPregunta.sabe(n), hace.jugada?.("toca", n));
  const nombre = (n: number) => t(p.tribus[n].nombre);

  const mio = mia !== null && (robo ? p.puedoResponder : mia === p.enTurno), quien = r ? r.gano?.tribu ?? p.enTurno : toco ?? (mio && !l?.varios ? mia! : p.enTurno);
  const titulo = fin ? "" : revela
    ? r!.gano ? tf(r!.gano.como === "robo" ? "{0} la robó" : "{0} acertó", nombre(r!.gano.tribu)) : t("Nadie acertó esta vez")
    : robo ? (toco !== null ? tf("Responde {0}", nombre(toco)) : mio && !l?.varios ? t("¡Róbala!") : tf(q?.quitada ? "{0} falló" : "{0} no respondió", nombre(p.enTurno)))
    : p.fase === "preparar" ? "" : mio ? (p.tribus[mia!].miembros.length > 1 && !l ? t("¡Le toca a tu tribu!") : t("¡Tu turno!")) : tf("Turno de {0}", nombre(p.enTurno));
  const como = (o: string) => (revela ? (o === r!.correcta ? "bien" : o === r!.falloTurno ? "mal" : "no") : o === q?.quitada ? "mal" : q && !q.opciones.includes(o) ? "no" : o === p.respondioMiTribu || (o === lista && !puede) || (o === lista && roba) ? "mia" : undefined);
  const ayuda = AYUDAS[deTurno.ayuda], muestraAyuda = p.fase === "pregunta" && !ayuda.sola && !deTurno.gastada && !p.ayuda && (l ? l.contesta === p.enTurno : mia === p.enTurno);

  const pasar = l && juega && (l.puedePasar || toco !== null) && <Pasar oculto={toco !== null} pasa={() => hace.jugada?.("pasar")} texto={robo && l.varios ? t("Nadie la roba") : t("Pasar")} />;

  return (
    <div ref={raiz} className="jq-juego" data-juego="tribus" data-varios={l?.varios || undefined} data-fase={fin ? "fin" : p.fase} data-testid="juegos-tribus-juego">
      <div className="jq-escena" data-dibujo={dibujo || undefined} style={estilo({ "--c": color(quien) })}>
        {!dibujo && <Campamento tapa={fin ? TAPA_FIN : TAPA} tribus={p.tribus.map((x) => ({ n: x.n, id: x.id, nombre: x.nombre, color: x.color, puntos: puntos(x.n) }))} turno={p.fase === "preparar" ? null : p.enTurno} fase={fin ? "fin" : p.fase} gano={r?.gano ? { tribu: r.gano.tribu, como: r.gano.como } : null} ganadoras={fin ?? []} lugares={setLugares} />}
        {robo && toco === null && <p className="jq-grito" key={`g${p.turno}`} aria-hidden="true"><Zap /> ¡A robar!</p>}
        {/* al llegar los lugares se dibujan de nuevo: así no cruzan la escena volando desde su fila */}
        <ol key={`b${lugares.length}`} className="jq-banderas" data-n={p.tribus.length} data-sueltas={lugares.length === p.tribus.length || undefined} data-testid="juegos-tabla">
          {p.tribus.map((x) => {
            const suyos = gente?.filter((m) => m.equipo === x.n) ?? [], van = racha(x.n), otros = x.miembros.filter((m) => m !== x.nombre && (!l || !m.includes("🤖"))).map(sinRobot);
            return (
              <li key={x.n} ref={(e) => void (fichas.current[x.n] = e)} data-turno={(juega && (robo ? toco === x.n || (toco === null && x.n !== p.enTurno) : x.n === p.enTurno)) || undefined} data-mia={mia === x.n || undefined} data-gana={fin?.includes(x.n) || undefined} style={estilo({ "--c": x.color })}>
                <Emblema id={x.id} tam={34} />
                <span><b>{x.nombre}</b>{!suyos.length && otros.length > 0 && <small translate={otros[0] === "Tú" ? undefined : "no"}>{otros[0] === "Tú" ? t("Tú") : otros.join(", ")}</small>}{suyos.length > 0 && <span className="jq-suyos">{suyos.slice(0, 4).map((m) => <i key={m.pj} data-charla-pj={m.pj}><Cara nombre={m.nombre} n={m.pj} tam={20} /></i>)}</span>}</span>
                <em translate="no" aria-label={tf("{0} puntos", x.puntos)}><Sube n={puntos(x.n)} /></em>
                {van > 1 && <u style={estilo({ "--calor": calorDe(van)[0] })} translate="no" aria-label={tf("{0} seguidas", van)}><Flame aria-hidden="true" />{van}</u>}
              </li>
            );
          })}
        </ol>
      </div>

      {!fin && (
        <div ref={abajo} className="jq-baja">
          {p.fase === "preparar" ? <Empieza p={p} queda={queda} sigue={l ? () => hace.jugada?.("seguir") : null} /> : (
            <>
              <div ref={hoja} className="jq-hoja" key={`h${p.turno}`} data-lee={(revela && !luz) || undefined} style={estilo({ "--c": color(quien) })}>
                <div className="jq-quien" key={titulo}>
                  <Emblema id={p.tribus[quien].id} tam={30} />
                  <b>{titulo}</b>
                  {r?.gano ? <span className="jq-vale" data-mas>+{r.gano.puntos}</span> : q && juega && <span className="jq-vale" data-mas={p.ayuda === "doble" || undefined} key={q.vale}>{tf("Vale {0}", q.vale)}</span>}
                </div>
                {juega && (!l || l.conReloj) && <Mecha key={`${momento} ${toco} ${p.ayuda === "cambiar"}`} queda={queda} total={p.segundos} />}
                <p className="jq-pregunta" key={q?.texto ?? r?.texto} data-testid="juegos-tribus-pregunta">{q?.texto ?? r?.texto}</p>
              </div>
              {revela && !luz ? (
                <div className="jq-lee" key={`l${p.turno}`} data-testid="juegos-tribus-revelado">
                  <p className="jq-buena"><small>La respuesta</small><b>{r!.correcta}</b></p>
                  <p className="jq-explica">{r!.explica}</p>
                  <cite><BookOpen aria-hidden="true" /> {r!.ref}</cite>
                </div>
              ) : q && <Opciones key={`${p.turno} ${q.texto}`} todas={q.todas} como={como} puede={(puede || espero) && !luz} elige={responde} alNo={robo && l?.varios && toco === null ? () => setAviso(true) : undefined} />}
              <div className="jq-pie">
                {revela ? luz ? tambien && <p className="jq-espera">{t("Tú también la sabías")}</p> : l && <Seguir l={l} ultima={p.turno === p.turnos} sigue={() => hace.jugada?.("seguir")} />
                  : robo && l?.varios ? <>{aviso && toco === null && <p className="jq-espera" role="status">{t("Primero toca «¡La robamos!»")}</p>}<Sabe quienes={personas.map((x) => ({ n: x.n, nombre: x.miembros[0] && x.miembros[0] !== x.nombre ? x.miembros[0] : t(x.nombre), puntos: x.puntos, color: x.color, cara: <Emblema id={x.id} tam={38} /> }))} l={l} dice="¡La robamos!" de={p.tribus.length} toca={toca} ficha={(n, e) => void (botones.current[n] = e)} /></>
                  : muestraAyuda ? (
                    <div className="jq-dos"><button type="button" className="jq-ayuda" disabled={!p.puedoAyuda} onClick={() => (suena.ayuda(), hace.ayuda())} data-testid="preguntas-ayuda"><HandHelping aria-hidden="true" /><span><b>{ayuda.nombre}</b><small>{p.puedoAyuda ? ayuda.texto : "Solo cuando tu tribu va la última."}</small></span></button>{pasar}</div>
                  ) : (
                    <p className="jq-espera">{p.respondioMiTribu ? t("Tu tribu ya respondió") : puede ? (p.ayuda === "quitar" ? t("Quedan dos") : p.ayuda === "cambiar" ? t("Otra pregunta, más fácil") : p.ayuda === "doble" ? t("Esta vale el doble") : mio && !l && p.tribus[mia!].miembros.length > 1 ? t("Vale la primera respuesta de tu tribu") : "") : juega ? (robo ? t("Las otras tribus pueden robarla") : espero ? (lista ? <Piensa que={tf("Lista: si {0} falla, la robas", nombre(p.enTurno))} /> : tf("¿Y tú? Escoge la tuya: si {0} falla, la robas", nombre(p.enTurno))) : <Piensa que={tf("{0} está pensando", nombre(p.enTurno))} />) : ""}</p>
                  )}
                {!muestraAyuda && pasar}
              </div>
            </>
          )}
        </div>
      )}
      <Voz dice={fin ? "" : revela ? `${titulo}. ${t(r!.correcta)}. ${t(r!.explica)}` : juega && q ? `${titulo}. ${toco === null && !robo ? t(q.texto) : ""}` : ""} />
    </div>
  );
}

export const Piensa = ({ que }: { que: string }) => <span className="jq-piensa">{que}<i aria-hidden="true"><u /><u /><u /></i></span>;

/** Quién empieza, con su palabra de Génesis 49. */
function Empieza({ p, queda, sigue }: { p: TribusVista; queda: () => number; sigue: (() => void) | null }) {
  const x = p.tribus[p.miTribu ?? p.enTurno], d = tribuDe(x.id);
  return (
    <div className="jq-empieza" style={estilo({ "--c": x.color })}>
      <Emblema id={x.id} tam={92} />
      <h2>{p.miTribu === null ? tf("Empieza {0}", t(x.nombre)) : p.miTribu === p.enTurno ? tf("{0}, empiezas tú", t(x.nombre)) : tf("Vas con {0}", t(x.nombre))}</h2>
      {d && <blockquote data-no-traducir>{t(d.palabra)}<cite>{t(d.ref)}</cite></blockquote>}
      <Cuenta queda={queda} />
      {sigue && <button type="button" className="jg-jugar jq-sigue" onClick={sigue} data-testid="preguntas-ya">Empezar ya</button>}
    </div>
  );
}
