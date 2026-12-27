/**
 * Las reglas de un mapa del atlas (docs/academia.md, «El atlas bíblico»). Las usa la prueba server/academia-atlas.test.ts,
 * que además revisa la geografía: que lo que va por mar no pise tierra, y lo que va por tierra no cruce el mar.
 */
import { kilometros, type Coordenada, type Encuadre } from "@shared/academia-atlas";
import { parsearCita } from "@shared/citas";
import { enCoordenadas, lugarPorId, lugaresDe } from "./index";
import type { MapaDef } from "./tipos";

export const LIMITES_MAPA = { titulo: 48, aviso: 230, capas: [1, 5], nombreCapa: 20, resumen: 230, paradas: [3, 12], tituloParada: 34, textoParada: 190, refs: 3, resumenMinimo: 60 } as const;

export function problemasDeMapa(m: MapaDef): string[] {
  const p: string[] = [];
  const L = LIMITES_MAPA;
  const texto = (t: string, max: number, que: string) => {
    if (!t.trim()) p.push(`${que} vacío`);
    else if (t.length > max) p.push(`${que} pasa de ${max} letras (${t.length})`);
    if (/[«»"]/.test(t)) p.push(`${que} lleva comillas: la Biblia va solo por referencia`);
    if (/\s{2}|\s[.,;:]|\.\.$/.test(t)) p.push(`${que} tiene un espacio o un punto de más`);
  };
  const rango = (n: number, [a, z]: readonly [number, number], que: string) => { if (n < a || n > z) p.push(`${que}: ${n} (van de ${a} a ${z})`); };
  texto(m.titulo, L.titulo, "el título");
  if (m.alt.length < 40) p.push("el alt es muy corto");
  if (m.aviso) texto(m.aviso, L.aviso, "el aviso");
  const alto = m.proporcion ?? 0.9;
  if (alto < 0.7 || alto > 1.3) p.push(`la proporción ${alto} se sale (0,7 a 1,3)`);
  for (const id of lugaresDe(m)) if (!lugarPorId(id)) p.push(`el lugar «${id}» no está en el diccionario`);
  if (p.some((x) => x.includes("diccionario"))) return p;
  rango(m.capas.length, L.capas, "las capas");
  if (new Set(m.capas.map((c) => c.id)).size !== m.capas.length) p.push("dos capas con el mismo id");
  for (const z of [...(m.zonas ?? []), ...(m.trazos ?? []), ...m.rotulos]) if (z.capa && !m.capas.some((c) => c.id === z.capa)) p.push(`la capa «${z.capa}» de una zona, un trazo o un rótulo no existe`);
  for (const c of m.capas) {
    const donde = `capa ${c.id}`;
    if (c.aviso) texto(c.aviso, L.aviso, `${donde}: el aviso`);
    if (lugaresDe(m, [c]).some((id) => lugarPorId(id)!.dudoso) && !(c.aviso ?? m.aviso)) p.push(`${donde}: nombra lugares discutidos y no lleva aviso`);
    texto(c.nombre, L.nombreCapa, `${donde}: el nombre`);
    texto(c.resumen, L.resumen, `${donde}: el resumen`);
    if (c.resumen.length < L.resumenMinimo) p.push(`${donde}: el resumen es muy corto`);
    rango(c.paradas.length, L.paradas, `${donde}: las paradas`);
    const [o, s, e, n] = c.vista;
    if (!(o < e && s < n)) p.push(`${donde}: la vista está al revés`);
    const dentro = ([x, y]: Coordenada, [a, b, c1, d]: Encuadre) => x >= a && x <= c1 && y >= b && y <= d;
    let ultimo: Coordenada | null = null;
    const pasados: Coordenada[] = []; // (al volver por el mismo camino, el tramo sale de un lugar por donde ya pasó)
    c.paradas.forEach((q, i) => {
      const aqui = `${donde}, parada ${i + 1} (${q.titulo})`;
      texto(q.titulo, L.tituloParada, `${aqui}: el título`);
      texto(q.texto, L.textoParada, `${aqui}: el texto`);
      if (!/[.?!]$/.test(q.texto)) p.push(`${aqui}: el texto no termina en punto`);
      if (!q.lugares.length && !q.vista && !q.zonas?.length) p.push(`${aqui}: no dice dónde`);
      for (const z of q.zonas ?? []) if (!(m.zonas ?? []).some((x) => x.nombre === z && (!x.capa || x.capa === c.id))) p.push(`${aqui}: el territorio «${z}» no está en el mapa`);
      if ((!q.refs.length && !c.historia) || q.refs.length > L.refs) p.push(`${aqui}: ${q.refs.length} citas (de 1 a ${L.refs})`);
      for (const r of q.refs) if (!parsearCita(r)) p.push(`${aqui}: la cita «${r}» no se entiende`);
      for (const id of [...q.lugares, ...(q.depaso ?? [])]) if (!dentro(lugarPorId(id)!.en, c.vista) && !(q.vista && dentro(lugarPorId(id)!.en, q.vista))) p.push(`${aqui}: ${id} queda fuera de la vista`);
      if (c.ruta === false && q.tramos?.length) p.push(`${aqui}: esta capa no es un recorrido y lleva tramos`);
      for (const t of q.tramos ?? []) {
        const linea = t.por.map(enCoordenadas);
        if (linea.length < 2) p.push(`${aqui}: un tramo con un solo punto`);
        if (ultimo && ![ultimo, ...pasados, ...(q.depaso ?? []).map((id) => lugarPorId(id)!.en)].some((x) => kilometros(x, linea[0]) < 1)) p.push(`${aqui}: el tramo no empieza donde terminó el anterior (${Math.round(kilometros(ultimo, linea[0]))} km)`);
        ultimo = linea[linea.length - 1];
        pasados.push(...linea);
      }
      pasados.push(...q.lugares.map((id) => lugarPorId(id)!.en)); // (y de un lugar donde ya se paró)
      // el recorrido llega a la parada (salvo la primera, que puede ser la salida)
      const llega = (q.tramos ?? []).flatMap((t) => t.por);
      if (q.tramos?.length && !q.lugares.some((id) => llega.includes(id))) p.push(`${aqui}: el camino no pasa por ${q.lugares.join(", ")}`);
    });
  }
  return p;
}
