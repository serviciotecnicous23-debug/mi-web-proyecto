// La portada de la Biblia: buscar una palabra o una cita, seguir donde se quedó, lo que toca hoy en el plan, el versículo del día,
// lo que marcó y los libros con lo que lleva leído. Sin cuenta también se lee y se busca.
import { useEffect, useState } from "react";
import { BookOpen, BookOpenText, CalendarCheck2, ChevronRight, CornerDownRight, Flame, Highlighter, Search, Sun, X } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useClubSummary } from "@/hooks/use-club";
import { loginUrl } from "@/lib/login-redirect";
import { bibleBookLabel } from "@shared/bible";
import { marcar, terminos } from "@shared/buscar-texto";
import { parsearCita } from "@shared/citas";
import { cuantosCapitulos, LIBROS, leerReferencia, tramoEscrito, type Hallazgo } from "@shared/lectura";
import { enlacePlan, lugarGuardado, useAvance, useBuscar, useMarcas, useMisPlanes, type Abrir } from "./datos";
import { ListaDeLibros, VentanaCapitulos } from "./libros";
import { VentanaMarcas } from "./marcas";
import { ChipDePlan, Semana } from "./planes-piezas";
import { versoDeHoy } from "@shared/verso-del-dia";

const TODOS = cuantosCapitulos(LIBROS);

export function PortadaBiblia({ buscar, alBuscar, alAbrir, alIr }: { buscar: string; alBuscar: (q: string) => void; alAbrir: (a: Abrir) => void; alIr: (href: string) => void }) {
  const [escrito, setEscrito] = useState(buscar);
  useEffect(() => {
    const t = window.setTimeout(() => { if (escrito.trim() !== buscar) alBuscar(escrito.trim()); }, 350);
    return () => window.clearTimeout(t);
  }, [escrito]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <form className="bi-buscar" role="search" onSubmit={(e) => {
        e.preventDefault();
        const r = leerReferencia(escrito);
        if (r) alAbrir({ ...r, versos: r.desde ? [r.desde, r.hasta ?? r.desde] : undefined });
        else alBuscar(escrito.trim());
      }}>
        <Search aria-hidden="true" />
        <input type="search" value={escrito} onChange={(e) => setEscrito(e.target.value)} placeholder="Una palabra o una cita: Juan 3:16" aria-label="Buscar en la Biblia" enterKeyHint="search" autoComplete="off" data-testid="biblia-buscar" />
        {escrito && <button type="button" onClick={() => { setEscrito(""); alBuscar(""); }} aria-label="Borrar la búsqueda" data-testid="biblia-buscar-borrar"><X aria-hidden="true" /></button>}
      </form>
      {buscar.length > 1 && escrito.trim() ? <Resultados q={buscar} alAbrir={alAbrir} /> : <Inicio alAbrir={alAbrir} alIr={alIr} />}
    </div>
  );
}

