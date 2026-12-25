// Los logros en medallas (cuatro grupos y los especiales) y, arriba, lo que está más cerca de ganarse, con el botón que
// lleva adonde se gana. Al tocar cualquiera se abre su ventana.
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { ESPECIALES_LOGRO, FAMILIAS_LOGRO, GRUPOS_LOGRO, RANGOS_LOGRO, especialLogro, familiaLogro, loQueFalta, masCerca, nombreLogro, type RespuestaLogros } from "@shared/academia-logros";
import { MedallaConAro, Pildora, PremioDe, avanceDe, dondeSeGana } from "./piezas";

type Abrir = (id: string) => void;

export function MasCerca({ r, abrir }: { r: RespuestaLogros; abrir: Abrir }) {
  const lista = masCerca(r);
  if (!lista.length) return null;
  return (
    <section aria-labelledby="logros-cerca" data-testid="lo-que-viene">
      <div className="sa-titulo"><h2 id="logros-cerca">Lo que tienes más cerca</h2></div>
      <ul className="sa-tarjeta lo-cerca">
        {lista.map((x, k) => {
          const f = familiaLogro(x.id);
          const e = r.familias.find((y) => y.id === x.id);
          const donde = dondeSeGana(x.id);
          return (
            <li key={x.id}>
              <button type="button" className="lo-fila" onClick={() => abrir(x.id)} data-testid={`cerca-${x.id}`}>
                <MedallaConAro id={x.id} rango={x.rango} pct={x.pct} tam={62} />
                <span>
                  <strong>{nombreLogro(x.id, x.rango)}</strong>
                  <b>{f && e ? loQueFalta(f, e.rango, e.valor) : especialLogro(x.id.slice(4))?.como}</b>
                  <PremioDe id={x.id} rango={x.rango} base={r.aspecto?.base} />
                </span>
                <ChevronRight aria-hidden />
              </button>
              {k === 0 && donde && <Link href={donde.href} className="sa-boton" data-tono="oro" data-testid="cerca-ir"><span>{donde.texto}</span></Link>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Medalla({ id, r, abrir }: { id: string; r: RespuestaLogros; abrir: Abrir }) {
  const a = avanceDe(r, id);
  const especial = id.startsWith("esp:");
  const nombre = especial ? especialLogro(id.slice(4))?.nombre : familiaLogro(id)?.nombre;
  return (
    <li>
      <button type="button" className="lo-logro" data-rango={a.rango} onClick={() => abrir(id)} data-testid={especial ? `especial-${id.slice(4)}` : `logro-${id}`}>
        <MedallaConAro id={id} rango={Math.max(1, a.rango)} pct={a.pct} tam={76} apagada={a.rango === 0} />
        <strong>{nombre}</strong>
        {especial ? (
          <span className="lo-pildora" data-rango={a.rango ? 3 : 0}>{a.rango ? "Ganado" : a.de ? `${a.lleva} de ${a.de}` : "Por ganar"}</span>
        ) : (
          <Pildora rango={a.rango} />
        )}
      </button>
    </li>
  );
}

export function Grupos({ r, abrir }: { r: RespuestaLogros; abrir: Abrir }) {
  return (
    <>
      {GRUPOS_LOGRO.map((g) => {
        const mios = FAMILIAS_LOGRO.filter((f) => f.grupo === g.id);
        const tiene = mios.reduce((s, f) => s + (r.familias.find((x) => x.id === f.id)?.rango ?? 0), 0);
        return (
          <section key={g.id} aria-labelledby={`logros-${g.id}`}>
            <div className="sa-titulo">
              <h2 id={`logros-${g.id}`}>{g.nombre}</h2>
              <span className="sa-chip">{`${tiene} de ${mios.length * RANGOS_LOGRO.length}`}</span>
            </div>
            <p className="lo-lema">{g.lema}</p>
            <ul className="lo-rejilla">{mios.map((f) => <Medalla key={f.id} id={f.id} r={r} abrir={abrir} />)}</ul>
          </section>
        );
      })}
    </>
  );
}

export function Especiales({ r, abrir }: { r: RespuestaLogros; abrir: Abrir }) {
  const tiene = r.especiales.filter((e) => e.at).length;
  return (
    <section aria-labelledby="logros-especiales" data-testid="especiales">
      <div className="sa-titulo">
        <h2 id="logros-especiales">Especiales</h2>
        <span className="sa-chip">{`${tiene} de ${ESPECIALES_LOGRO.length}`}</span>
      </div>
      <p className="lo-lema">Se ganan una sola vez.</p>
      <ul className="lo-rejilla">{ESPECIALES_LOGRO.map((x) => <Medalla key={x.id} id={`esp:${x.id}`} r={r} abrir={abrir} />)}</ul>
    </section>
  );
}
