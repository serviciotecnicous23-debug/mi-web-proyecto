/**
 * «Esgrima bíblica»: sale una cita y hay que hallar su versículo, o al revés. La misma pantalla en un aparato, en línea y en la ciudad;
 * y «Con la Biblia en la mano», donde la pantalla dirige: dice la cita, todos la buscan y los demás comprueban si la leyó bien.
 */
import { useEffect, useRef, useState } from "react";
import { BookOpen, Check, Flame, X, Zap } from "lucide-react";
import type { EsgrimaVista } from "@shared/juegos-grupo";
import { t, tf } from "@/idioma/contexto";
import { brasas, calorDe, centro, pedazos, vibra } from "@/games/chispa";
import { suena } from "@/games/mente/sonido";
import { Cara, colorDe, sinRobot } from "@/games/templo/mesa/vida";
import Libro from "./Libro";
import { ROTO, CADA_SELLO_MS, SELLO_MS, TAPA, Cuenta, Marcador, Mecha, Opciones, Pasar, Sabe, Seguir, Voz, actosDe, estilo, teclaDe, useActos, useCabe, useDeAntes, useRachas, useSuma, useTeclas, type Pantalla, type Quien } from "./piezas";
import { suenaPregunta } from "./sonido";

/** Con qué segundos la halló. */
const enSegundos = (ms: number) => (ms / 1000).toFixed(1);