function Inicio({ alAbrir, alIr }: { alAbrir: (a: Abrir) => void; alIr: (href: string) => void }) {
  const { user } = useAuth();
  const miembro = !!user?.isActive;
  const { data: club } = useClubSummary(miembro);
  const { data: avance } = useAvance(miembro);
  const { data: planes = [] } = useMisPlanes(miembro);
  const { data: marcas = [] } = useMarcas(miembro);
  const [libro, setLibro] = useState<string | null>(null);
  const [marcadas, setMarcadas] = useState(false);
  const guardado = lugarGuardado();
  const lugar = guardado ?? (club ? { libro: club.suggested.book, capitulo: club.suggested.chapter } : { libro: "Juan", capitulo: 1 });
  const enCurso = planes.filter((p) => p.estado !== "completo");
  const plan = enCurso[0];
  const toca = plan && (plan.hoy.find((c) => !c.hecho) ?? plan.sigue);
  const elMismo = !!toca && toca.libro === lugar.libro && toca.capitulo === lugar.capitulo;
  const leidos = Object.values(avance ?? {}).reduce((n, c) => n + c.length, 0);
  const verso = versoDeHoy();
  const citaVerso = parsearCita(verso.ref);
  return (
    <>
      <section className="bi-sigue" data-testid="biblia-sigue">
        <BookOpenText aria-hidden="true" />
        <div>
          <small>{guardado ? "Sigue leyendo" : club ? "Te toca leer" : "Empieza por aquí"}</small>
          <h2>{`${bibleBookLabel(lugar.libro)} ${lugar.capitulo}`}</h2>
        </div>
        <button type="button" onClick={() => alAbrir({ ...lugar, plan: elMismo ? plan!.id : undefined })} data-testid="biblia-leer"><BookOpen aria-hidden="true" />Leer</button>
        {club && <Semana s={club}><Flame aria-hidden="true" /><b>{club.streak.current === 0 ? "Empieza hoy tu racha" : club.streak.current === 1 ? "1 día de racha" : `${club.streak.current} días seguidos`}</b></Semana>}
      </section>

      {miembro && (plan && toca ? (
        <section className="ps-tarjeta bi-hoy" data-testid="biblia-plan-hoy">
          <button type="button" className="bi-hoy-plan" onClick={() => alIr(enlacePlan(plan.id))}>
            <i aria-hidden="true"><CalendarCheck2 /></i>
            <span><b>{plan.titulo}</b><small>{`Día ${plan.dia} de ${plan.dias}`}</small></span>
            <ChevronRight aria-hidden="true" />
          </button>
          <div className="bi-hoy-pie">
            <ChipDePlan v={plan} />
            {!elMismo && <button type="button" className="ps-suave" onClick={() => alAbrir({ ...toca, plan: plan.id })} data-testid="biblia-plan-leer">{`Leer ${tramoEscrito([toca])}`}</button>}
          </div>
          {enCurso.length > 1 && <button type="button" className="bi-mas" onClick={() => alIr("/biblioteca?tab=planes")}>{enCurso.length === 2 ? "Y otro plan más" : `Y otros ${enCurso.length - 1} planes`}</button>}
        </section>
      ) : (
        <button type="button" className="ps-tarjeta bi-fila" onClick={() => alIr("/biblioteca?tab=planes")} data-testid="biblia-sin-plan">
          <i aria-hidden="true"><CalendarCheck2 /></i>
          <span><b>Lee con un plan</b><small>Los Evangelios, Salmos, toda la Biblia en un año… te dice qué toca cada día.</small></span>
          <ChevronRight aria-hidden="true" />
        </button>
      ))}

      <button type="button" className="ps-tarjeta bi-verso-dia" onClick={() => citaVerso && alAbrir({ libro: citaVerso.libro, capitulo: citaVerso.capitulo, versos: [citaVerso.desde, citaVerso.hasta] })} data-testid="verso-del-dia">
        <small><Sun aria-hidden="true" />Versículo del día</small>
        <q data-no-traducir>{verso.text}</q>
        <b>{verso.ref}</b>
      </button>

      {marcas.length > 0 && (
        <button type="button" className="ps-tarjeta bi-fila" onClick={() => setMarcadas(true)} data-testid="biblia-marcas">
          <i aria-hidden="true"><Highlighter /></i>
          <span><b>Lo que marqué</b><small>{marcas.length === 1 ? "1 versículo o nota" : `${marcas.length} versículos y notas`}</small></span>
          <ChevronRight aria-hidden="true" />
        </button>
      )}

      {!user && (
        <section className="ps-tarjeta bi-invitar">
          <h2>Con tu cuenta gratis</h2>
          <p>Marcas versículos y les pones notas, sigues un plan que te dice qué toca cada día y cada capítulo suma en tu racha.</p>
          <div><Link href="/registro" className="ps-boton">Crear mi cuenta</Link><Link href={loginUrl("/biblioteca")} className="ps-suave">Ya tengo cuenta</Link></div>
        </section>
      )}

      <section className="space-y-3" aria-label="Los libros de la Biblia">
        <div className="bi-encabeza">
          <h2 className="ig-h2">Los libros</h2>
          {leidos > 0 && <span>{`${leidos} de ${TODOS} capítulos`}</span>}
        </div>
        {leidos > 0 && <span className="pa-barra" role="img" aria-label={`Has leído el ${Math.floor((100 * leidos) / TODOS)} % de la Biblia`}><span style={{ width: `${Math.max(1, (100 * leidos) / TODOS)}%` }} /></span>}
        <ListaDeLibros avance={avance} alTocar={setLibro} />
      </section>

      {libro && <VentanaCapitulos libro={libro} avance={avance} alElegir={alAbrir} alCerrar={() => setLibro(null)} />}
      {marcadas && <VentanaMarcas marcas={marcas} alAbrir={alAbrir} alCerrar={() => setMarcadas(false)} />}
    </>
  );
}

