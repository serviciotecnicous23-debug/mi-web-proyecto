// Lo que pide un nivel, o una especialidad, para completarse (25-dic-2026): cada requisito con cómo va, a dónde se hace y
// el botón que lo dice. Con esto la página del nivel y la de la especialidad muestran sus pasos y ponen en dorado lo que
// toca ahora. Los requisitos los calcula el servidor (server/academia-nivel.ts y server/academia-especialidad.ts).
import type { ActividadesNivel, TipoActividad } from "./academia-actividades";
import { APRUEBA, type EspecialidadDetalle, type MateriaResumen, type NivelEstado } from "./academia-base";

export type PasoPlan = {
  id: string;
  titulo: string;
  detalle: string;
  /** «espera»: el alumno ya hizo lo suyo y falta que lo confirmen, o que pase el tiempo. */
  estado: "hecho" | "abierto" | "espera" | "cerrado";
  href: string | null;
  /** Solo en los abiertos: lo que dice su botón y, si es de una materia, su nombre. */
  boton: string | null;
  de?: string;
  tramos?: { hechos: number; de: number };
};

/** El primero que ya se puede hacer. */
export const pasoQueToca = (pasos: PasoPlan[]): PasoPlan | null => pasos.find((p) => p.estado === "abierto" && p.boton && p.href) ?? null;

/** La materia con la que se sigue en una lista: la que lleva empezada o, si no, la primera por empezar. */
export const materiaQueSigue = <M extends Pick<MateriaResumen, "estado">>(materias: M[]): M | undefined =>
  materias.find((m) => m.estado === "en-curso") ?? materias.find((m) => m.estado === "disponible");

const BOTON_ACTIVIDAD: Record<TipoActividad, string> = {
  evangelismo: "Registrar una conversación",
  servicio: "Registrar mi servicio",
  practica: "Registrar horas de práctica",
  ensenanza: "Enviar mi enseñanza",
  consolidacion: "Registrar la consolidación",
  sermon: "Enviar mi sermón",
  proyecto: "Entregar mi proyecto",
};
const esActividad = (id: string): id is TipoActividad => id in BOTON_ACTIVIDAD;

/** ¿Ya registró todo lo que pide esta actividad y solo falta que la confirmen (o que se cumplan los días)? */
export function actividadEnEspera(tipo: TipoActividad, a: ActividadesNivel): boolean {
  switch (tipo) {
    case "evangelismo":
      return a.evangelismo.pendientes > 0 && a.evangelismo.confirmadas + a.evangelismo.pendientes >= (a.pide.evangelismo ?? 0);
    case "servicio":
      return a.servicio.confirmado || a.servicio.pendiente;
    case "practica":
      return a.practica.porConfirmar > 0 && a.practica.horas + a.practica.porConfirmar >= (a.pide.practicaHoras ?? 0);
    default:
      return a[tipo].pendientes > 0;
  }
}

/** La última que registró de una actividad, si volvió para corregirla (y no mandó otra después). */
export function actividadDevuelta(tipo: TipoActividad, lista: ActividadesNivel["lista"]): ActividadesNivel["lista"][number] | null {
  const ultima = lista.filter((a) => a.tipo === tipo).reduce<ActividadesNivel["lista"][number] | null>((m, a) => (!m || a.id > m.id ? a : m), null);
  return ultima?.estado === "rechazada" ? ultima : null;
}

/**
 * Los pasos de un nivel, en el orden de sus requisitos. `materias`: las del nivel, como las ve el alumno. `actividades`:
 * null mientras no se sabe (o si el nivel no las tiene). `cerrado`: todavía no completó el nivel anterior.
 */
