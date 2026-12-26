// Todo lo que alguien resaltó o anotó en su Biblia, junto: por color, solo las notas, o buscando una palabra.
import { useState } from "react";
import { Highlighter, Search, StickyNote } from "lucide-react";
import { VentanaLado } from "@/components/admin/campos";
import { trasCerrarCapa } from "@/lib/navegacion";
import { contiene } from "@shared/buscar-texto";
import { citaDeVersos, type Marca } from "@shared/lectura";
import { HIGHLIGHT_COLORS } from "@shared/schema";
import type { Abrir } from "./datos";

const nombreColor = (c: string | null) => HIGHLIGHT_COLORS[c as keyof typeof HIGHLIGHT_COLORS];
const citaDe = (m: Marca) => citaDeVersos(m.libro, m.capitulo, m.hasta > m.desde ? Array.from({ length: m.hasta - m.desde + 1 }, (_, i) => m.desde + i) : [m.desde]);

export function VentanaMarcas({ marcas, soloNotas, alAbrir, alCerrar }: { marcas: Marca[]; /** Abrir ya en las notas (el diario). */ soloNotas?: boolean; alAbrir: (a: Abrir) => void; alCerrar: () => void }) {
  const [filtro, setFiltro] = useState(soloNotas ? "nota" : "");
  const [busca, setBusca] = useState("");
  const colores = Object.keys(HIGHLIGHT_COLORS).filter((c) => marcas.some((m) => m.color === c));
  const notas = marcas.filter((m) => m.tipo === "nota").length;
  const ver = marcas.filter((m) => (!filtro || (filtro === "nota" ? m.tipo === "nota" : m.color === filtro)) && contiene(busca, m.texto, m.nota, citaDe(m)));
  return (
    <VentanaLado titulo={soloNotas ? "Mi diario espiritual" : "Lo que marqué"} detalle={soloNotas ? "Solo tú lo ves" : "Tus versículos y tus notas"} icono={Highlighter} alCerrar={alCerrar} testId="ventana-marcas">
      {(cerrar) => ({
        pie: null,
        cuerpo: (
          <>
            <label className="bi-buscar"><Search aria-hidden="true" /><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar en lo que marqué" aria-label="Buscar en lo que marqué" data-testid="marcas-buscar" /></label>
            {colores.length + (notas ? 1 : 0) > 1 && (
              <div className="mi-filtros" role="group" aria-label="Qué ver">
                <button type="button" className="mi-filtro" data-puesto={!filtro || undefined} aria-pressed={!filtro} onClick={() => setFiltro("")}>Todo</button>
                {colores.map((c) => <button key={c} type="button" className="mi-filtro" data-puesto={filtro === c || undefined} aria-pressed={filtro === c} onClick={() => setFiltro(c)}><i className="bi-punto" style={{ background: c }} aria-hidden="true" />{nombreColor(c)}</button>)}
                {notas > 0 && <button type="button" className="mi-filtro" data-puesto={filtro === "nota" || undefined} aria-pressed={filtro === "nota"} onClick={() => setFiltro("nota")}><StickyNote aria-hidden="true" />Notas</button>}
              </div>
            )}
            {!ver.length && <p className="bi-nada">{filtro === "nota" && !notas ? "Aún no tienes notas. En la Biblia, toca un versículo y elige «Nota»." : "Nada con eso."}</p>}
            <ul className="pa-lista">
              {ver.map((m) => (
                <li key={`${m.tipo}${m.id}`} className="pa-fila">
                  <button type="button" className="bi-marca" style={{ "--marca": m.color ?? "transparent" } as React.CSSProperties} onClick={() => { cerrar(); trasCerrarCapa(() => alAbrir({ libro: m.libro, capitulo: m.capitulo, versos: [m.desde, m.hasta] })); }}>
                    <span><b>{citaDe(m)}</b>{m.tipo === "nota" ? <small><StickyNote aria-hidden="true" />Nota</small> : <small>{nombreColor(m.color)}</small>}</span>
                    {m.nota && <em>{m.nota}</em>}
                    <q data-no-traducir>{m.texto}</q>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ),
      })}
    </VentanaLado>
  );
}