function Resultados({ q, alAbrir }: { q: string; alAbrir: (a: Abrir) => void }) {
  const [libro, setLibro] = useState<string | null>(null);
  useEffect(() => setLibro(null), [q]);
  const referencia = leerReferencia(q);
  const b = useBuscar(q, libro);
  const primera = b.data?.pages[0];
  const hallazgos: Hallazgo[] = b.data?.pages.flatMap((p) => p.hallazgos) ?? [];
  const ts = terminos(q);
  const donde = referencia && `${bibleBookLabel(referencia.libro)} ${referencia.capitulo}${referencia.desde ? `:${referencia.desde}${referencia.hasta! > referencia.desde ? `-${referencia.hasta}` : ""}` : ""}`;
  return (
    <section className="space-y-3" aria-label="Lo que se encontró" data-testid="biblia-resultados">
      {referencia && (
        <button type="button" className="ps-tarjeta bi-fila" onClick={() => alAbrir({ ...referencia, versos: referencia.desde ? [referencia.desde, referencia.hasta ?? referencia.desde] : undefined })} data-testid="biblia-ir-a">
          <i aria-hidden="true"><CornerDownRight /></i><span><b>{donde}</b><small>Abrir en la Biblia</small></span><ChevronRight aria-hidden="true" />
        </button>
      )}
      {b.isPending && <p className="bi-nada" role="status">Buscando…</p>}
      {b.isError && <p className="bi-nada" role="alert">No se pudo buscar. Revisa tu internet y prueba otra vez.</p>}
      {primera && !hallazgos.length && !referencia && <p className="bi-nada" role="status">Ningún versículo tiene esas palabras. Prueba con menos palabras o con otra parecida.</p>}
      {hallazgos.length > 0 && (
        <>
          <p className="bi-cuantos" role="status">{primera!.total === 1 ? "1 versículo" : `${primera!.total} versículos`}</p>
          {primera!.libros.length > 1 && (
            <div className="mi-filtros" role="group" aria-label="En qué libro">
              <button type="button" className="mi-filtro" data-puesto={!libro || undefined} aria-pressed={!libro} onClick={() => setLibro(null)}>Todos</button>
              {[...primera!.libros].sort((a, c) => c.n - a.n).map((l) => (
                <button key={l.libro} type="button" className="mi-filtro" data-puesto={libro === l.libro || undefined} aria-pressed={libro === l.libro} onClick={() => setLibro(l.libro)}><span>{bibleBookLabel(l.libro)}</span><span>{l.n}</span></button>
              ))}
            </div>
          )}
          <ul className="pa-lista">
            {hallazgos.map((h) => (
              <li key={`${h.libro}${h.capitulo}:${h.verso}`} className="pa-fila">
                <button type="button" className="bi-hallazgo" onClick={() => alAbrir({ libro: h.libro, capitulo: h.capitulo, versos: [h.verso, h.verso] })}>
                  <b>{`${bibleBookLabel(h.libro)} ${h.capitulo}:${h.verso}`}</b>
                  <span data-no-traducir>{marcar(h.texto, ts).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : p.t))}</span>
                </button>
              </li>
            ))}
          </ul>
          {b.hasNextPage && <button type="button" className="ps-suave w-full" disabled={b.isFetchingNextPage} onClick={() => void b.fetchNextPage()} data-testid="biblia-ver-mas">{b.isFetchingNextPage ? "Buscando…" : "Ver más versículos"}</button>}
          <p className="bi-pie">Se busca en la Reina-Valera 1909. Al tocar un versículo lo lees en la versión que uses.</p>
        </>
      )}
    </section>
  );
}
