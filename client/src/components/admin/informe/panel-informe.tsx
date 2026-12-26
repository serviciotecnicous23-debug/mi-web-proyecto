// Los reportes: lo que pasó en un mes, en un año o entre dos fechas, parte por parte y comparado con el periodo de antes.
// Arriba, lo mismo en palabras, para mandarlo por WhatsApp (sin el dinero), imprimirlo o llevárselo a Excel.
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Award, BarChart3, BookOpen, BookOpenCheck, CalendarCheck, CalendarDays, CircleDollarSign, Clock, ExternalLink, Eye, FileSpreadsheet, GraduationCap, HandCoins, HandHeart, Loader2,
  MessageSquare, Printer, ReceiptText, RefreshCw, Share2, Sparkles, UserPlus, Users, Video, type LucideIcon,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { cambioDe, type Tramo } from "@shared/admin-resumen";
import {
  NOMBRE_GRANO, PLAZOS, SECCIONES, cifraDe, conCuales, enFrase, enPalabras, fechasDe, leerFechas, nombreDeFechas, textoParaCompartir,
  type DefMedida, type Fechas, type Informe, type Plazo, type SeccionId,
} from "@shared/informe";
import { diaDeLaSede } from "@shared/visitas";
import { Campo, Cargando, Linea } from "../campos";
import { Barras } from "../inicio/barras";
import { ChipCambio } from "../inicio/cifras";
import { GraficoTramos } from "../inicio/grafico-tramos";
import { guardarArchivo, leer, pedir } from "../miembros/api-miembros";
import "../inicio/inicio.css";
import "../personas-piezas";
import { HojaInforme } from "./hoja-informe";
import "./informe.css";
import { Reuniones } from "./reuniones";

const DE_SECCION: Record<SeccionId, { icono: LucideIcon; enlaces: { href: string; texto: string; archivo?: true }[] }> = {
  personas: { icono: Users, enlaces: [{ href: "/admin?tab=users", texto: "Ver a las personas" }] },
  academia: { icono: GraduationCap, enlaces: [
    { href: "/admin/academia", texto: "Abrir la academia" },
    { href: "/api/academia/direccion/exportar/alumnos.csv", texto: "Alumnos (CSV)", archivo: true },
    { href: "/api/academia/direccion/exportar/avance.csv", texto: "Avance (CSV)", archivo: true },
    { href: "/api/academia/direccion/exportar/materias.csv", texto: "Materias (CSV)", archivo: true },
  ] },
  cursos: { icono: BookOpen, enlaces: [{ href: "/admin?tab=courses", texto: "Ver los cursos" }] },
  comunidad: { icono: HandHeart, enlaces: [{ href: "/admin?tab=events", texto: "Ver los eventos" }, { href: "/admin?tab=posts", texto: "Ver lo que publican" }] },
  "en-vivo": { icono: Video, enlaces: [{ href: "/admin?tab=live", texto: "Abrir En vivo" }] },
  ofrendas: { icono: HandCoins, enlaces: [{ href: "/finanzas", texto: "Abrir Finanzas" }] },
};
const DE_MEDIDA: Record<string, LucideIcon> = {
  cuentas: UserPlus, participaron: Users, visitas: Eye, inscritos: GraduationCap, lecciones: BookOpenCheck, aprobadas: Award, certificados: Award, pidieron: UserPlus, terminaron: GraduationCap,
  asistencias: CalendarCheck, comunidad: MessageSquare, oracion: HandHeart, respondidas: Sparkles, capitulos: BookOpen, iran: CalendarDays, salas: Video, conectados: Users, minutos: Clock,
  dinero: CircleDollarSign, cuantas: ReceiptText,
};
const conMayuscula = (x: string) => x.replace(/^./, (y) => y.toUpperCase());

const f = (dia: string, o: Intl.DateTimeFormatOptions) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...o, timeZone: "UTC" });
const enLargo = (t: Tramo, i: Informe) => (i.grano === "dia" ? (t.inicio === i.hoy ? "hoy" : f(t.inicio, { weekday: "long", day: "numeric", month: "long" })) : nombreDeFechas({ desde: t.inicio, hasta: t.fin }));
const enCorto = (t: Tramo, i: Informe) => (i.grano === "mes" ? f(t.inicio, { month: "short", ...(i.tramos.length > 12 ? { year: "2-digit" } : {}) }) : t.fin === i.hoy ? (i.grano === "dia" ? "hoy" : "esta semana") : f(t.inicio, { day: "numeric", month: "short" }));