export default function Esgrima({ p, queda, hace, dibujo, fin }: Pantalla<EsgrimaVista>) {
  const l = p.local, r = p.revelado, revela = p.fase === "revelar", biblia = !!l && "verso" in l, lectura = l?.fase === "lectura", toco = l?.toco ?? null, juega = p.fase === "pregunta";
  // se dice por partes: cada quien pone su cara en lo que escogió, se ve cuál era, y vuelan los puntos
  const q = useDeAntes(p.pregunta, p.ronda), conOps = !!q?.opciones.length, eligio = conOps && !l?.varios ? r?.eligio ?? null : null, paso = CADA_SELLO_MS * Math.min(1, 5 / (eligio?.length || 1));
  const [acto, salta] = useActos(revela, p.ronda, !conOps ? [0, 0, 0] : eligio ? actosDe(Math.min(5, eligio.length), Math.min(4, r!.aciertos.length)) : [0, 0, 1500]), supo = revela && acto > 0, luz = revela && acto < 3, acabo = !!fin;
  const filas = [...p.tabla].sort((a, b) => a.pj - b.pj), yo = p.tabla.find((x) => x.yo), deNombre = (n: number | null) => sinRobot(filas.find((x) => x.pj === n)?.nombre ?? "");
  const raiz = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), abajo = useRef<HTMLDivElement>(null), fichas = useRef(new Map<number, HTMLElement | null>());
  const buena = () => raiz.current?.querySelector("[data-va=bien]") ?? hoja.current;
  const puntos = useSuma(p.tabla.map((x) => ({ n: x.pj, puntos: x.puntos })), (n) => raiz.current?.querySelector(`.jq-ops [data-sello="${n}"]`) ?? buena(), (n) => fichas.current.get(n), colorDe, revela && acto < 2);
  const aciertan = r ? p.tabla.filter((x) => r.aciertos.some((a) => a.nombre === x.nombre)).map((x) => x.pj) : [];
  const racha = useRachas(p.ronda, supo, aciertan, p.tabla.map((x) => x.pj).filter((n) => !aciertan.includes(n))), mi = yo ? racha(yo.pj) : 0;
  const [aviso, setAviso] = useState(false);
  useCabe(abajo, `${p.ronda} ${p.fase} ${luz} ${lectura} ${toco} ${q?.muestra ?? ""}`);

  const momento = `${p.ronda} ${p.fase} ${supo}`, antes = useRef("");
  useEffect(() => {
    if (antes.current === momento) return;
    const primera = !antes.current;
    antes.current = momento;
    if (revela && !supo) suenaPregunta.sellos(Math.min(6, eligio!.length), SELLO_MS / 1000, paso / 1000);
    else if (revela) {
      const malas = eligio && !primera ? [...(raiz.current?.querySelectorAll(".jq-ops [data-va=mal]") ?? [])] : [];
      malas.forEach((b, i) => pedazos(b, { n: 24, colores: ROTO, espera: i * 90 }));
      if (malas.length) suenaPregunta.rompe();
      if (yo ? r!.bien : aciertan.length) {
        suena.bien(yo ? mi : 2);
        const f = buena();
        if (f) brasas(...centro(f), { n: 14, ancho: 220, colores: calorDe(mi) });
      } else if (!primera) suena.no();
    } else if (juega) suena.papel();
  });
  // alguien la halló antes: a los demás les quedan unos segundos
  const primero = p.yaAcerto && !p.miRespuesta ? p.yaAcerto : null;
  useEffect(() => {
    if (primero) (suenaPregunta.sabe(1), vibra([20, 40, 20]));
  }, [primero]);
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(false), 2200);
    return () => clearTimeout(id);
  }, [aviso]);

  const puede = l ? l.contesta !== null : juega && !p.miRespuesta, ops = q?.opciones ?? [];
  const responde = (o: string) => (suenaPregunta.puesta(), hace.responde(o)), toca = (n: number) => (suenaPregunta.sabe(n), hace.jugada?.("toca", n));
  const comoVa = (o: string) => (supo ? (o === r!.correcta ? "bien" : o === r!.mia || eligio?.some((x) => x.o === o) ? "mal" : "no") : l?.falladas.includes(o) ? "mal" : o === (r?.mia ?? p.miRespuesta) ? "mia" : undefined);
  const sellos = (o: string) => {
    const s = (eligio ?? []).flatMap((x, i) => {
      const f = x.o === o && p.tabla.find((y) => y.nombre === x.nombre);
      return f ? [<i key={f.pj} className="jq-sello" data-sello={f.pj} data-mia={f.yo || undefined} style={estilo({ "--c": colorDe(f.pj), "--e": `${Math.round(SELLO_MS + i * paso)}ms` })}><Cara nombre={f.nombre} n={f.pj} tam={32} /></i>] : [];
    });
    return s.length > 0 && <span className="jq-sellos" data-muchos={s.length > 4 || undefined} aria-hidden="true">{s}</span>;
  };
  useTeclas((k) => {
    const n = Number(k);
    if (lectura && (n === 1 || n === 2)) return hace.jugada?.(n === 1 ? "bien" : "mal"), true;
    if (n >= 1 && n <= 4 && puede && ops[n - 1] && !comoVa(ops[n - 1])) return responde(ops[n - 1]), true;
    if (k === "Enter" && luz && eligio) return salta(), true;
    if (k === "Enter" && l) {
      if (revela) return hace.jugada?.("seguir"), true;
      if (biblia && toco !== null && !lectura) return hace.jugada?.("ver"), true;
    }
    if (k === "Enter" && revela && p.siguen) return hace.seguir?.(), true;
    if (k === "0" && biblia && toco !== null && !lectura) return hace.jugada?.("mal"), true;
    if (k === "0" && l?.puedePasar) return hace.jugada?.("pasar"), true;
    const quien = l?.pueden.find((x) => teclaDe(x, filas.length) === k);
    if (quien !== undefined) return toca(quien), true;
  });

  const personas: Quien[] = l?.varios ? filas.filter((x) => !x.nombre.includes("🤖")).map((x) => ({ n: x.pj, nombre: x.nombre, puntos: puntos(x.pj) })) : [];
  const ficha = (n: number, e: HTMLElement | null) => void fichas.current.set(n, e);
  const cita = q?.modo !== "verso", muestra = q?.muestra ?? r?.muestra ?? "";
  const dicho = revela && !supo ? t("Veamos qué contestó cada quien") : revela
    ? r!.primero ? (yo && r!.primero === yo.nombre ? t("¡La hallaste primero!") : tf("{0} la halló primero", sinRobot(r!.primero))) : t("Nadie la halló esta vez")
    : toco !== null ? (lectura ? tf("¿{0} leyó este versículo?", deNombre(toco)) : biblia ? tf("{0} la halló", deNombre(toco)) : tf("Responde {0}", deNombre(toco)))
    : biblia ? t("Búscala en tu Biblia") : cita ? t("Halla el versículo de esta cita") : t("¿Dónde está escrito?");

  return (
    <div ref={raiz} className="jq-juego" data-juego="esgrima" data-biblia={biblia || undefined} data-varios={l?.varios || undefined} data-fase={acabo ? "fin" : lectura ? "lectura" : p.fase} data-testid="juegos-esgrima">
      <div className="jq-escena" data-dibujo={dibujo || undefined}>
        {!dibujo && <Libro tapa={TAPA} fase={acabo ? "fin" : p.fase === "preparar" ? "preparar" : supo || toco !== null ? "hallado" : "buscando"} ronda={p.ronda} hallado={supo ? aciertan.length > 0 : toco !== null ? true : null} />}
        {primero && juega && <p className="jq-grito" key={primero} role="status"><Zap aria-hidden="true" /> {tf("¡{0} ya la halló!", sinRobot(primero))}</p>}
        {mi > 1 && !acabo && <u className="jq-racha" key={mi} style={estilo({ "--calor": calorDe(mi)[0] })} translate="no" aria-label={tf("{0} seguidas", mi)}><Flame aria-hidden="true" />{mi}</u>}
        {(!l?.varios || acabo) && <Marcador filas={[...filas].sort((a, b) => puntos(b.pj) - puntos(a.pj))} puntos={puntos} ficha={ficha} />}
      </div>

      {!acabo && (
        <div ref={abajo} className="jq-baja" onClick={luz && eligio ? salta : undefined}>
          {p.fase === "preparar" ? (
            <div className="jq-empieza"><h2>{biblia ? "Abran sus Biblias" : "La espada del Espíritu"}</h2><p>{biblia ? "Sale una cita. Quien la halle toca su botón y la lee en voz alta." : "Sale una cita, y hay que hallar su versículo. Después, al revés."}</p><Cuenta queda={queda} />{l && <button type="button" className="jg-jugar jq-sigue" onClick={() => hace.jugada?.("seguir")} data-testid="preguntas-ya">Empezar ya</button>}</div>
          ) : (
            <>
              <div ref={hoja} className="jq-hoja" key={`h${p.ronda}`} data-lee={(revela && !luz && !biblia) || undefined} style={estilo({ "--c": toco !== null ? colorDe(toco) : undefined })}>
                <div className="jq-quien" key={dicho} data-toco={toco !== null || undefined}>{toco !== null ? <Cara nombre={filas.find((x) => x.pj === toco)?.nombre ?? ""} n={toco} tam={30} /> : <BookOpen aria-hidden="true" />}<b translate={toco !== null || revela ? "no" : undefined}>{dicho}</b>{supo && !!r?.puntos && yo && <span className="jq-vale" data-mas>+{r.puntos}</span>}</div>
                {juega && !lectura && (!l || l.conReloj) && <Mecha key={`${momento} ${toco}`} queda={queda} total={p.segundos} />}
                <p className={cita ? "jq-cita" : "jq-pregunta jq-verso"} data-testid="juegos-esgrima-muestra">{cita ? muestra : <>«<span>{muestra}</span>»</>}</p>
              </div>
              {lectura ? (
                <div className="jq-lee" data-testid="preguntas-lectura"><p className="jq-texto">{l!.verso!.text}</p></div>
              ) : revela && !luz ? (
                <div className="jq-lee" key={`l${p.ronda}`} data-testid="juegos-esgrima-revelado">
                  {cita ? <p className="jq-texto">{r!.verso.text}</p> : <p className="jq-buena"><small>La respuesta</small><b>{r!.correcta}</b></p>}
                  {r!.aciertos.length > 0 && !biblia && <ul className="jq-hallaron" aria-label={t("Acertaron")}>{r!.aciertos.slice(0, 6).map((a, i) => <li key={a.nombre} data-i={i || undefined} translate="no"><Cara nombre={a.nombre} n={p.tabla.find((x) => x.nombre === a.nombre)?.pj ?? i} tam={26} /> {sinRobot(a.nombre)} <small>{tf("{0} s", enSegundos(a.ms))}</small></li>)}</ul>}
                </div>
              ) : biblia ? (
                <p className="jq-busquen">{toco !== null ? "Que la lea en voz alta" : ""}</p>
              ) : <Opciones key={`o${p.ronda}`} todas={ops} enteras={q?.enteras} largas={cita} como={comoVa} puede={puede && !luz} duda={revela && !supo} sellos={sellos} elige={responde} alNo={l?.varios && toco === null && juega ? () => setAviso(true) : undefined} />}
              <div className="jq-pie">
                {lectura ? (
                  <div className="jq-juzga" role="group" aria-label={t("¿La leyó bien?")}>
                    <button type="button" data-si onClick={() => hace.jugada?.("bien")} data-testid="preguntas-bien"><Check aria-hidden="true" /> Sí, es ese<kbd translate="no">1</kbd></button>
                    <button type="button" onClick={() => hace.jugada?.("mal")} data-testid="preguntas-mal"><X aria-hidden="true" /> No era<kbd translate="no">2</kbd></button>
                  </div>
                ) : biblia && toco !== null ? <button type="button" className="jg-jugar jq-sigue" onClick={() => hace.jugada?.("ver")} data-testid="preguntas-ver"><BookOpen aria-hidden="true" /> Ver el versículo<kbd translate="no">Enter</kbd></button>
                  : revela && (l || p.siguen) && !luz ? <Seguir l={l} siguen={p.siguen} ultima={p.ronda === p.rondas} hace={hace} />
                  : !l?.varios && <p className="jq-espera">{p.miRespuesta ? tf("Respondieron {0} de {1}", p.respondieron, p.tabla.length) : ""}</p>}
                {aviso && juega && toco === null && <p className="jq-espera" role="status">{t("Primero toca tu botón «¡Lo sé!»")}</p>}
                {personas.length > 0 && l && <Sabe quienes={personas} l={l} dice={biblia ? "¡La hallé!" : "¡Lo sé!"} de={filas.length} toca={toca} ficha={ficha} van={revela} />}
                {biblia && toco !== null && !lectura && <Pasar pasa={() => hace.jugada?.("mal")} texto={t("Tocó sin querer")} />}
                {l && juega && (l.puedePasar || (toco !== null && !biblia)) && <Pasar oculto={toco !== null} pasa={() => hace.jugada?.("pasar")} texto={l.varios ? (biblia ? t("Nadie la halla") : t("Nadie la sabe")) : t("Pasar")} />}
              </div>
            </>
          )}
        </div>
      )}
      <Voz dice={acabo ? "" : revela ? supo ? `${dicho}. ${t(r!.verso.ref)}. ${t(r!.verso.text)}` : "" : juega && toco === null && q ? `${dicho}: ${t(q.muestra)}` : toco !== null ? dicho : ""} />
    </div>
  );
}
