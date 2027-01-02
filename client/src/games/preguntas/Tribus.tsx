/**
 * «Las doce tribus»: la misma pantalla en un aparato, en línea y en la ciudad. Arriba el campamento, con el nombre y los puntos de
 * cada tribu junto a su bandera; abajo, la pregunta y sus respuestas. Todas contestan, y la respuesta se dice por partes: cada tribu
 * pone su sello en lo que escogió, se ve cuál era, y los puntos vuelan a las que acertaron.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { BookOpen, Check, Flame, HandHelping, X, Zap } from "lucide-react";
import type { TribusVista } from "@shared/juegos-grupo";
import { AYUDAS, tribuDe } from "@shared/tribus";
import { t, tf } from "@/idioma/contexto";
import { brasas, calorDe, centro, pedazos, vibra } from "@/games/chispa";
import { Sube } from "@/games/Sube";
import { suena } from "@/games/mente/sonido";
import { Cara, sinRobot } from "@/games/templo/mesa/vida";
import Campamento, { type Lugar } from "./Campamento";
import { Emblema } from "./Emblema";
import { ROTO, SELLO_MS, CADA_SELLO_MS, actosDe, TAPA, TAPA_FIN, Cuenta, Mecha, Opciones, Pasar, Sabe, Seguir, Voz, estilo, teclaDe, useActos, useCabe, useDeAntes, useRachas, useSuma, useTeclas, type Pantalla } from "./piezas";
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
  const l = p.local, r = p.revelado, revela = p.fase === "revelar", robo = p.fase === "robo", q = useDeAntes(p.pregunta, p.turno);
  const deTurno = p.tribus[p.enTurno], toco = l?.toco ?? null, juega = p.fase === "pregunta" || robo, mia = p.miTribu, color = (n: number) => p.tribus[n].color, nombre = (n: number) => t(p.tribus[n].nombre);
  // con varios en un aparato contesta la del turno (y si falla, se la roban); si no, contestan todas
  const todas = !l?.varios, cada = r?.cada ?? null, pusieron = cada?.filter((c) => c.o) ?? [], suman = cada ? cada.filter((c) => c.puntos > 0).map((c) => c.tribu) : r?.gano ? [r.gano.tribu] : [];
  const [acto, salta] = useActos(revela, p.turno, !q ? [0, 0, 0] : cada ? actosDe(pusieron.length, suman.length) : [0, 0, 1500]), supo = revela && acto > 0, luz = revela && acto < 3;
  const lo = cada?.find((c) => c.tribu === mia) ?? null, grupo = mia !== null && !l && p.tribus[mia].miembros.length > 1;
  const raiz = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), abajo = useRef<HTMLDivElement>(null), fichas = useRef<(HTMLElement | null)[]>([]), botones = useRef<(HTMLElement | null)[]>([]);
  const buena = () => raiz.current?.querySelector("[data-va=bien]") ?? hoja.current;
  const puntos = useSuma(p.tribus.map((x) => ({ n: x.n, puntos: x.puntos })), (n) => raiz.current?.querySelector(`.jq-ops [data-sello="${n}"]`) ?? buena(), (n) => fichas.current[n], color, revela && acto < 2);
  const acertaron = cada ? cada.filter((c) => c.bien).map((c) => c.tribu) : r?.gano?.como === "turno" ? [r.gano.tribu] : [];
  const racha = useRachas(p.turno, supo, acertaron, cada ? cada.filter((c) => !c.bien).map((c) => c.tribu) : acertaron.length ? [] : [p.enTurno]);
  const [lugares, setLugares] = useState<Lugar[]>([]), [aviso, setAviso] = useState(false);
  useLetreros(fichas, lugares);
  useCabe(abajo, `${p.turno} ${p.fase} ${luz} ${toco} ${q?.texto ?? ""}`);

  // lo que se oye y se siente al cambiar de momento
  const momento = `${p.turno} ${p.fase} ${supo}`, antes = useRef(""), gane = lo ? lo.bien : mia === null ? suman.length > 0 : r?.gano?.tribu === mia;
  useEffect(() => {
    if (antes.current === momento) return;
    const primera = !antes.current;
    antes.current = momento;
    if (revela && !supo) suenaPregunta.sellos(pusieron.length, SELLO_MS / 1000, CADA_SELLO_MS / 1000);
    else if (revela) {
      const malas = cada && !primera ? [...(raiz.current?.querySelectorAll(".jq-ops [data-va=mal]") ?? [])] : [];
      malas.forEach((b, i) => pedazos(b, { n: 24, colores: ROTO, espera: i * 90 }));
      if (malas.length) suenaPregunta.rompe();
      if (gane) {
        const van = racha(mia ?? suman[0]), f = buena();
        suena.bien(van);
        vibra(30);
        if (f) brasas(...centro(f), { n: 20, ancho: 220, colores: [color(mia ?? suman[0]), ...calorDe(van)] });
      } else if (!primera) suena.no();
    } else if (robo) (suena.no(), setTimeout(suenaPregunta.robo, 220));
    else if (p.fase === "pregunta") (suenaPregunta.turno(mia === null || mia === p.enTurno), (mia === null || mia === p.enTurno) && vibra(20));
  });
  // otra tribu ya contestó, o usó su ayuda
  const van = p.contestaron.filter((n) => n !== mia).length, habia = useRef(0);
  useEffect(() => {
    if (van > habia.current) suenaPregunta.contesto(van - 1);
    habia.current = van;
  }, [van]);
  const ajena = p.fase === "pregunta" && p.ayuda && mia !== p.enTurno && todas ? p.ayuda : null;
  useEffect(() => void (ajena && suena.ayuda()), [ajena]);
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(false), 2200);
    return () => clearTimeout(id);
  }, [aviso]);

  const personas = l ? p.tribus.filter((x) => l.pueden.includes(x.n) || (robo && x.n !== p.enTurno && l.varios)) : [];
  const puede = !revela && (l ? l.contesta !== null : p.puedoResponder && !p.respondioMiTribu);
  const responde = (o: string) => (suenaPregunta.puesta(), vibra(14), hace.responde(o));
  useTeclas((k) => {
    const n = Number(k);
    if (n >= 1 && n <= 4 && puede && q) return q.opciones.includes(q.todas[n - 1]) && (responde(q.todas[n - 1]), true);
    if (k === "Enter" && luz && cada) return salta(), true;
    if (k === "Enter" && revela && (l || p.siguen)) return l ? hace.jugada?.("seguir") : hace.seguir?.(), true;
    if (k === "0" && l?.puedePasar) return hace.jugada?.("pasar"), true;
    if (k === "+" && p.puedoAyuda) return hace.ayuda(), true;
    const quien = l?.pueden.find((x) => teclaDe(x, p.tribus.length) === k);
    if (quien !== undefined) return toca(quien), true;
  });
  const toca = (n: number) => (suenaPregunta.sabe(n), hace.jugada?.("toca", n));

  const mio = mia !== null && mia === p.enTurno, quien = r ? (cada ? mia ?? suman[0] ?? p.enTurno : r.gano?.tribu ?? p.enTurno) : toco ?? p.enTurno;
  const titulo = fin || p.fase === "preparar" ? "" : revela
    ? !supo ? t("Veamos qué contestó cada una")
      : lo ? (lo.robo ? t(grupo ? "¡Tu tribu la robó!" : "¡La robaste!") : lo.bien ? t(grupo ? "¡Tu tribu acertó!" : "¡Acertaste!") : lo.o ? t("No era esa") : t(grupo ? "Tu tribu no contestó" : "No contestaste"))
      : r!.gano ? tf(r!.gano.como === "robo" ? "{0} la robó" : "{0} acertó", nombre(r!.gano.tribu)) : t("Nadie acertó esta vez")
    : robo ? (toco !== null ? tf("Responde {0}", nombre(toco)) : tf(q?.quitada ? "{0} falló" : "{0} no respondió", nombre(p.enTurno)))
    : mio ? (grupo ? t("¡Le toca a tu tribu!") : t("¡Tu turno!")) : tf("Turno de {0}", nombre(p.enTurno));
  const como = (o: string) => (supo ? (o === r!.correcta ? "bien" : (cada ? pusieron.some((c) => c.o === o) : o === r!.falloTurno) ? "mal" : "no") : o === q?.quitada ? "mal" : q && !q.opciones.includes(o) ? "no" : o === (lo?.o ?? p.respondioMiTribu) ? "mia" : undefined);
  const ayuda = AYUDAS[deTurno.ayuda], muestraAyuda = p.fase === "pregunta" && !ayuda.sola && !deTurno.gastada && !p.ayuda && (l ? l.contesta === p.enTurno : mio && puede);
  // los sellos: el mío, al contestar; los de las demás, al revelar y uno por uno
  const sello = (n: number, i: number) => <i key={n} className="jq-sello" data-sello={n} data-mia={n === mia || undefined} style={estilo({ "--c": color(n), "--e": `${i < 0 ? 0 : SELLO_MS + i * CADA_SELLO_MS}ms` })}><Emblema id={p.tribus[n].id} tam={32} /></i>;
  const sellos = (o: string) => {
    const s = cada ? pusieron.flatMap((c, i) => (c.o === o ? [sello(c.tribu, c.tribu === mia ? -1 : i)] : [])) : todas && mia !== null && p.respondioMiTribu === o ? [sello(mia, -1)] : [];
    return s.length > 0 && <span className="jq-sellos" aria-hidden="true">{s}</span>;
  };
  const faltan = p.tribus.length - p.contestaron.length, entero = AYUDAS[mia === null ? "doble" : p.tribus[mia].ayuda].sola && !p.tribus[mia!].gastada;
  const va = (n: number) => (supo && cada ? (cada[n]?.bien ? "bien" : "mal") : todas && p.fase === "pregunta" ? (p.contestaron.includes(n) ? "puso" : "piensa") : revela && cada && cada[n]?.o ? "puso" : undefined);

  const pasar = l && juega && (l.puedePasar || toco !== null) && <Pasar oculto={toco !== null} pasa={() => hace.jugada?.("pasar")} texto={robo && l.varios ? t("Nadie la roba") : t("Pasar")} />;

  return (
    <div ref={raiz} className="jq-juego" data-juego="tribus" data-varios={l?.varios || undefined} data-fase={fin ? "fin" : p.fase} data-mio={(p.fase === "pregunta" && mio) || undefined} data-testid="juegos-tribus-juego">
      <div className="jq-escena" data-dibujo={dibujo || undefined} style={estilo({ "--c": color(quien) })}>
        {!dibujo && <Campamento tapa={fin ? TAPA_FIN : TAPA} tribus={p.tribus.map((x) => ({ n: x.n, id: x.id, nombre: x.nombre, color: x.color, puntos: puntos(x.n) }))} turno={p.fase === "preparar" ? null : p.enTurno} fase={fin ? "fin" : revela && !supo ? "pregunta" : p.fase} gano={r?.gano ? { tribu: r.gano.tribu, como: r.gano.como } : null} suman={cada ? suman : undefined} ganadoras={fin ?? []} lugares={setLugares} />}
        {robo && toco === null && <p className="jq-grito" key={`g${p.turno}`} aria-hidden="true"><Zap /> ¡A robar!</p>}
        {p.fase === "pregunta" && mio && todas && !p.ayuda && !fin && <p className="jq-grito" data-suyo data-toca key={`t${p.turno}`} aria-hidden="true"><Emblema id={p.tribus[mia!].id} tam={40} /> ¡Te toca!</p>}
        {ajena && <p className="jq-grito" data-suyo key={`a${p.turno}`} role="status"><Emblema id={deTurno.id} tam={40} /> {t(ayuda.nombre)}</p>}
        {/* al llegar los lugares se dibujan de nuevo: así no cruzan la escena volando desde su fila */}
        <ol key={`b${lugares.length}`} className="jq-banderas" data-n={p.tribus.length} data-todas={todas || undefined} data-sueltas={lugares.length === p.tribus.length || undefined} data-testid="juegos-tabla">
          {p.tribus.map((x) => {
            const suyos = gente?.filter((m) => m.equipo === x.n) ?? [], van = racha(x.n), otros = x.miembros.filter((m) => m !== x.nombre && (!l || !m.includes("🤖"))).map(sinRobot), marca = fin ? undefined : va(x.n);
            return (
              <li key={x.n} ref={(e) => void (fichas.current[x.n] = e)} data-turno={(juega && (robo ? toco === x.n || (toco === null && x.n !== p.enTurno) : x.n === p.enTurno)) || undefined} data-mia={mia === x.n || undefined} data-gana={fin?.includes(x.n) || undefined} data-marca={marca} style={estilo({ "--c": x.color })}>
                <Emblema id={x.id} tam={34} />
                <span><b>{x.nombre}</b>{!suyos.length && otros.length > 0 && <small translate={otros[0] === "Tú" ? undefined : "no"}>{otros[0] === "Tú" ? t("Tú") : otros.join(", ")}</small>}{suyos.length > 0 && <span className="jq-suyos">{suyos.slice(0, 4).map((m) => <i key={m.pj} data-charla-pj={m.pj}><Cara nombre={m.nombre} n={m.pj} tam={20} /></i>)}</span>}</span>
                <em translate="no" aria-label={tf("{0} puntos", x.puntos)}><Sube n={puntos(x.n)} /></em>
                {marca && <s key={marca} aria-hidden="true">{marca === "piensa" ? <><i /><i /><i /></> : marca === "mal" ? <X /> : <Check />}</s>}
                {van > 1 && <u style={estilo({ "--calor": calorDe(van)[0] })} translate="no" aria-label={tf("{0} seguidas", van)}><Flame aria-hidden="true" />{van}</u>}
              </li>
            );
          })}
        </ol>
      </div>

      {!fin && (
        <div ref={abajo} className="jq-baja" onClick={luz && cada ? salta : undefined}>
          {p.fase === "preparar" ? <Empieza p={p} queda={queda} sigue={l ? () => hace.jugada?.("seguir") : null} /> : (
            <>
              <div ref={hoja} className="jq-hoja" key={`h${p.turno}`} data-lee={(revela && !luz) || undefined} data-salio={supo && lo ? (lo.bien ? "bien" : "mal") : undefined} style={estilo({ "--c": color(quien) })}>
                <div className="jq-quien" key={titulo}>
                  <Emblema id={p.tribus[quien].id} tam={30} />
                  <b>{titulo}{p.fase === "pregunta" && todas && !mio && <small>{t("Contesta tú también")}</small>}</b>
                  {revela ? supo && (lo || r?.gano) && <span className="jq-vale" data-mas={lo?.puntos !== 0 || undefined}>+{lo ? lo.puntos : r!.gano!.puntos}</span> : q && juega && <span className="jq-vale" data-mas={(mio && p.ayuda === "doble") || undefined} key={q.vale}>{tf("Vale {0}", q.vale)}</span>}
                </div>
                {juega && (!l || l.conReloj) && <Mecha key={`${momento} ${toco} ${p.ayuda === "cambiar"}`} queda={queda} total={p.segundos} />}
                <p className="jq-pregunta" key={q?.texto ?? r?.texto} data-testid="juegos-tribus-pregunta">{q?.texto ?? r?.texto}</p>
              </div>
              {revela && !luz ? (
                <div className="jq-lee" key={`l${p.turno}`} data-testid="juegos-tribus-revelado">
                  <p className="jq-buena"><small>La respuesta</small><b>{r!.correcta}</b></p>
                  <p className="jq-explica">{r!.explica}</p>
                  <cite><BookOpen aria-hidden="true" /> {r!.ref}</cite>
                  {cada && <Reparto p={p} solo={!!l} />}
                </div>
              ) : q && <Opciones key={`${p.turno} ${q.texto}`} todas={q.todas} como={como} puede={puede && !luz} duda={revela && !supo} sellos={sellos} elige={responde} alNo={robo && l?.varios && toco === null ? () => setAviso(true) : undefined} />}
              <div className="jq-pie">
                {revela ? !luz && <Seguir l={l} siguen={p.siguen} ultima={p.turno === p.turnos} hace={hace} />
                  : robo && l?.varios ? <>{aviso && toco === null && <p className="jq-espera" role="status">{t("Primero toca «¡La robamos!»")}</p>}<Sabe quienes={personas.map((x) => ({ n: x.n, nombre: x.miembros[0] && x.miembros[0] !== x.nombre ? x.miembros[0] : t(x.nombre), puntos: x.puntos, color: x.color, cara: <Emblema id={x.id} tam={38} /> }))} l={l} dice="¡La robamos!" de={p.tribus.length} toca={toca} ficha={(n, e) => void (botones.current[n] = e)} /></>
                  : muestraAyuda ? (
                    <div className="jq-dos"><button type="button" className="jq-ayuda" disabled={!p.puedoAyuda} onClick={() => (suena.ayuda(), hace.ayuda())} data-testid="preguntas-ayuda"><HandHelping aria-hidden="true" /><span><b>{ayuda.nombre}</b><small>{p.puedoAyuda ? ayuda.texto : "Solo si vas la última, por 100 puntos o más."}</small></span></button>{pasar}</div>
                  ) : (
                    <p className="jq-espera">{puede ? (p.ayuda && mio ? t(p.ayuda === "quitar" ? "Quedan dos" : p.ayuda === "cambiar" ? "Otra pregunta, más fácil" : "Esta vale el doble") : !mio && entero ? tf("Si {0} falla y tú aciertas, vale 100", nombre(p.enTurno)) : grupo ? t("Vale la primera respuesta de tu tribu") : "")
                      : juega && todas && p.contestaron.length > 0 && faltan > 0 ? <Piensa que={tf(faltan === 1 ? "Falta {0} tribu" : "Faltan {0} tribus", faltan)} /> : p.fase === "pregunta" && !todas ? <Piensa que={tf("{0} está pensando", nombre(p.enTurno))} /> : ""}</p>
                  )}
                {!muestraAyuda && pasar}
              </div>
            </>
          )}
        </div>
      )}
      <Voz dice={fin ? "" : revela ? (supo ? `${titulo}. ${t(r!.correcta)}. ${t(r!.explica)}` : "") : juega && q ? `${titulo}. ${toco === null && !robo ? t(q.texto) : ""}` : ""} />
    </div>
  );
}

/** Lo que sumó cada tribu con esta pregunta. */
function Reparto({ p, solo }: { p: TribusVista; solo: boolean }) {
  return (
    <ul className="jq-reparto" aria-label={t("Lo que sumó cada una")} data-testid="juegos-tribus-reparto">
      {p.revelado!.cada!.map((c, i) => {
        const x = p.tribus[c.tribu];
        return (
          <li key={c.tribu} data-va={c.bien ? "bien" : "mal"} data-mia={c.tribu === p.miTribu || undefined} style={estilo({ "--c": x.color, "--i": i })}>
            <span><Emblema id={x.id} tam={34} />{c.bien ? <Check aria-label={t("Acertó")} /> : <X aria-label={t("No acertó")} />}</span>
            <b translate="no">+{c.puntos}</b>
            <small>{c.tribu === p.miTribu && solo ? t("Tú") : t(x.nombre)}</small>
            <em>{c.entero ? t("Robo entero") : c.robo ? t("Robada") : c.tribu !== p.enTurno ? "" : c.tribu === p.miTribu ? t("Tu turno") : t("Su turno")}</em>
          </li>
        );
      })}
    </ul>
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
