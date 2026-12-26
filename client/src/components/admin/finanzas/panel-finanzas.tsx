// Las finanzas: lo que entró, lo que salió y lo que queda en las fechas que uno elija; cada movimiento se abre para
// corregirlo, confirmarlo, borrarlo o sacar la constancia de quien dio. Lo que se paga cada mes va en «Suscripciones».
import { useCallback, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, BellRing, CheckCheck, ChevronDown, ChevronRight, FileSpreadsheet, HandCoins, Loader2, PencilLine, Printer, ReceiptText, RefreshCw, Repeat, Search, Trash2, TriangleAlert, Wallet, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useConfirmar } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { cambioDe, masDias } from "@shared/admin-resumen";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { ENTRO, SALIO, enMoneda, nombreForma, nombreTipo, type Constancia, type Finanzas, type Movimiento } from "@shared/finanzas";
import { NOMBRE_GRANO, cifraDe, enFrase, nombreDeFechas, type Fechas } from "@shared/informe";
import { CADA, diaDePago, type Suscripcion } from "@shared/suscripciones";
import { diaDeLaSede } from "@shared/visitas";
import { Cargando, Vacio } from "../campos";
import { conMayuscula, ejeDeTramos, enFecha, nombresDeTramos, useFechas } from "../informe/elegir-fechas";
import { Barras } from "../inicio/barras";
import { ChipCambio } from "../inicio/cifras";
import { GraficoTramos } from "../inicio/grafico-tramos";
import "../inicio/inicio.css";
import { guardarArchivo, leer, pedir } from "../miembros/api-miembros";
import "../personas-piezas";
import "../informe/informe.css";
import { useFinanzas, useMovimientos } from "./api-finanzas";
import "./finanzas.css";
import { HojaConstancia } from "./hoja-constancia";
import { Suscripciones } from "./suscripciones";
import { VentanaMovimiento, diaCorto, type Abrir, type Guardado } from "./ventana-movimiento";

type Cuales = "todo" | "entrada" | "gasto" | "sin-confirmar";
const MUESTRA = 25;
/** Lo que hay que saber de lo que se acaba de guardar y no se ve en estas fechas. */
type Aviso = { /** Las fechas que se estaban mirando: al cambiarlas, el aviso se va. */ enUrl: string; ojo?: true; titulo: string; texto: string; mes: Fechas; abrir: string };

const bajarA = (id: string, espera = 60) => window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" }), espera);
/** «noviembre», «del 1 al 25 de diciembre»: el año solo se dice si no es este. */
const enCuales = (f: Fechas) => nombreDeFechas(f).replace(` de ${diaDeLaSede().slice(0, 4)}`, "");
const losDe = (f: Fechas) => (enCuales(f).startsWith("del ") ? enCuales(f) : `${f.desde === f.hasta ? "del" : "de"} ${enCuales(f)}`);
/** El mes de un día, hasta hoy si es este. */
function mesDe(dia: string): Fechas {
  const desde = `${dia.slice(0, 7)}-01`;
  const fin = masDias(diaDePago(desde, "mes", 1), -1);
  const hoy = diaDeLaSede();
  return { desde, hasta: fin > hoy ? hoy : fin };
}

