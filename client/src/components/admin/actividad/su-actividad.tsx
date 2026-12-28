// En la ventana de una persona: cuánto tiempo estuvo en los últimos 30 días, en qué partes y cada visita suya, con la hora en
// que entró, la hora en que salió y desde qué aparato. Va debajo de «Cuándo viene».
import { useState } from "react";
import { ChevronDown, Timer } from "lucide-react";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { deHoraAHora, desdeLas, partesEnOrden, sueleVenir, type ActividadPersona, type VisitaPersona } from "@shared/actividad";
import { horaEnPalabras, masDias } from "@shared/admin-resumen";
import { nombreDeParte, tiempoDe } from "@shared/ratos";
import { Barras } from "../inicio/barras";
import "../inicio/inicio.css";
import { diaEscrito } from "../miembros/piezas-miembros";
import { DesdeAparato, DondeEstuvo } from "./piezas-actividad";

const DE_A = 6;
const elDia = (dia: string, hoy: string) => (dia === hoy ? "Hoy" : dia === masDias(hoy, -1) ? "Ayer" : diaEscrito(dia, { weekday: "long", day: "numeric", month: "long" }));

const MINUTO = 60_000;
/** Una visita sin segundos: o fue un momento, o la página de esa persona (de antes de medirlo) no avisa cuánto estuvo. */
function sinTiempo(v: VisitaPersona, sigue: boolean): string {
  const [empezo, ultima] = [Date.parse(v.empezo), Date.parse(v.ultima)];
  if (sigue) return Date.now() - empezo < 2 * MINUTO ? "Acaba de entrar" : "Sin tiempo medido";
  return ultima - empezo < MINUTO && v.paginas === 1 ? "Solo pasó un momento" : "Sin tiempo medido";
}

export function SuActividad({ a }: { a: ActividadPersona }) {
  const [cuantas, setCuantas] = useState(DE_A);
  const { mes } = a;
  const suele = sueleVenir(a.horas);
  if (!a.visitas.length) {
    return (
      <section className="ps-tarjeta" data-testid="su-actividad">
        <TituloCuenta icono={Timer}>Su actividad</TituloCuenta>
        <p className="text-sm text-muted-foreground">{`Todavía no hay tiempo medido de esta persona.${a.mideDesde ? ` Se mide desde el ${diaEscrito(a.mideDesde)}.` : ""}`}</p>
      </section>
    );
  }
  const cifras = [
    { texto: "En total", valor: mes.segundos ? tiempoDe(mes.segundos) : "—" },
    { texto: "Cada visita", valor: mes.segundos ? tiempoDe(mes.segundos / mes.visitas) : "—" },
    { texto: mes.visitas === 1 ? "Visita" : "Visitas", valor: String(mes.visitas) },
    { texto: mes.dias === 1 ? "Día" : "Días", valor: String(mes.dias) },
  ];
  // las visitas de un mismo día van juntas, con lo que suman
  const dias: { dia: string; visitas: VisitaPersona[] }[] = [];
  for (const v of a.visitas.slice(0, cuantas)) {
    if (dias.at(-1)?.dia === v.dia) dias.at(-1)!.visitas.push(v);
    else dias.push({ dia: v.dia, visitas: [v] });
  }
  return (
    <>
      <section className="ps-tarjeta" data-testid="su-actividad">
        <TituloCuenta icono={Timer} nota={a.mideDesde && a.mideDesde > masDias(a.hoy, -29) ? `Desde el ${diaEscrito(a.mideDesde)}` : "Últimos 30 días"}>Su actividad</TituloCuenta>
        {a.ahora && <p className="ra-viva"><i aria-hidden="true" />{`Está en la página ahora: ${nombreDeParte(a.ahora)}`}</p>}
        <dl className="ra-cifras">{cifras.map((c) => <div key={c.texto}><dt>{c.texto}</dt><dd>{c.valor}</dd></div>)}</dl>
        {(a.lugar || suele) && (
          <ul className="ra-dichos">
            {a.lugar && a.lugar.de > 1 && <li>{a.lugar.puesto === 1 ? `Es quien más tiempo ha estado, de ${a.lugar.de} personas.` : `Va en el lugar ${a.lugar.puesto} por tiempo, de ${a.lugar.de} personas.`}</li>}
            {suele && <li>{`Casi siempre está entre ${horaEnPalabras(suele.de)} y ${horaEnPalabras(suele.a)}`}</li>}
          </ul>
        )}
        {mes.segundos > 0 && (
          <>
            <h4 className="ra-sub">En qué partes</h4>
            <Barras filas={partesEnOrden(mes.partes).map(([p, s]) => ({ nombre: nombreDeParte(p), n: s }))} de={mes.segundos} corta={5} cifra={tiempoDe} />
          </>
        )}
      </section>
      <section className="ps-tarjeta" data-testid="sus-visitas">
        <TituloCuenta icono={Timer} nota="Hora de Texas">Cada visita</TituloCuenta>
        {dias.map(({ dia, visitas }) => (
          <div key={dia} className="ra-dia">
            <h4><span>{elDia(dia, a.hoy)}</span>{visitas.length > 1 && a.porDia[dia] > 0 && <b>{`${tiempoDe(a.porDia[dia])} en el día`}</b>}</h4>
            <ol>
              {visitas.map((v) => {
                const sigue = !!a.ahora && v === a.visitas[0];
                return (
                  <li key={v.id} data-testid={`visita-${v.id}`}>
                    <p><b>{sigue ? `${desdeLas(v.empezo).replace(/^d/, "D")}, y sigue` : deHoraAHora(v.empezo, v.ultima)}</b><b>{v.segundos ? tiempoDe(v.segundos) : "—"}</b></p>
                    <p className="ra-donde">{v.segundos ? <DondeEstuvo partes={v.partes} /> : <span>{sinTiempo(v, sigue)}</span>}{v.aparatos.map((x) => <DesdeAparato key={x} a={x} />)}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        {a.visitas.length > cuantas && <button type="button" className="mi-mas" onClick={() => setCuantas((c) => c + 20)} data-testid="visitas-mas">{`Ver ${Math.min(20, a.visitas.length - cuantas)} más`} <ChevronDown aria-hidden="true" /></button>}
      </section>
    </>
  );
}
