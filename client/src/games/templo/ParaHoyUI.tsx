/**
 * «Para hoy» (arriba de las Misiones): lo que se puede hacer ahora en Jerusalén en línea, junto, con
 * su botón para ir. Junta lo que ya dicen el concurso, el mercado (huerto y horno), las reuniones,
 * los pedidos del barrio y el muro. En el templo (sin la ciudad) solo se informa.
 */
import { personajeCiudad, type RecadoEstado } from "@shared/personajes";
import { useContext, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CONCURSO_PREGUNTAS, type ConcursoEstado } from "@shared/concurso";
import type { MercadoEstado } from "@shared/mercado";
import type { ReunionesEstado } from "@shared/reuniones";
import type { AyudaEstado } from "@shared/ayuda";
import type { MuroEstado } from "@shared/muro";
import type { TesoroEstado } from "@shared/economia";
import type { MisionesEstado } from "@shared/misiones";
import { CiudadCtx } from "./CiudadUI";
import { gameStore } from "./store";
import { lineasDeRacha } from "./RachaUI";
import { diaEnJerusalen, mananaEnJerusalen } from "@shared/anio";
import type { RachaVista } from "@shared/racha";
import { arcoDeTemporada, fechaEnPalabras, horaEnPalabras, type CapitulosVista } from "@shared/capitulos";
import { OBRAS, costoDeObra, obra, type ObrasEstado } from "@shared/obras";
import type { BanquetesEstado } from "@shared/banquete";
import type { RegalosEstado } from "@shared/regalos";
import { obraBarrio, type ObrasBarrioEstado } from "@shared/barrio-obras";
import { TELAR, type TallerEstado } from "@shared/taller";
import type { ArcaEstado } from "@shared/arca";
import { INVITAR, type InvitarEstado } from "@shared/invitar";
import { PASOS, type MentoresEstado } from "@shared/mentores";
import { GOZO_DICHO, type DichosEstado } from "@shared/dichos";
import { articulo } from "@shared/mercado";
import { irAlAulaDeRango, useRangoFalta } from "./RangoUI";
import { Ico } from "./iconos";

