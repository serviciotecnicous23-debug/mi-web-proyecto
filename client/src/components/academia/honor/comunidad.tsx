// La comunidad de la academia: quién aprobó algo hace poco y todos los estudiantes, activos y egresados, con su buscador.
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Award, ChevronDown, Search } from "lucide-react";
import { type ErrorAcademia, pedir, reintentar } from "@/components/academia/api";
import { ParteNoCargo } from "@/components/academia/pagina-cerrada";
import { FotoPersonaje } from "@/components/academia/personaje2d";
import { hace } from "@/components/academia/seguimiento";
import type { AprobadaReciente, ComunidadAcademia } from "@shared/academia-honor";
import { Renglon, enCorto, perfilDe } from "./piezas";

const PRIMEROS = 20;

function Recientes({ lista }: { lista: AprobadaReciente[] }) {
  return (
    <section aria-labelledby="honor-recientes" data-testid="honor-recientes">
      <div className="sa-titulo !mt-6"><h2 id="honor-recientes">Aprobaron hace poco</h2></div>
      <ul className="ho-recientes" tabIndex={0}>
        {lista.map((x) => (
          <li key={`${x.userId}-${x.materia}`} className="flex">
            <Link href={perfilDe(x.userId)} className="ho-reciente">
              <FotoPersonaje aspecto={x.aspecto} nombre={x.nombre} tam={58} />
              <strong>{x.nombre}{x.propio && <span className="ho-tu">Tú</span>}</strong>
              <span>{x.materia}</span>
              <small>{hace(x.fecha)}</small>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Comunidad() {
  const [estado, setEstado] = useState<"activos" | "egresados">("activos");
  const [texto, setTexto] = useState("");
  const [buscar, setBuscar] = useState("");
  const [todos, setTodos] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setBuscar(texto.trim()), 300);
    return () => window.clearTimeout(t);
  }, [texto]);
  const q = useQuery<ComunidadAcademia, ErrorAcademia>({
    queryKey: ["honor", "estudiantes", estado, buscar],
    queryFn: () => pedir("GET", `/api/academia/honor/estudiantes?estado=${estado}${buscar ? `&q=${encodeURIComponent(buscar)}` : ""}`),
    placeholderData: keepPreviousData,
    retry: reintentar,
  });
  const c = q.data;
  const lista = c?.estudiantes ?? [];
  const visibles = todos ? lista : lista.slice(0, PRIMEROS);
  return (
    <div>
      {!buscar && !!c?.recientes?.length && <Recientes lista={c.recientes} />}
      <div className="sa-titulo"><h2>Estudiantes</h2></div>
      <label className="ho-buscar">
        <Search aria-hidden />
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar un estudiante por su nombre" data-testid="honor-buscar" />
      </label>
      <div className="sa-filtros mt-3" role="group" aria-label="Estudiantes">
        {(["activos", "egresados"] as const).map((x) => (
          <button key={x} type="button" aria-pressed={estado === x} onClick={() => { setEstado(x); setTodos(false); }} data-testid={`honor-${x}`}>
            <span>{x === "activos" ? "Activos" : "Egresados"}</span>
            {c?.totales && <small>{c.totales[x]}</small>}
          </button>
        ))}
      </div>
      {q.isLoading ? (
        <p className="py-12 text-center text-muted-foreground">Cargando…</p>
      ) : !c ? (
        <ParteNoCargo q={q} />
      ) : !lista.length ? (
        <p className="sa-vacio mt-3">{buscar ? "No encontramos a nadie con ese nombre." : estado === "egresados" ? "Todavía no hay egresados." : "Todavía no hay estudiantes activos."}</p>
      ) : (
        <>
          <ul className="sa-tarjeta ho-lista !mt-1.5" data-testid="honor-estudiantes">
            {visibles.map((e) => (
              <Renglon
                key={e.userId}
                f={{ ...e, puesto: undefined, propio: false }}
                detalle={<><span className="block truncate">{enCorto(e.estatusTexto)}</span><span className="block truncate">{[e.pais, e.iglesia].filter(Boolean).join(" · ")}</span></>}
                valor={e.insignias}
                bajo={<><Award className="!fill-none" aria-hidden /> <span>{e.insignias === 1 ? "insignia" : "insignias"}</span></>}
                cero={!e.insignias}
              />
            ))}
          </ul>
          {lista.length > visibles.length && (
            <button type="button" className="sa-boton ho-todos" data-tono="suave" onClick={() => setTodos(true)}><span>{`Ver los ${lista.length}`}</span> <ChevronDown aria-hidden /></button>
          )}
        </>
      )}
    </div>
  );
}