function Parte({ i, id }: { i: Informe; id: SeccionId }) {
  const s = SECCIONES.find((x) => x.id === id)!;
  const medidas = s.medidas as readonly DefMedida[];
  const [cual, setCual] = useState(medidas[0].id);
  const def = medidas.find((d) => d.id === cual)!;
  const serie = i.series[cual];
  const frase = enFrase(i.antes);
  const cambio = (d: DefMedida) => cambioDe(i.series[d.id].total, i.series[d.id].antes, frase, (n) => cifraDe(d, n));
  const listas = i.listas[id].filter((l) => l.filas.length > 0);
  return (
    <div className="space-y-3" data-testid={`informe-${id}`}>
      <div className="ig-tejas in-tejas" style={{ "--cuantas": medidas.length } as React.CSSProperties} role="group" aria-label="Qué ver en el gráfico">
        {medidas.map((d) => {
          const Icono = DE_MEDIDA[d.id] ?? BarChart3;
          return (
            <button key={d.id} type="button" className="ig-teja" aria-pressed={cual === d.id} onClick={() => setCual(d.id)} title={d.que} data-testid={`informe-medida-${d.id}`}>
              <span><Icono aria-hidden="true" />{d.texto}</span>
              <b>{cifraDe(d, i.series[d.id].total)}</b>
              <ChipCambio c={cambio(d)} />
            </button>
          );
        })}
      </div>
      <GraficoTramos
        key={`${cual}-${i.desde}-${i.hasta}`} id={cual} def={def} serie={serie} porCada={NOMBRE_GRANO[i.grano]}
        nombres={i.tramos.map((t) => enLargo(t, i))} ejes={i.tramos.map((t) => enCorto(t, i))}
        detalle={[cambio(def)?.largo ?? (cual === "visitas" && i.visitasDesde ? `Se cuentan desde el ${f(i.visitasDesde, { day: "numeric", month: "long" })}.` : ""), def.que].filter(Boolean).join(" ")}
        ahora={conMayuscula(nombreDeFechas(i))} antes={conMayuscula(nombreDeFechas(i.antes))}
      />
      {id === "ofrendas" && (i.sinConfirmar > 0 || i.otrasMonedas.length > 0) && (
        <div className="ps-tarjeta space-y-1 text-sm">
          {i.otrasMonedas.map((m) => <p key={m.moneda}>También entraron <b>{m.total.toLocaleString("es")} {m.moneda}</b>. No se suman a los dólares.</p>)}
          {i.sinConfirmar > 0 && <p>{i.sinConfirmar === 1 ? "Hay 1 ofrenda anunciada" : `Hay ${i.sinConfirmar} ofrendas anunciadas`} sin confirmar: aquí no cuenta{i.sinConfirmar === 1 ? "" : "n"}.</p>}
        </div>
      )}
      {listas.length > 0 && (
        <div className="in-listas">
          {listas.map((l) => (
            <section key={l.id} className="ps-tarjeta" data-testid={`lista-${l.id}`}>
              <h3>{l.titulo}</h3>
              <p>{l.que}</p>
              <Barras filas={l.filas} de={0} cifra={(n) => cifraDe(l, n)} />
            </section>
          ))}
        </div>
      )}
      {id === "en-vivo" && <Reuniones salas={i.salas} />}
      <div className="flex flex-wrap gap-2">
        {DE_SECCION[id].enlaces.map((e) => (e.archivo
          ? <a key={e.href} href={e.href} download className="ps-suave px-3.5!"><FileSpreadsheet aria-hidden="true" />{e.texto}</a>
          : <Link key={e.href} href={e.href} className="ps-suave px-3.5!"><ExternalLink aria-hidden="true" />{e.texto}</Link>))}
      </div>
    </div>
  );
}

