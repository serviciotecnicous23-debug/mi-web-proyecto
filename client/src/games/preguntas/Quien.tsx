/** «¿Quién soy?» entre varios: el mismo velo del de una persona (mente/Soy.tsx), las pistas que salen solas y un botón por persona. */
import { useEffect, useRef, useState } from "react";
import { QUIEN, type QuienVista } from "@shared/juegos-grupo";
import { t, tf } from "@/idioma/contexto";
import { brasas, centro } from "@/games/chispa";
import { suena } from "@/games/mente/sonido";
import { colorDe, sinRobot } from "@/games/templo/mesa/vida";
import "@/games/mente/mente-3.css";
import { Cuenta, Marcador, Mecha, Pasar, Sabe, Seguir, Voz, estilo, teclaDe, useSuma, useTeclas, type Pantalla } from "./piezas";
import { suenaPregunta } from "./sonido";

const CARAS = "/arte-juegos/v1/retratos/";

export default function Quien({ p, queda, hace, retrato, fin }: Pantalla<QuienVista>) {
  const l = p.local, r = p.revelado, revela = p.fase === "revelar", pistas = p.fase === "pistas", toco = l?.toco ?? null, acabo = !!fin, van = p.pistas.length;
  const filas = [...p.tabla].sort((a, b) => a.pj - b.pj), yo = p.tabla.find((x) => x.yo), deNombre = (n: number | null) => sinRobot(filas.find((x) => x.pj === n)?.nombre ?? "");
  const velo = useRef<HTMLDivElement>(null), lista = useRef<HTMLOListElement>(null), fichas = useRef(new Map<number, HTMLElement | null>());
  const puntos = useSuma(p.tabla.map((x) => ({ n: x.pj, puntos: x.puntos })), () => velo.current, (n) => fichas.current.get(n), colorDe);
  const [aviso, setAviso] = useState(false), id = r?.id ?? retrato;
  const momento = `${p.ronda} ${p.fase} ${van}`, antes = useRef("");
  useEffect(() => {
    if (antes.current === momento) return;
    const primera = !antes.current;
    antes.current = momento;
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
    if (revela) {
      if (yo ? r!.bien : r!.aciertos.length) (suena.bien(4), velo.current && brasas(...centro(velo.current), { n: 18, ancho: 240 }));
      else if (!primera) suena.no();
    } else if (pistas) suenaPregunta.pista();
  });
  useEffect(() => {
    if (!aviso) return;
    const x = setTimeout(() => setAviso(false), 2200);
    return () => clearTimeout(x);
  }, [aviso]);
  const puede = l ? l.contesta !== null : pistas && !p.miRespuesta;
  const responde = (o: string) => (suenaPregunta.puesta(), hace.responde(o)), toca = (n: number) => (suenaPregunta.sabe(n), hace.jugada?.("toca", n));
  useTeclas((k) => {
    const n = Number(k), o = p.opciones[n - 1];
    if (o && puede && !l?.falladas.includes(o)) return responde(o), true;
    if (k === "Enter" && revela && (l || p.siguen)) return l ? hace.jugada?.("seguir") : hace.seguir?.(), true;
    if (k === "0" && l?.puedePasar) return hace.jugada?.("pasar"), true;
    const quien = l?.pueden.find((x) => teclaDe(x, filas.length) === k);
    if (quien !== undefined) return toca(quien), true;
  });
  const personas = l?.varios ? filas.map((x) => ({ n: x.pj, nombre: x.nombre, puntos: puntos(x.pj) })) : [], vale = QUIEN.puntos[Math.max(1, van) - 1];
  const ficha = (n: number, e: HTMLElement | null) => void fichas.current.set(n, e);
  const dicho = revela
    ? r!.aciertos.length ? tf("{0} acertó con {1}", r!.aciertos.map((a) => sinRobot(a.nombre)).join(", "), tf(r!.aciertos[0].pistas === 1 ? "{0} pista" : "{0} pistas", r!.aciertos[0].pistas)) : t("Nadie lo supo esta vez")
    : toco !== null ? tf("Responde {0}", deNombre(toco)) : p.miRespuesta ? tf("Elegiste a {0}", t(p.miRespuesta)) : aviso ? t("Primero toca tu botón «¡Lo sé!»") : tf("Vale {0}", vale);

  return (
    <div className="jq-juego" data-juego="quien" data-varios={l?.varios || undefined} data-fase={acabo ? "fin" : p.fase} data-testid="juegos-quien">
      <div className="jq-escena jq-tras">
        <div ref={velo} className="mn-velo" key={acabo ? "fin" : p.ronda} data-hecho={revela || undefined} style={estilo({ "--abre": revela ? 5 : Math.max(0, van - 1) })}>
          {id ? <img src={`${CARAS}${id}.webp`} alt="" width={640} height={640} draggable={false} onError={(ev) => void (ev.currentTarget.style.visibility = "hidden")} /> : <em className="jq-duda" aria-hidden="true">?</em>}
          <i /><i />
          {revela && <b data-no-traducir>{t(r!.nombre)}</b>}
        </div>
        {(!l?.varios || acabo) && <Marcador filas={[...filas].sort((a, b) => puntos(b.pj) - puntos(a.pj))} puntos={puntos} ficha={ficha} />}
      </div>
      {!acabo && (p.fase === "preparar" ? (
        <div className="jq-baja"><div className="jq-empieza"><h2>¿Quién soy?</h2><p>Alguien de la Biblia habla detrás del velo. Con menos pistas, más puntos.</p><Cuenta queda={queda} />{l && <button type="button" className="jg-jugar jq-sigue" onClick={() => hace.jugada?.("seguir")} data-testid="preguntas-ya">Empezar ya</button>}</div></div>
      ) : (
        <div className="jq-baja">
          <ol className="mn-dichos" ref={lista} aria-label={t("Lo que dice")} data-testid="juegos-pistas">
            {p.pistas.map((x, i) => <li key={i} data-ultima={(!revela && i === van - 1) || undefined}><p>{x}</p>{revela && l?.refs?.[i] && <cite>{l.refs[i]}</cite>}</li>)}
            {revela && r!.verso.text && <li data-ultima><p>{r!.verso.text}</p><cite>{r!.verso.ref}</cite></li>}
          </ol>
          <div className="jq-dice" data-toco={toco !== null || undefined} style={estilo({ "--c": toco !== null ? colorDe(toco) : undefined })}>
            <b key={dicho} translate={revela || toco !== null ? "no" : undefined}>{dicho}</b>
            {pistas && (!l || l.conReloj) && <Mecha key={`${p.ronda} ${van} ${toco}`} queda={queda} total={l?.segundos ?? (van < p.totalPistas ? QUIEN.pistaMs : QUIEN.finalMs) / 1000} />}
          </div>
          {pistas && (
            <div className="mn-nombres" data-n={p.opciones.length} role="group" aria-label={t("¿Quién es?")} data-testid="juegos-opciones">
              {p.opciones.map((o, i) => <button key={o} type="button" disabled={(!puede && !(l?.varios && toco === null)) || l?.falladas.includes(o)} data-no={l?.falladas.includes(o) || undefined} data-mia={p.miRespuesta === o || undefined} onClick={() => (puede ? responde(o) : setAviso(true))} data-testid={`juegos-opcion-${i}`}><kbd translate="no">{i + 1}</kbd>{o}</button>)}
            </div>
          )}
          <div className="jq-pie">
            {revela && <Seguir l={l} siguen={p.siguen} ultima={p.ronda === p.rondas} hace={hace} />}
            {personas.length > 0 && l && <Sabe quienes={personas} l={l} dice="¡Lo sé!" de={filas.length} toca={toca} ficha={ficha} van={revela} />}
            {l && pistas && (l.puedePasar || toco !== null) && <Pasar oculto={toco !== null} pasa={() => hace.jugada?.("pasar")} texto={t("Nadie lo sabe")} />}
          </div>
        </div>
      ))}
      <Voz dice={acabo ? "" : revela ? `${t(r!.nombre)}. ${dicho}` : toco !== null ? dicho : pistas ? t(p.pistas[van - 1] ?? "") : ""} />
    </div>
  );
}