export function pasosDeNivel(e: NivelEstado, materias: Pick<MateriaResumen, "id" | "titulo" | "estado">[], actividades: ActividadesNivel | null, cerrado: boolean): PasoPlan[] {
  const n = e.nivel.n;
  // quien mira sin cuenta ve lo que se pide, sin avances ni botones que no son suyos
  const mira = !e.conSesion || cerrado;
  return e.requisitos.map((r0): PasoPlan => {
    // (un nivel completo lo está entero, aunque alguna parte se la dieran por convalidada)
    const r = e.completado ? { ...r0, hecho: true, detalle: r0.hecho ? r0.detalle : "" } : r0;
    const paso: PasoPlan = { id: r.id, titulo: r.texto, detalle: mira && !r.hecho ? "" : r.detalle, estado: r.hecho ? "hecho" : cerrado ? "cerrado" : "abierto", href: null, boton: null };
    const quieto = r.hecho || mira;
    if (r.id === "materias") {
      const sigue = materiaQueSigue(materias);
      paso.href = "#materias";
      if (r.hecho) return e.materias.promedio != null ? { ...paso, detalle: `Tu promedio: ${e.materias.promedio}` } : paso;
      if (quieto) return paso;
      paso.tramos = { hechos: e.materias.aprobadas, de: e.materias.total };
      if (!sigue) return { ...paso, estado: "espera" };
      return { ...paso, href: `/academia/materia/${sigue.id}`, boton: sigue.estado === "en-curso" ? "Seguir con mi materia" : "Ver la materia que sigue", de: sigue.titulo };
    }
    if (r.id === "integral") {
      const x = e.integral;
      if (!x) return { ...paso, estado: "cerrado" };
      paso.href = e.conSesion ? `/academia/integral/${n}` : "#integral";
      if (quieto) return paso;
      if (x.enCurso) return { ...paso, detalle: "Lo dejaste empezado", boton: "Seguir con el examen integral" };
      if (x.falta.length) return { ...paso, estado: "cerrado", detalle: "Se abre al aprobar las materias" };
      if (x.espera > 0) return { ...paso, estado: "espera" };
      return { ...paso, boton: "Ir al examen integral" };
    }
    if (r.id === "versiculos") {
      if (quieto) return paso;
      paso.tramos = { hechos: Math.min(e.versiculos.aprendidos, e.versiculos.pide), de: e.versiculos.pide };
      const v = e.versiculos.sigue;
      // (sin una materia suya que lo tenga pendiente: el versículo viene con cada materia)
      if (!v) return { ...paso, href: "#materias" };
      return { ...paso, href: `/academia/materia/${v.materiaId}#versiculo`, boton: "Aprender el versículo", de: v.materia };
    }
    if (r.id === "pacto") {
      paso.href = "#pacto";
      if (quieto) return paso;
      if (!e.integral?.aprobado) return { ...paso, estado: "cerrado", detalle: "Después del examen integral" };
      return { ...paso, boton: "Leer y aceptar el pacto" };
    }
    // las actividades: se registran en esta misma página y las confirma la Administración
    if (!actividades) return paso;
    paso.href = `#actividad-${r.id}`;
    if (quieto) return paso;
    if (!actividades.puedeRegistrar) return { ...paso, estado: "cerrado" };
    if (r.id === "acompanar") {
      return actividades.acompanar.enCurso || actividades.acompanar.pedido ? { ...paso, estado: "espera" } : { ...paso, boton: "Pedir a quién acompañar" };
    }
    if (!esActividad(r.id)) return paso;
    if (actividadEnEspera(r.id, actividades)) return { ...paso, estado: "espera" };
    return actividadDevuelta(r.id, actividades.lista) ? { ...paso, detalle: "Una volvió para que la corrijas", boton: "Ver lo que hay que corregir" } : { ...paso, boton: BOTON_ACTIVIDAD[r.id] };
  });
}

/** Los pasos de una especialidad: sus materias, el trabajo final que las une y el certificado, que sale solo. */
export function pasosDeEspecialidad(d: EspecialidadDetalle): PasoPlan[] {
  const total = d.materias.length;
  const listas = d.aprobadas >= total && total > 0;
  const t = d.trabajo;
  const mejor = t?.mejor ?? null;
  const trabajoListo = mejor != null && mejor >= APRUEBA;
  const materias: PasoPlan = {
    id: "materias",
    titulo: `Las ${total} materias aprobadas`,
    detalle: d.conSesion ? `${d.aprobadas} de ${total}` : "",
    estado: listas ? "hecho" : "abierto",
    href: "#materias",
    boton: null,
    ...(d.conSesion && !listas ? { tramos: { hechos: d.aprobadas, de: total } } : {}),
  };
  const trabajo: PasoPlan = {
    id: "trabajo",
    titulo: "El trabajo final aprobado",
    detalle: "",
    estado: "cerrado",
    href: "#trabajo-final",
    boton: null,
  };
  if (!t) trabajo.detalle = "En preparación";
  else if (trabajoListo) Object.assign(trabajo, { estado: "hecho", detalle: `Aprobado con ${mejor}` });
  else if (t.falta.length) trabajo.detalle = "Se abre al aprobar las materias";
  else if (t.cerrado) trabajo.detalle = `Tu mejor nota: ${mejor ?? 0}`;
  else {
    Object.assign(trabajo, {
      estado: "abierto",
      detalle: t.entregas ? `Tu mejor nota: ${mejor ?? 0}` : `Hasta ${t.maxEntregas} entregas`,
      boton: t.entregas ? "Mejorar mi trabajo final" : "Escribir mi trabajo final",
    });
  }
  const certificado: PasoPlan = d.certificado
    ? { id: "certificado", titulo: "Tu certificado de especialidad", detalle: d.nota != null ? `Con nota ${d.nota}` : "Ya lo tienes", estado: "hecho", href: `/academia/certificado/${d.certificado}`, boton: null }
    : { id: "certificado", titulo: "Tu certificado de especialidad", detalle: "Sale solo, al instante", estado: "cerrado", href: null, boton: null };
  return [materias, trabajo, certificado];
}