async function traer<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`/api/jerusalen${path}`, { credentials: "include", cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

// Cada texto va entero: si trae un pedazo que a veces falta, u otra frase con palabras en sus huecos («120 de 400 piedras»),
// el traductor no la encuentra y la línea se queda en español en las otras lenguas.
type Linea = { id: string; icono: string; texto: string; boton?: { texto: string; hacer: () => void } };

export function ParaHoy({ misiones }: { misiones: MisionesEstado }) {
  const { city } = useContext(CiudadCtx);
  const [d, setD] = useState<{ concurso: ConcursoEstado | null; mercado: MercadoEstado | null; reuniones: ReunionesEstado | null; ayuda: AyudaEstado | null; muro: MuroEstado | null; tesoro: TesoroEstado | null; recado: { estado: RecadoEstado } | null; racha: RachaVista | null; capitulos: CapitulosVista | null; obras: ObrasEstado | null; banquetes: BanquetesEstado | null; regalos: RegalosEstado | null; barrioObras: ObrasBarrioEstado | null; taller: TallerEstado | null; arca: ArcaEstado | null; invitar: InvitarEstado | null; mentores: MentoresEstado | null; dichos: DichosEstado | null } | null>(null);
  useEffect(() => {
    let vivo = true;
    void Promise.all([
      traer<ConcursoEstado>("/concurso"),
      traer<MercadoEstado>("/mercado"),
      traer<ReunionesEstado>("/reuniones"),
      traer<AyudaEstado>("/ayuda"),
      traer<MuroEstado>("/muro"),
      traer<TesoroEstado>("/tesoro"),
      traer<{ estado: RecadoEstado }>("/recado"),
      traer<RachaVista>("/racha"),
      traer<{ vista: CapitulosVista | null }>("/capitulos"),
      traer<ObrasEstado>("/casa/obras"),
      traer<BanquetesEstado>("/banquetes"),
      traer<RegalosEstado>("/regalos"),
      traer<ObrasBarrioEstado>("/barrio/obras"),
      traer<TallerEstado>("/taller"),
      traer<ArcaEstado>("/arca"),
      traer<InvitarEstado>("/invitar"),
      traer<MentoresEstado>("/mentores"),
      traer<DichosEstado>("/dichos"),
    ]).then(([concurso, mercado, reuniones, ayuda, muro, tesoro, recado, racha, capitulos, obras, banquetes, regalos, barrioObras, taller, arca, invitar, mentores, dichos]) => {
      if (!vivo) return;
      setD({ concurso, mercado, reuniones, ayuda, muro, tesoro, recado, racha, capitulos: capitulos?.vista ?? null, obras, banquetes, regalos, barrioObras, taller, arca, invitar, mentores, dichos });
      // si terminó una obra, la ciudad la dibuja ya (la ven los vecinos)
      if (obras?.terminada) city?.alObras(obras.hechas, obras.estrellas.estrellas, obras.gozo);
    });
    return () => {
      vivo = false;
    };
  }, []);
  // el examen de rango que falta (para el turno, para el cargo o el repaso de la temporada)
  const rango = useRangoFalta();
  if (!d) return null;
  const abrir = (m: Parameters<typeof gameStore.push>[0]) => {
    gameStore.close();
    gameStore.push(m);
  };
  const lineas: Linea[] = [];
  // la racha de servicio va primero: es lo que se pierde si no se sirve hoy
  if (d.racha) lineas.push(...lineasDeRacha(d.racha).filter((l) => l.id === "racha"));
  // el examen de rango que falta: se da por partes en el aula del camino
  if (rango?.falta) lineas.push({ id: "rango", icono: "🎖️", texto: rango.falta.texto, boton: { texto: "Al aula", hacer: () => irAlAulaDeRango(rango) } });
  // el año de Jerusalén (shared/anio.ts): lo que se celebra hoy y la estación (con la lluvia)
  {
    const dj = diaEnJerusalen();
    const verCalendario = { texto: "Ver", hacer: () => abrir({ kind: "calendario" }) };
    for (const a of dj.eventos.slice(0, 2)) {
      const h = a.evento.hora;
      lineas.push({
        id: `evento-${a.evento.id}`,
        icono: a.evento.icono,
        texto: h
          ? `Hoy: ${a.evento.corto} · ${h.titulo}, de ${h.desde - 12} a ${h.hasta - 12} de la noche: ×${h.merito.toLocaleString("es-419")}`
          : a.de > 1
            ? `Hoy: ${a.evento.corto} (día ${a.dia} de ${a.de})`
            : `Hoy: ${a.evento.corto}`,
        boton: verCalendario,
      });
    }
    const semilla = dj.estacion.cultivo ? { trigo: "el trigo", cebada: "la cebada", olivo: "los olivos" }[dj.estacion.cultivo] : null;
    // (una lista con « · » se traduce pieza por pieza; con la fecha delante, «22 de Tebet» se traduciría como «3 de 5»)
    const piezas = [dj.estacion.nombre];
    if (dj.llueve) piezas.push("Hoy llueve: lo sembrado hoy queda regado");
    else if (mananaEnJerusalen(dj).llueve) piezas.push("Mañana llueve: lo que siembres mañana queda regado");
    if (semilla) piezas.push(`Crece más rápido ${semilla}`);
    piezas.push(dj.hebreo.texto);
    lineas.push({
      id: "estacion",
      icono: dj.llueve ? "🌧️" : dj.estacion.icono,
      texto: piezas.join(" · "),
      boton: { texto: "Calendario", hacer: () => abrir({ kind: "calendario" }) },
    });
  }
  // la historia de la temporada: la fiesta final (se anuncia desde el capítulo 3) y la meta de la ciudad de esta semana
  const hv = d.capitulos;
  const arco = hv ? arcoDeTemporada(hv.temporada) : null;
  if (hv && arco) {
    const f = hv.fiesta;
    const irPlaza = city ? { texto: "Ir", hacer: () => (gameStore.close(), city.irA("plaza")) } : { texto: "Ver", hacer: () => abrir({ kind: "capitulos" }) };
    if (f.momento === "vivo" && !f.yo.enVivo) lineas.push({ id: "fiesta", icono: arco.fiesta.icono, texto: `¡Es la gran alabanza en la plaza! Ve y da gracias (+${arco.fiesta.premio.vivo} de gozo más)`, boton: irPlaza });
    else if (f.momento === "fiesta" && !f.yo.fui) lineas.push({ id: "fiesta", icono: arco.fiesta.icono, texto: `¡Hoy es ${arco.fiesta.titulo.toLowerCase()}! Ve a la plaza y da gracias con toda la ciudad`, boton: irPlaza });
    else if ((f.momento === "fiesta" || f.momento === "vivo") && f.yo.fui)
      lineas.push({
        id: "fiesta",
        icono: arco.fiesta.icono,
        texto: f.momento === "fiesta" && !f.yo.enVivo
          ? `Diste gracias en la fiesta ✓ La gran alabanza: el ${fechaEnPalabras(f.vivo.dia)} a las ${horaEnPalabras(f.vivo.desde)} (hora de Texas)`
          : `Diste gracias en la fiesta ✓ Vecinos que ya dieron gracias: ${f.participantes}`,
      });
    else if (f.momento === "antes" && (hv.hoy?.n ?? 0) >= 3)
      lineas.push({ id: "fiesta", icono: arco.fiesta.icono, texto: `Del ${fechaEnPalabras(f.desde)} al ${fechaEnPalabras(f.hasta)}: ${arco.fiesta.titulo.toLowerCase()} en la plaza, con toda la ciudad`, boton: { texto: "Ver", hacer: () => abrir({ kind: "capitulos" }) } });
    const cv = hv.hoy ? hv.capitulos.find((c) => c.n === hv.hoy!.n) : null;
    const cap = cv ? arco.capitulos.find((c) => c.n === cv.n) : null;
    if (cv && cap) {
      const de = arco.capitulos.length, unidades = cap.unidad[1], quedan = hv.hoy!.diasRestantes;
      const van = cv.puntos.toLocaleString("es"), meta = cv.meta?.toLocaleString("es");
      lineas.push({
        id: "capitulo",
        icono: cap.icono,
        texto: !meta
          ? `Capítulo ${cap.n} de ${de}, «${cap.titulo}»: ¡ayuda a empezar! Cada deber que cumplas cuenta.`
          : cv.premiado
            ? `Capítulo ${cap.n} de ${de}, «${cap.titulo}»: ¡la ciudad cumplió! (${van} de ${meta} ${unidades}; tú: ${cv.mios}, premio recibido ✓)`
            : cv.cumplido
              ? `Capítulo ${cap.n} de ${de}, «${cap.titulo}»: ¡la ciudad cumplió! (${van} de ${meta} ${unidades}; tú: ${cv.mios})`
              : quedan === 1
                ? `Capítulo ${cap.n} de ${de}, «${cap.titulo}»: la ciudad lleva ${van} de ${meta} ${unidades} (tú: ${cv.mios}). ¡Último día!`
                : `Capítulo ${cap.n} de ${de}, «${cap.titulo}»: la ciudad lleva ${van} de ${meta} ${unidades} (tú: ${cv.mios}). Quedan ${quedan} días.`,
        boton: { texto: "Ver", hacer: () => abrir({ kind: "capitulos" }) },
      });
    }
  }
  const hechos = misiones.encargos.filter((e) => e.hecho).length;
  if (hechos < misiones.encargos.length) lineas.push({ id: "encargos", icono: "🎯", texto: `Encargos de hoy: ${hechos} de ${misiones.encargos.length} (abajo los ves)` });
  // el concurso de la semana
  const c = d.concurso;
  if (c && !c.mio) lineas.push({ id: "concurso", icono: "🏅", texto: "El concurso bíblico de esta semana te espera", boton: { texto: "Hacerlo", hacer: () => abrir({ kind: "concurso" }) } });
  else if (c?.mio && !c.mio.terminado) lineas.push({ id: "concurso", icono: "🏅", texto: `Sigue tu concurso: vas en la pregunta ${c.mio.respondidas + 1} de ${CONCURSO_PREGUNTAS}`, boton: { texto: "Seguir", hacer: () => abrir({ kind: "concurso" }) } });
  // el huerto y el horno (en tu casa)
  const m = d.mercado;
  const irCasa = city ? { texto: "Ir a tu casa", hacer: () => abrir({ kind: "casa" }) } : undefined;
  // el huerto de la casa (shared/huerto.ts): se sale a él por la puerta del huerto
  const irHuerto = city ? { texto: "Ir al huerto", hacer: () => (gameStore.close(), window.dispatchEvent(new Event("jer-huerto"))) } : undefined;
  if (m) {
    const listas = m.huerto.filter((p) => p.listo).length;
    const vacias = m.huerto.filter((p) => !p.semilla).length;
    const aves = m.huerto.filter((p) => p.aves).length;
    const semillas = Object.values(m.semillas).reduce((a, b) => a + b, 0);
    const lab = m.labranza;
    const gavillas = lab ? lab.gavillas.harina + lab.gavillas.aceite : 0;
    if (gavillas) lineas.push({ id: "gavillas", icono: "🧺", texto: `Tienes ${gavillas} ${gavillas === 1 ? "gavilla segada" : "gavillas segadas"} en el huerto: llévalas al granero`, boton: irHuerto });
    if (aves) lineas.push({ id: "aves", icono: "🐦", texto: `Llegaron aves a ${aves === 1 ? "un surco" : `${aves} surcos`} de tu huerto: ¡espántalas!`, boton: irHuerto });
    if (listas) lineas.push({ id: "huerto", icono: "🌾", texto: `${listas === 1 ? "Un surco de tu huerto está listo" : `${listas} surcos de tu huerto están listos`} para segar`, boton: irHuerto });
    else if (vacias && semillas) lineas.push({ id: "huerto", icono: "🌱", texto: "Tienes semillas y surcos vacíos: ara y siembra en tu huerto", boton: irHuerto });
    if (lab && lab.misiones.length && !lab.todas) {
      const hechas = lab.misiones.filter((x) => x.cumplida).length;
      lineas.push({ id: "tareas-huerto", icono: "🌿", texto: `Tareas del huerto de hoy: ${hechas} de ${lab.misiones.length} (${lab.misiones.filter((x) => !x.cumplida).map((x) => x.titulo.toLowerCase()).join(" · ")})`, boton: irHuerto });
    }
    if (m.horno && m.horno.faltan <= 0) lineas.push({ id: "horno", icono: "🫓", texto: "Tu horno está listo: saca lo preparado", boton: irCasa });
    else if (m.preparadas.tortas + m.preparadas.aceitePuro > 0) lineas.push({ id: "horno", icono: "🫓", texto: "Tienes ofrendas preparadas para llevar al templo", boton: irCasa });
  }
  // las obras de tu casa (shared/obras.ts): la que se está haciendo o la que ya alcanza con tu gozo
  const o = d.obras;
  if (o) {
    const irObras = { texto: "Ver", hacer: () => abrir({ kind: "casa", pestana: "obras" }) };
    const enObra = o.curso ? obra(o.curso.id) : null;
    if (o.terminada) {
      const t = obra(o.terminada);
      if (t) lineas.push({ id: "obra", icono: t.icono, texto: `¡Terminaron tu obra: ${t.nombre.toLowerCase()}! Tus vecinos ya la ven`, boton: irObras });
    } else if (enObra && o.curso) {
      const min = Math.ceil(o.curso.faltan / 60);
      lineas.push({ id: "obra", icono: "🔨", texto: `Los obreros trabajan en ${enObra.nombre.toLowerCase()}: ${min >= 60 ? `faltan ${Math.floor(min / 60)} h ${min % 60} min` : `faltan ${min} min`}`, boton: irObras });
    } else {
      const alcanza = OBRAS.find((x) => {
        const v = o.obras.find((y) => y.id === x.id);
        const c = costoDeObra(x);
        return v?.estado === "se-puede" && o.gozo >= c.gozo && o.harina >= c.harina && o.aceite >= c.aceite;
      });
      if (alcanza) lineas.push({ id: "obra", icono: "🧱", texto: `Con tu gozo ya puedes edificar en tu casa: ${alcanza.nombre.toLowerCase()} (${alcanza.gozo})`, boton: irObras });
    }
  }
  // el taller (shared/taller.ts): el artesano, las ovejas y el telar
  const tl = d.taller;
  if (tl) {
    const irArtesano = { texto: "Ver", hacer: () => abrir({ kind: "mercado", tab: "taller" }) };
    const irOficios = city ? { texto: "Ver", hacer: () => abrir({ kind: "casa", pestana: "oficios" }) } : undefined;
    const pieza = tl.terminada ? articulo(tl.terminada) : tl.artesano ? articulo(tl.artesano.pieza) : null;
    const nombre = pieza ? pieza.nombre.charAt(0).toLowerCase() + pieza.nombre.slice(1) : "";
    if (tl.terminada && pieza) lineas.push({ id: "artesano", icono: "✨", texto: `¡El artesano terminó tu pieza fina: ${nombre}!`, boton: irArtesano });
    else if (tl.artesano && pieza) {
      const min = Math.max(1, Math.ceil(tl.artesano.faltan / 60));
      lineas.push({ id: "artesano", icono: "🛠️", texto: `El artesano hace tu ${nombre}: ${min >= 60 ? `faltan ${Math.floor(min / 60)} h ${min % 60} min` : `faltan ${min} min`}`, boton: irArtesano });
    }
    if (tl.redil.lista >= Math.max(1, tl.redil.ovejas)) lineas.push({ id: "lana", icono: "✂️", texto: `Tus ovejas tienen ${tl.redil.lista} de lana: trasquílalas`, boton: irOficios });
    if (tl.tejido) lineas.push({ id: "telar", icono: "🧶", texto: `Tu telar terminó: ${TELAR[tl.tejido].nombre.toLowerCase()}`, boton: irOficios });
    else if (tl.tieneTelar && !tl.telar && tl.lana >= 2) lineas.push({ id: "telar", icono: "🧶", texto: `Tienes ${tl.lana} de lana: teje en el telar de tu casa`, boton: irOficios });
  }
  // el arca de Joás de la ciudad (shared/arca.ts)
  const ar = d.arca;
  if (ar) {
    const irArca = city ? { texto: ar.llena ? "Ver" : "Dar", hacer: () => abrir({ kind: "arca" }) } : undefined;
    if (ar.llena) lineas.push({ id: "arca", icono: "🎉", texto: "¡La ciudad llenó el arca de Joás! Mira las lámparas de oro en la escalinata del templo", boton: irArca });
    else if (ar.quedaHoy > 0) lineas.push({ id: "arca", icono: "🪙", texto: `El arca de Joás: la ciudad lleva ${ar.aportado.toLocaleString("es-419")} de ${ar.meta.toLocaleString("es-419")} de gozo (${Math.min(100, Math.round((ar.aportado / Math.max(1, ar.meta)) * 100))} %)`, boton: irArca });
  }
  // los mentores (shared/mentores.ts): elegir uno, los pasos con el mío y los de mis aprendices
  const mt = d.mentores;
  const verMentores = { texto: "Ver", hacer: () => abrir({ kind: "mentores" }) };
  if (mt?.miMentor) {
    const m = mt.miMentor;
    lineas.push({
      id: "mentor",
      icono: "🎓",
      texto: !m.juntosHoy && m.enCiudad
        ? `Tu mentor ${m.nombre}: llevas ${m.hechos} de ${PASOS.length} pasos. Está en la ciudad: encuéntrense y aprende un dicho`
        : `Tu mentor ${m.nombre}: llevas ${m.hechos} de ${PASOS.length} pasos`,
      boton: verMentores,
    });
  } else if (mt?.yo.puedeElegir) lineas.push({ id: "mentor", icono: "🎓", texto: "Elige un mentor que te acompañe en tus primeros días: cada paso les da gozo a los dos", boton: { texto: "Elegir", hacer: () => abrir({ kind: "mentores" }) } });
  for (const a of (mt?.aprendices ?? []).slice(0, 2)) {
    lineas.push({ id: `aprendiz-${a.userId}`, icono: "🎓", texto: a.enLinea ? `Tu aprendiz ${a.nombre} lleva ${a.hechos} de ${PASOS.length} pasos · está en línea` : `Tu aprendiz ${a.nombre} lleva ${a.hechos} de ${PASOS.length} pasos`, boton: verMentores });
  }
  // el dicho de hoy de los ancianos de la puerta (shared/dichos.ts)
  if (d.dichos && !d.dichos.escuchado)
    lineas.push({
      id: "dicho",
      icono: "🧓",
      texto: `El dicho de hoy de los ancianos de la puerta: ${d.dichos.hoy.tema}. Siéntate a escucharlo (+${GOZO_DICHO} de gozo · llevas ${d.dichos.tengo.length} de ${d.dichos.total})`,
      boton: city ? { texto: "Ir", hacer: () => (gameStore.close(), city.irA("puerta")) } : undefined,
    });
  // los amigos invitados (shared/invitar.ts)
  const iv = d.invitar;
  if (iv?.meInvito && !iv.meInvito.premiado) lineas.push({ id: "invitado", icono: "🤝", texto: `Te invitó ${iv.meInvito.nombre}: llevas ${iv.meInvito.dias} de ${INVITAR.dias} días; al completarlos, los dos ganan gozo` });
  for (const x of (iv?.invitados ?? []).filter((y) => !y.premiado && y.dias > 0).slice(0, 2)) {
    lineas.push({ id: `invitado-${x.nombre}`, icono: "🤝", texto: `Invitaste a ${x.nombre}: lleva ${x.dias} de ${INVITAR.dias} días en Jerusalén` });
  }
  // los banquetes de ahora en mi barrio (shared/banquete.ts) y el mío
  const bq = d.banquetes;
  if (bq?.mio && bq.mio.faltan > 0) {
    lineas.push({ id: "banquete-mio", icono: "🍞", texto: `Tu banquete está abierto: ${bq.mio.invitados} ${bq.mio.invitados === 1 ? "vecino se sentó" : "vecinos se sentaron"} a tu mesa`, boton: city ? { texto: "Ver", hacer: () => abrir({ kind: "casa", pestana: "vecinos" }) } : undefined });
  }
  for (const b of (bq?.activos ?? []).filter((x) => !x.mio && !x.sentado && x.faltan > 0 && x.barrio === d.barrioObras?.barrio).slice(0, 2)) {
    lineas.push({
      id: `banquete-${b.id}`,
      icono: "🍞",
      texto: `${b.anfitrion} tiene un banquete en su casa: siéntate a su mesa (+2 de gozo)`,
      boton: city ? { texto: "Ir", hacer: () => (gameStore.close(), city.irACasaDe(b.barrio, b.parcela)) } : undefined,
    });
  }
  // los regalos nuevos (shared/regalos.ts)
  if (d.regalos?.nuevos) {
    const n = d.regalos.nuevos;
    lineas.push({ id: "regalos", icono: "🎁", texto: n === 1 ? `${d.regalos.recibidos.find((g) => g.nuevo)?.de ?? "Un vecino"} te mandó un regalo` : `Te mandaron ${n} regalos`, boton: { texto: "Ver", hacer: () => abrir({ kind: "casa", pestana: "vecinos" }) } });
  }
  // la obra del barrio de ahora (shared/barrio-obras.ts)
  const ob = d.barrioObras?.actual ? obraBarrio(d.barrioObras.actual.id) : null;
  if (ob && d.barrioObras?.actual) {
    const a = d.barrioObras.actual;
    lineas.push({ id: "obra-barrio", icono: ob.icono, texto: `La obra del barrio: ${ob.nombre.toLowerCase()}, ${a.aportado} de ${a.meta} de gozo entre todos`, boton: { texto: "Dar", hacer: () => abrir({ kind: "barrio", pestana: "obras" }) } });
  }
  // las reuniones de ahora
  for (const r of (d.reuniones?.activas ?? []).filter((x) => !x.yaFui && x.faltan > 0).slice(0, 2)) {
    lineas.push({
      id: `reunion-${r.id}`,
      icono: "📖",
      texto: `${r.anfitrion} enseña «${r.titulo}» en su casa ahora`,
      boton: city ? { texto: "Ir", hacer: () => (gameStore.close(), city.irACasaDe(r.barrio, r.parcela)) } : undefined,
    });
  }
  // el recado del día en la calle de los siervos
  const rc = d.recado?.estado;
  if (rc && !rc.hecho) {
    const toca = personajeCiudad(rc.recado.cadena[rc.paso]);
    if (toca)
      lineas.push({
        id: "recado",
        icono: "📜",
        texto: rc.paso === 0 ? `${toca.nombre} tiene un recado para ti: «${rc.recado.titulo}»` : `Lleva ${rc.recado.lleva[rc.paso - 1]} a ${toca.nombre} (paso ${rc.paso + 1} de 3)`,
        boton: city
          ? {
              texto: "Ir",
              hacer: () => {
                gameStore.close();
                setTimeout(() => city.irAPersonaje(toca.id), 60);
              },
            }
          : undefined,
      });
  }
  // los pedidos del barrio
  const pedidos = d.ayuda?.pedidos.length ?? 0;
  if (pedidos) lineas.push({ id: "ayuda", icono: "🤲", texto: `${pedidos === 1 ? "Un vecino pide" : `${pedidos} vecinos piden`} ayuda para su ofrenda`, boton: city ? { texto: "Ver", hacer: () => abrir({ kind: "anuncios" }) } : undefined });
  // la provisión del tesoro (para los que empiezan)
  if (d.tesoro?.provision.puede) lineas.push({ id: "provision", icono: "🏛️", texto: `El tesoro del templo tiene tu provisión de hoy: +${d.tesoro.provision.gozo} de gozo`, boton: { texto: "Recibir", hacer: () => abrir({ kind: "tesoro" }) } });
  // el muro de todos
  const w = d.muro;
  if (w && w.construidos < w.tramos) lineas.push({ id: "muro", icono: "🧱", texto: `El muro caído: tramo ${w.construidos + 1} de ${w.tramos}, ${w.progreso} de ${w.meta} piedras (tus piedras: ${w.mias}). Cada deber pone una.` });
  // y lo que espera mañana
  if (d.racha) lineas.push(...lineasDeRacha(d.racha).filter((l) => l.id === "manana"));
  if (!lineas.length) return null;
  return (
    <section className="tpl-carta tpl-oro space-y-1.5 p-3" data-testid="para-hoy">
      <p className="font-black">Para hoy en Jerusalén</p>
      <ul className="space-y-1">
        {lineas.map((l) => (
          <li key={l.id} className="flex items-center gap-2 text-[13px]" data-testid={`para-hoy-${l.id}`}>
            <span className="w-5 shrink-0 text-center"><Ico e={l.icono ?? ""} /></span>
            <span className="min-w-0 flex-1">{l.texto}</span>
            {l.boton && (
              <Button size="sm" variant="secondary" className="h-auto min-h-9 max-w-[45%] shrink-0 whitespace-normal py-1 leading-tight sm:max-w-none" onClick={l.boton.hacer}>
                {l.boton.texto}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