export function PanelInforme() {
  const hoy = diaDeLaSede();
  const { toast } = useToast();
  const [plazo, setPlazo] = useState<Plazo>("mes");
  const [escritas, setEscritas] = useState<Fechas>(() => fechasDe("mes", hoy));
  const [seccion, setSeccion] = useState<SeccionId>("personas");
  const [bajando, setBajando] = useState(false);
  const fechas = plazo === "fechas" ? leerFechas(escritas.desde, escritas.hasta, hoy) : fechasDe(plazo, hoy);
  const enUrl = fechas ? `desde=${fechas.desde}&hasta=${fechas.hasta}` : "";
  const q = useQuery<Informe, Error>({
    queryKey: ["admin", "informe", enUrl], queryFn: () => leer(`/api/admin/informe?${enUrl}`), enabled: !!fechas, staleTime: 60_000, placeholderData: keepPreviousData,
  });
  const i = q.data;

  const elegir = (p: Plazo) => {
    // «Elegir fechas» empieza en las que ya se estaban viendo
    if (p === "fechas" && fechas) setEscritas(fechas);
    setPlazo(p);
  };
  const excel = async () => {
    setBajando(true);
    try {
      await guardarArchivo(await pedir("GET", `/api/admin/informe.xlsx?${enUrl}`), "reporte.xlsx");
    } catch (e) {
      toast({ title: "No se pudo descargar", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBajando(false);
    }
  };
  const compartir = async () => {
    if (!i) return;
    const text = textoParaCompartir(i);
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast({ title: "Resumen copiado", description: "Pégalo en WhatsApp o donde quieras. No lleva el dinero." });
      }
    } catch { /* cerró la hoja de compartir */ }
  };

  return (
    <section className="pa pa-sitio space-y-4" aria-label="Reportes" data-testid="panel-informe">
      <div className="mi-filtros mb-3!" role="group" aria-label="De qué fechas">
        {PLAZOS.map((p) => <button key={p.id} type="button" className="mi-filtro" data-puesto={plazo === p.id || undefined} aria-pressed={plazo === p.id} onClick={() => elegir(p.id)} data-testid={`plazo-${p.id}`}>{p.id === "fechas" && <CalendarDays aria-hidden="true" />}{p.texto}</button>)}
      </div>
      {plazo === "fechas" && (
        <div className="ps-tarjeta">
          <div className="ca-dos">
            <Campo id="informe-desde" nombre="Desde"><Linea id="informe-desde" tipo="date" valor={escritas.desde} alCambiar={(desde) => setEscritas((x) => ({ ...x, desde }))} testId="informe-desde" /></Campo>
            <Campo id="informe-hasta" nombre="Hasta"><Linea id="informe-hasta" tipo="date" valor={escritas.hasta} alCambiar={(hasta) => setEscritas((x) => ({ ...x, hasta }))} testId="informe-hasta" /></Campo>
          </div>
          {!fechas && <p className="mt-2 text-sm text-muted-foreground" role="status">Escribe las dos fechas, que no pasen de hoy.</p>}
        </div>
      )}

      {q.isError && !i ? (
        <div className="ps-tarjeta space-y-3 text-center" role="alert">
          <p className="text-sm">{q.error.message}</p>
          <button type="button" className="ps-suave mx-auto px-4!" onClick={() => void q.refetch()}><RefreshCw aria-hidden="true" />Probar otra vez</button>
        </div>
      ) : !i ? <Cargando que="el reporte" /> : (
        <div className="space-y-4 transition-opacity" style={{ opacity: q.isPlaceholderData ? 0.55 : 1 }} aria-busy={q.isPlaceholderData}>
          <section className="ps-tarjeta in-palabras" data-testid="informe-palabras">
            <h3>{conMayuscula(nombreDeFechas(i))}</h3>
            <ul>{enPalabras(i).map((x) => <li key={x}>{x}</li>)}</ul>
            <p>Se compara con {conCuales(i.antes)}.</p>
            <div className="ps-acciones mt-3">
              <button type="button" className="ps-accion" data-tono="whatsapp" onClick={() => void compartir()} data-testid="informe-compartir"><Share2 aria-hidden="true" />Compartir</button>
              <button type="button" className="ps-accion" onClick={() => window.print()} data-testid="informe-imprimir"><Printer aria-hidden="true" />Imprimir</button>
              <button type="button" className="ps-accion" disabled={bajando || !fechas} onClick={() => void excel()} data-testid="informe-excel">{bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileSpreadsheet aria-hidden="true" />}Excel</button>
            </div>
          </section>
          <div className="mi-filtros mb-2!" role="group" aria-label="Qué parte">
            {SECCIONES.map((s) => {
              const Icono = DE_SECCION[s.id].icono;
              return <button key={s.id} type="button" className="mi-filtro" data-puesto={seccion === s.id || undefined} aria-pressed={seccion === s.id} onClick={() => setSeccion(s.id)} data-testid={`parte-${s.id}`}><Icono aria-hidden="true" />{s.texto}</button>;
            })}
          </div>
          <Parte key={seccion} i={i} id={seccion} />
          <section className="ps-tarjeta" data-testid="informe-totales">
            <h3 className="mb-1.5 text-base font-bold">Lo que hay hoy en total</h3>
            <ul className="in-totales">{i.totales.map((t) => <li key={t.nombre}><span>{t.nombre}</span><b>{t.n.toLocaleString("es")}</b></li>)}</ul>
          </section>
          <HojaInforme i={i} />
        </div>
      )}
    </section>
  );
}