function Fila({ m, s, abierto, alAbrir, alCorregir, alConstancia, alVerSuscripcion, haciendo }: { m: Movimiento; /** De qué suscripción es el pago. */ s?: Suscripcion; abierto: boolean; alVerSuscripcion: (id: number) => void; alAbrir: () => void; alCorregir: () => void; alConstancia: () => void; haciendo: boolean }) {
  const { confirmar, borrar } = useMovimientos();
  const { pedir: preguntar, ventana } = useConfirmar();
  const { toast } = useToast();
  const gasto = m.clase === "gasto";
  const falla = (err: Error) => toast({ title: "No se pudo", description: err.message, variant: "destructive" });
  const cuanto = enMoneda(m.monto, m.moneda);
  return (
    <li className="pa-fila" data-abierta={abierto || undefined} data-apagada={!m.confirmada || undefined} data-testid={`mov-${m.clase}-${m.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" aria-expanded={abierto} aria-label={`${abierto ? "Cerrar" : "Abrir"}: ${m.nombre}, ${gasto ? "salió" : "entró"} ${cuanto}`} onClick={alAbrir} />
        <div className="ps-renglon">
          <span className="fz-icono" data-s={!m.confirmada ? "mirar" : gasto ? "pausa" : "al-dia"} aria-hidden="true">{s ? <Repeat /> : gasto ? <ArrowUpRight /> : <ArrowDownLeft />}</span>
          <span className="pa-quien">
            <span className="pa-nombre" translate="no">{m.nombre}</span>
            <span className="pa-pie">{nombreTipo(m.clase, m.tipo)} · {s ? CADA[s.cada].toLowerCase() : nombreForma(m.forma)}{m.confirmada ? "" : " · sin confirmar"}</span>
          </span>
          <span className="fz-monto">{gasto ? "−" : m.confirmada ? "+" : ""}{cuanto}</span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierto && (
        <div className="ps-abre space-y-3">
          {!m.confirmada && <p className="text-sm">La anunciaron en la web y nadie la ha registrado. Confírmala cuando el dinero haya llegado: hasta entonces no se suma.</p>}
          <dl className="ps-datos fz-datos">
            <div><dt>Día</dt><dd>{conMayuscula(enFecha(m.dia, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</dd></div>
            {s && <div><dt>Cómo se pagó</dt><dd>{nombreForma(m.forma)}</dd></div>}
            {m.region && <div><dt>Región</dt><dd>{m.region}</dd></div>}
            {(m.sola || m.anoto) && <div><dt>{m.sola ? "Cómo llegó" : "Lo anotó"}</dt><dd>{m.sola ? "Con tarjeta, desde la web" : <span translate="no">{m.anoto}</span>}</dd></div>}
            {m.notas && <div><dt>Notas</dt><dd className="whitespace-pre-line wrap-anywhere">{m.notas}</dd></div>}
          </dl>
          <div className="ps-acciones">
            {!m.confirmada && <button type="button" className="ps-accion" data-tono="principal" disabled={confirmar.isPending} data-testid="mov-confirmar" onClick={() => confirmar.mutate(m.id, { onSuccess: () => toast({ title: "Confirmada", description: `${cuanto} de ${m.nombre} ya cuenta.` }), onError: falla })}><CheckCheck aria-hidden="true" />Confirmar</button>}
            <button type="button" className="ps-accion" onClick={alCorregir} data-testid="mov-corregir"><PencilLine aria-hidden="true" />Corregir</button>
            {s && <button type="button" className="ps-accion" onClick={() => alVerSuscripcion(s.id)} data-testid="mov-suscripcion"><Repeat aria-hidden="true" />Suscripción</button>}
            {!gasto && m.confirmada && <button type="button" className="ps-accion" disabled={haciendo} onClick={alConstancia} data-testid="mov-constancia">{haciendo ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Printer aria-hidden="true" />}Constancia</button>}
            <button type="button" className="ps-accion" data-tono="borrar" data-testid="mov-borrar" onClick={() => preguntar({
              titulo: gasto ? "¿Borrar este gasto?" : "¿Borrar esta ofrenda?", detalle: `${m.nombre}, ${cuanto}. Deja de contar y no se puede recuperar.${m.sola ? " El pago con tarjeta no se devuelve por borrarlo aquí." : ""}${s ? " Se borra solo este pago: la suscripción sigue." : ""}`, boton: "Borrar",
              accion: () => borrar.mutate({ clase: m.clase, id: m.id }, { onSuccess: () => toast({ title: "Borrado" }), onError: falla }),
            })}><Trash2 aria-hidden="true" />Borrar</button>
          </div>
        </div>
      )}
      {ventana}
    </li>
  );
}

function Movimientos({ x, cuales, alElegir, alCorregir, abierto, alAbrir, pagosDe, alQuitarPagosDe, alVerTodos, alVerSuscripcion }: {
  x: Finanzas; cuales: Cuales; alElegir: (c: Cuales) => void; alCorregir: (m: Movimiento) => void; abierto: string | null; alAbrir: (cual: string | null) => void;
  /** Solo los pagos de esta suscripción. */
  pagosDe: Suscripcion | null; alQuitarPagosDe: () => void; alVerTodos: () => void; alVerSuscripcion: (id: number) => void;
}) {
  const { toast } = useToast();
  const [busca, setBusca] = useState("");
  const [cuantos, setCuantos] = useState(MUESTRA);
  const [constancia, setConstancia] = useState<Constancia | null>(null);
  const [haciendo, setHaciendo] = useState<string | null>(null);
  const quitar = useCallback(() => setConstancia(null), []);
  const lista = useMemo(() => {
    const t = terminos(busca);
    // lo que falta confirmar se ve todo junto, sea de la fecha que sea
    return (cuales === "sin-confirmar" ? x.porConfirmar : x.movimientos).filter((m) => (cuales === "entrada" || cuales === "gasto" ? m.clase === cuales : true) && (!pagosDe || (m.clase === "gasto" && m.suscripcion === pagosDe.id))
      && contieneTodos(`${m.nombre} ${nombreTipo(m.clase, m.tipo)} ${nombreForma(m.forma)} ${m.region ?? ""} ${m.notas ?? ""} ${m.monto}`, t));
  }, [x.movimientos, x.porConfirmar, busca, cuales, pagosDe]);
  const fuera = x.anotados.n - x.movimientos.length;
  const sacar = async (m: Movimiento) => {
    setHaciendo(`${m.clase}-${m.id}`);
    try {
      setConstancia(await leer<Constancia>(`/api/admin/finanzas/constancia?ano=${m.dia.slice(0, 4)}&nombre=${encodeURIComponent(m.nombre)}`));
    } catch (err) {
      toast({ title: "No se pudo hacer la constancia", description: (err as Error).message, variant: "destructive" });
    } finally {
      setHaciendo(null);
    }
  };
  const PILDORAS: [Cuales, string][] = [["todo", "Todo"], ["entrada", "Entró"], ["gasto", "Salió"], ...(x.porConfirmar.length > 0 || cuales === "sin-confirmar" ? [["sin-confirmar", "Sin confirmar"] as [Cuales, string]] : [])];
  return (
    <section className="space-y-3" aria-label="Movimientos" id="movimientos">
      <h2 className="ig-h2">Movimientos</h2>
      <div className="mi-buscar">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setCuantos(MUESTRA); }} placeholder="Buscar por nombre, región o monto" aria-label="Buscar un movimiento" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="mov-buscar" />
        </div>
      </div>
      <div className="mi-filtros mb-1!" role="group" aria-label="Cuáles">
        {PILDORAS.map(([id, texto]) => <button key={id} type="button" className="mi-filtro" data-puesto={cuales === id || undefined} aria-pressed={cuales === id} onClick={() => { alElegir(id); setCuantos(MUESTRA); }} data-testid={`mov-filtro-${id}`}>{texto}</button>)}
        {pagosDe && <button type="button" className="mi-filtro" data-puesto onClick={alQuitarPagosDe} aria-label={`Quitar: solo los pagos de ${pagosDe.nombre}`} data-testid="mov-pagos-de"><span className="max-w-40 truncate" translate="no">{pagosDe.nombre}</span><X className="h-4 w-4" aria-hidden="true" /></button>}
      </div>
      {lista.length === 0 ? <Vacio icono={cuales === "sin-confirmar" ? CheckCheck : ReceiptText} testId="mov-vacio">{busca.trim() ? "Ningún movimiento coincide." : cuales === "sin-confirmar" ? "Ya no queda nada por confirmar." : cuales === "gasto" ? "No hay gastos anotados en estas fechas." : "No hay nada anotado en estas fechas."}</Vacio> : (
        <ul className="pa-lista">
          {lista.slice(0, cuantos).flatMap((m, k) => [
            ...(k === 0 || lista[k - 1].dia !== m.dia ? [<li key={`dia-${m.dia}`} className="fz-dia" role="presentation">{m.dia === x.hoy ? "Hoy" : enFecha(m.dia, { weekday: "long", day: "numeric", month: "long", ...(m.dia.slice(0, 4) === x.hoy.slice(0, 4) ? {} : { year: "numeric" }) })}</li>] : []),
            <Fila key={`${m.clase}-${m.id}`} m={m} s={m.suscripcion ? x.suscripciones.find((y) => y.id === m.suscripcion) : undefined} abierto={abierto === `${m.clase}-${m.id}`} alAbrir={() => alAbrir(abierto === `${m.clase}-${m.id}` ? null : `${m.clase}-${m.id}`)} alVerSuscripcion={alVerSuscripcion} alCorregir={() => alCorregir(m)} alConstancia={() => void sacar(m)} haciendo={haciendo === `${m.clase}-${m.id}`} />,
          ])}
        </ul>
      )}
      {lista.length > cuantos && <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantos((c) => c + 50)}>Ver más ({lista.length - cuantos})</button>}
      {fuera > 0 && cuales !== "sin-confirmar" && (
        <div className="fz-fuera" data-testid="mov-fuera">
          <p>Aquí salen los {losDe(x)}. <b>Hay {fuera} más en otras fechas.</b></p>
          <button type="button" className="ps-suave" onClick={alVerTodos} data-testid="mov-ver-todos">Ver todos</button>
        </div>
      )}
      {constancia && <HojaConstancia hoja={constancia} alTerminar={quitar} />}
    </section>
  );
}

export function PanelFinanzas() {
  const { toast } = useToast();
  const { fechas, enUrl, mandos, verEntre } = useFechas();
  const q = useFinanzas(enUrl);
  const x = q.data;
  const [cual, setCual] = useState<"entro" | "salio">("entro");
  const [cuales, setCuales] = useState<Cuales>("todo");
  const [ventana, setVentana] = useState<Abrir | null>(null);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [suscripcion, setSuscripcion] = useState<number | null>(null);
  const [pagosDe, setPagosDe] = useState<Suscripcion | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [bajando, setBajando] = useState(false);
  const excel = async () => {
    setBajando(true);
    try {
      await guardarArchivo(await pedir("GET", `/api/admin/finanzas.xlsx?${enUrl}`), "finanzas.xlsx");
    } catch (e) {
      toast({ title: "No se pudo descargar", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBajando(false);
    }
  };
  // lo anotado en otras fechas no sale abajo: se dice dónde quedó y se puede ir a verlo
  const alGuardar = (g: Guardado) => {
    setAviso(null);
    if (g.que === "movimiento" && fechas && (g.dia < fechas.desde || g.dia > fechas.hasta)) return setAviso({ enUrl, titulo: `Quedó guardado en ${enFecha(g.dia, { month: "long" })}`, texto: `${g.texto} Abajo solo salen los ${losDe(fechas)}.`, mes: mesDe(g.dia), abrir: `${g.clase}-${g.id}` });
    toast({ title: g.titulo, description: g.texto });
    if (g.que === "suscripcion") {
      setSuscripcion(g.id);
      bajarA("suscripciones", 450);
      if (g.sobran.length) setAviso({
        enUrl, ojo: true, titulo: "Mira si este gasto está dos veces", mes: mesDe(g.sobran[0].dia), abrir: `gasto-${g.sobran[0].id}`,
        texto: `Ya tenías anotado a mano ${g.sobran.slice(0, 3).map((y) => `«${y.nombre}», el ${diaCorto(y.dia)}`).join("; ")}. Si es el mismo pago, borra el que sobra.`,
      });
    }
  };
  const verDonde = (a: Aviso) => {
    verEntre(a.mes.desde, a.mes.hasta);
    setCuales("todo");
    setPagosDe(null);
    setAbierto(a.abrir);
    setAviso(null);
    bajarA("movimientos", 350);
  };
  const elAviso = aviso && aviso.enUrl === enUrl && (
    <div className="ps-tarjeta fz-aviso" role="status" data-testid="aviso-guardado">
      <span className="fz-icono" data-s={aviso.ojo ? "mirar" : "al-dia"} aria-hidden="true">{aviso.ojo ? <TriangleAlert /> : <CheckCheck />}</span>
      <p><b>{aviso.titulo}</b>{aviso.texto}</p>
      <div>
        <button type="button" className="ps-boton" onClick={() => verDonde(aviso)} data-testid="aviso-ver">Ver {enFecha(aviso.mes.desde, { month: "long" })}</button>
        <button type="button" className="ps-suave" onClick={() => setAviso(null)}>Entendido</button>
      </div>
    </div>
  );
  const verSuscripcion = (id: number) => {
    setSuscripcion(id);
    bajarA(`suscripcion-${id}`);
  };
  const unicos = (l: (string | null)[]) => [...new Set(l.filter((y): y is string => !!y))].sort((a, b) => a.localeCompare(b, "es"));
  return (
    <section className="pa pa-sitio space-y-4" aria-label="Finanzas" data-testid="panel-finanzas">
      {mandos}
      <div className="ps-acciones">
        <button type="button" className="ps-accion" data-tono="principal" onClick={() => setVentana({ clase: "entrada" })} data-testid="anotar-entrada"><HandCoins aria-hidden="true" />Anotar ofrenda</button>
        <button type="button" className="ps-accion" onClick={() => setVentana({ clase: "gasto" })} data-testid="anotar-gasto"><ReceiptText aria-hidden="true" />Anotar gasto</button>
        <button type="button" className="ps-accion" onClick={() => setVentana({ clase: "gasto", repite: true })} data-testid="anotar-suscripcion"><Repeat aria-hidden="true" />Suscripción</button>
        <button type="button" className="ps-accion" disabled={bajando || !fechas} onClick={() => void excel()} data-testid="finanzas-excel">{bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileSpreadsheet aria-hidden="true" />}Excel</button>
      </div>
      {elAviso && !aviso?.ojo && elAviso}
      {q.isError && !x ? (
        <div className="ps-tarjeta space-y-3 text-center" role="alert">
          <p className="text-sm">{q.error.message}</p>
          <button type="button" className="ps-suave mx-auto px-4!" onClick={() => void q.refetch()}><RefreshCw aria-hidden="true" />Probar otra vez</button>
        </div>
      ) : !x ? <Cargando que="las finanzas" /> : (() => {
        const def = cual === "entro" ? ENTRO : SALIO;
        const queda = Math.round((x.entro.total - x.salio.total) * 100) / 100;
        const cambio = (d: typeof ENTRO, s: Finanzas["entro"]) => cambioDe(s.total, s.antes, enFrase(x.antes), (n) => cifraDe(d, n));
        const listas = x.listas.filter((l) => l.filas.length > 0);
        return (
          <div className="space-y-4 transition-opacity" style={{ opacity: q.isPlaceholderData ? 0.55 : 1 }} aria-busy={q.isPlaceholderData}>
            {x.porConfirmar.length > 0 && (
              <button type="button" className="ps-tarjeta flex w-full items-center gap-3 text-left" onClick={() => { setCuales("sin-confirmar"); window.setTimeout(() => document.getElementById("movimientos")?.scrollIntoView({ block: "start", behavior: "smooth" }), 50); }} data-testid="aviso-sin-confirmar">
                <span className="fz-icono" data-s="mirar" aria-hidden="true"><BellRing /></span>
                <span className="text-sm"><b className="block">{x.porConfirmar.length === 1 ? "1 ofrenda anunciada sin confirmar" : `${x.porConfirmar.length} ofrendas anunciadas sin confirmar`}</b>{x.porConfirmar.length === 1 ? "No se suma hasta que la confirmes." : "No se suman hasta que las confirmes."}</span>
                <ChevronRight className="ml-auto h-5 w-5 shrink-0 opacity-50" aria-hidden="true" />
              </button>
            )}
            <div className="fz-tejas" role="group" aria-label="Qué ver en el gráfico">
              <div className="ig-teja fz-queda" data-testid="teja-queda">
                <span><Wallet aria-hidden="true" />Queda</span>
                <b>{queda < 0 ? "−" : ""}{cifraDe(ENTRO, Math.abs(queda))}</b>
                <small>{queda < 0 ? "Salió más de lo que entró." : "Lo que entró menos lo que salió."}</small>
              </div>
              {([["entro", ENTRO, x.entro, ArrowDownLeft], ["salio", SALIO, x.salio, ArrowUpRight]] as const).map(([id, d, s, Icono]) => (
                <button key={id} type="button" className="ig-teja" aria-pressed={cual === id} onClick={() => setCual(id)} title={d.que} data-testid={`teja-${id}`}>
                  <span><Icono aria-hidden="true" />{d.texto}</span>
                  <b>{cifraDe(d, s.total)}</b>
                  <ChipCambio c={cambio(d, s)} neutro={d.neutra} />
                </button>
              ))}
            </div>
            <GraficoTramos
              key={`${cual}-${x.desde}-${x.hasta}`} id={cual} def={def} serie={x[cual]} porCada={NOMBRE_GRANO[x.grano]} nombres={nombresDeTramos(x)} ejes={ejeDeTramos(x)}
              detalle={[cambio(def, x[cual])?.largo, def.que].filter(Boolean).join(" ")} ahora={conMayuscula(nombreDeFechas(x))} antes={conMayuscula(nombreDeFechas(x.antes))}
            />
            {x.otras.length > 0 && (
              <div className="ps-tarjeta space-y-1 text-sm">
                <p className="text-muted-foreground">En otras monedas, que no se suman a los dólares:</p>
                {x.otras.map((o) => <p key={o.moneda}><b>{enMoneda(Math.round((o.entro - o.salio) * 100) / 100, o.moneda)}</b>{o.salio > 0 ? ` (entró ${enMoneda(o.entro, o.moneda)} y salió ${enMoneda(o.salio, o.moneda)})` : ""}</p>)}
              </div>
            )}
            <Suscripciones
              lista={x.suscripciones} hoy={x.hoy} abierta={suscripcion} alAbrir={setSuscripcion} aviso={aviso?.ojo && elAviso} alNueva={() => setVentana({ clase: "gasto", repite: true })}
              alCorregir={(s) => setVentana({ clase: "gasto", suscripcion: s })} alOtraVez={(s) => setVentana({ clase: "gasto", como: s })}
              alVerPagos={(s) => {
                verEntre(s.desde, x.hoy);
                setCuales("todo");
                setPagosDe(s);
                bajarA("movimientos", 350);
              }}
            />
            <Movimientos
              x={x} cuales={cuales} alElegir={setCuales} alCorregir={(m) => setVentana({ clase: m.clase, movimiento: m })} abierto={abierto} alAbrir={setAbierto}
              pagosDe={pagosDe} alQuitarPagosDe={() => setPagosDe(null)} alVerTodos={() => verEntre(x.anotados.desde ?? x.desde, x.hoy)} alVerSuscripcion={verSuscripcion}
            />
            {listas.length > 0 && (
              <div className="in-listas">
                {listas.map((l) => (
                  <section key={l.id} className="ps-tarjeta" data-testid={`lista-${l.id}`}>
                    <h3>{l.titulo}</h3>
                    <p>{l.que}</p>
                    <Barras filas={l.filas} de={l.filas.reduce((s, f) => s + f.n, 0)} cifra={(n) => cifraDe(ENTRO, n)} />
                  </section>
                ))}
              </div>
            )}
          </div>
        );
      })()}
      {ventana && (
        <VentanaMovimiento
          key={`${ventana.clase}-${ventana.movimiento?.id}-${ventana.suscripcion?.id}-${ventana.como?.id}-${ventana.repite}`} abrir={ventana} alCerrar={() => setVentana(null)} alGuardar={alGuardar}
          nombres={unicos((x?.movimientos ?? []).filter((m) => m.clase === ventana.clase).map((m) => m.nombre))} regiones={unicos((x?.movimientos ?? []).map((m) => m.region))}
        />
      )}
    </section>
  );
}
