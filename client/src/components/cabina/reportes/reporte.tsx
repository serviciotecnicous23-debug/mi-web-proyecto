// El reporte de un programa: cuándo fue, contado en frases, dibujado de principio a fin y, debajo, quién se conectó, quién
// escribió, qué música se usó y si algo falló.
import { useMemo, useState } from "react";
import {
  AlignLeft, ArrowLeft, Download, Headphones, ListMusic, ListOrdered, Loader2, Mail, Mic, Music, Play, Sparkles, Trash2, TriangleAlert, Users, Waves, type LucideIcon,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  diaEnPalabras, duracionCorta, duracionLarga, enFrases, fraseDeHecho, horaDe, lineaDe, nombreDeAparato, resumenDe, type DibujoDeHecho, type Oyente, type ReporteDePrograma,
} from "@shared/cabina-reportes";
import { programaDeTransmision, type Transmision } from "@shared/cabina-reportes-radio";
import { NOMBRE_DE_TIPO, type TipoDeMensaje } from "@shared/cabina-mensajes";
import { Cargando } from "@/components/admin/campos";
import { Barras } from "@/components/admin/inicio/barras";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { useConfirmar } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { enLaCabina } from "@/lib/incrustado";
import { AbrirLaCabina, Fallo, Vacio, cuantos } from "./comun";
import { CLAVE, bajarExcel, borrarPrograma, pedirALaCabina, useHistorial, useReporte, useTransmisiones } from "./datos";
import { LineaDelPrograma } from "./linea";

const ICONO_DE_HECHO: Record<DibujoDeHecho, LucideIcon> = {
  aire: Play, fin: Waves, micro: Mic, musica: Music, separador: Sparkles, sonido: Sparkles, fondo: Music, efecto: Waves, titulo: AlignLeft, corte: TriangleAlert, pagina: TriangleAlert,
  radio: Waves, invitado: Users, privado: Users, pausa: Waves, mensaje: Mail,
};
const DE_A = 8;

const Seccion = ({ icono, titulo, nota, children, testId }: { icono: LucideIcon; titulo: string; nota?: string; children: React.ReactNode; testId: string }) => (
  <section className="ps-tarjeta" data-testid={testId}>
    <TituloCuenta icono={icono} nota={nota}>{titulo}</TituloCuenta>
    {children}
  </section>
);

function VerMas({ faltan, alVer }: { faltan: number; alVer: () => void }) {
  return faltan > 0 ? <button type="button" className="rp-mas" onClick={alVer}>{`Ver ${faltan === 1 ? "1 más" : `los otros ${faltan}`}`}</button> : null;
}

export const ListaDeOyentes = ({ gente, conDias }: { gente: Oyente[]; conDias?: boolean }) => {
  const [todos, setTodos] = useState(false);
  return (
    <>
      <ul className="rp-gente">
        {(todos ? gente : gente.slice(0, DE_A)).map((o) => (
          <li key={o.clave} data-testid="oyente">
            <i aria-hidden="true" data-conocido={o.conocido ?? undefined}>{o.conocido ? o.quien.slice(0, 1).toUpperCase() : <Headphones />}</i>
            <div>
              <b>{o.quien}{o.ahora && <em className="rp-ahora">Oyendo ahora</em>}</b>
              <span>{[o.conocido ? o.lugar || o.pais : "", nombreDeAparato(o.tipo, o.sistema)].filter(Boolean).join(" · ")}</span>
              <span>{conDias ? `${cuantos(o.dias, "día", "días")}, ${cuantos(o.veces, "vez", "veces")}` : `De ${horaDe(o.de)} a ${horaDe(o.hasta)}`}</span>
            </div>
            <strong>{duracionCorta(o.s)}</strong>
          </li>
        ))}
      </ul>
      <VerMas faltan={todos ? 0 : gente.length - DE_A} alVer={() => setTodos(true)} />
    </>
  );
};

/** El reporte, ya con sus datos. `deAntes`: armado con lo que guardó la emisora (no tiene diario). */
export function VistaDeReporte({ r, deAntes, alVolver }: { r: ReporteDePrograma; deAntes?: boolean; alVolver: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { pedir, ventana } = useConfirmar();
  const [bajando, setBajando] = useState(false);
  const [mensajesTodos, setMensajesTodos] = useState(false);
  const p = r.programa, s = r.resumen;
  const dentro = enLaCabina();
  const linea = useMemo(() => lineaDe(p), [p]);
  const frases = useMemo(() => enFrases(s, r.anterior?.resumen ?? null, { tipo: p.tipo, quien: r.mio || deAntes ? null : r.quien }), [s, r.anterior, p.tipo, r.mio, r.quien, deAntes]);
  const minutoAMinuto = useMemo(() => p.hechos.flatMap((h) => {
    const f = fraseDeHecho(h, p.tipo);
    return f ? [{ ms: h[0], ...f }] : [];
  }), [p]);
  const titulo = p.titulo || (p.tipo === "vivo" ? "Programa sin título" : "Grabación sin título");

  const excel = async () => {
    setBajando(true);
    try {
      await bajarExcel(p.clave);
      toast({ title: "Reporte descargado", description: "Un libro de Excel con todo lo de este programa." });
    } catch (e) {
      toast({ title: "No se pudo descargar", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBajando(false);
    }
  };
  const borrar = () => pedir({
    titulo: "¿Borrar este reporte?",
    detalle: "Se borra solo el reporte: la grabación y los mensajes no se tocan. No se puede deshacer.",
    boton: "Borrar el reporte",
    accion: () => void borrarPrograma(p.clave).then(() => {
      void qc.invalidateQueries({ queryKey: CLAVE });
      toast({ title: "Reporte borrado" });
      alVolver();
    }).catch((e) => toast({ title: "No se pudo borrar", description: (e as Error).message, variant: "destructive" })),
  });
  const oir = () => void pedirALaCabina("oir", { archivo: p.grabacion!.id, titulo }).catch((e) => toast({ title: "No se pudo poner", description: (e as Error).message, variant: "destructive" }));

  return (
    <div className="space-y-3" data-testid="reporte">
      <section className="ps-tarjeta rp-portada">
        <p className="rp-chips">
          <span data-tono={p.tipo}>{p.tipo === "vivo" ? "En vivo" : "Grabado"}</span>
          {r.ahora && <span data-tono="ahora">{p.tipo === "vivo" ? "Al aire ahora" : "Grabando ahora"}</span>}
          {deAntes && <span>De antes de los reportes</span>}
        </p>
        <h2 data-testid="reporte-titulo">{titulo}</h2>
        <p>{diaEnPalabras(p.empezo, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        <p>{`De ${horaDe(p.empezo)} a ${r.ahora ? "ahora" : horaDe(r.fin)} · ${duracionLarga(s.dura)} · Hora de Texas`}</p>
        {(p.habla || r.quien) && <p>{[p.habla && `Habla: ${p.habla}`, p.aparato && (p.aparato === "telefono" ? "Desde un teléfono" : "Desde una computadora")].filter(Boolean).join(" · ") || r.quien}</p>}
        {p.tipo === "grabado" && <p className="rp-nota">Se grabó sin salir al aire.</p>}
        {r.quedoSinCerrar && <p className="rp-aviso">La página se cerró antes de terminar: el reporte llega hasta lo último que mandó.</p>}
        {p.grabacion && (dentro
          ? <button type="button" className="ps-boton rp-b px-5!" onClick={oir} data-testid="reporte-oir"><Play aria-hidden="true" />Oír la grabación</button>
          : <><p className="rp-nota">La grabación se oye desde la Cabina.</p><AbrirLaCabina /></>)}
      </section>

      {frases.length > 0 && (
        <Seccion icono={AlignLeft} titulo="En pocas palabras" testId="reporte-frases">
          <ul className="rp-frases">{frases.map((f) => <li key={f}>{f}</li>)}</ul>
        </Seccion>
      )}

      <Seccion icono={Waves} titulo="La línea del programa" testId="reporte-dibujo">
        <LineaDelPrograma l={linea} empezo={p.empezo} mensajes={r.mensajes.map((m) => ({ ms: m.ms, nombre: m.nombre }))} />
      </Seccion>

      {p.tipo === "vivo" && !deAntes && (
        <Seccion icono={Headphones} titulo="Quién se conectó" nota={r.oyentes.length ? cuantos(r.oyentes.length, "persona", "personas") : undefined} testId="reporte-oyentes">
          {r.oyentes.length > 0 ? <ListaDeOyentes gente={r.oyentes} />
            : r.oyeron.personas > 0 ? (
              <>
                <p className="rp-nota">{`Oyeron ${cuantos(r.oyeron.personas, "persona", "personas")}. El detalle de cada una se borra a los 120 días.`}</p>
                <Barras filas={r.oyeron.paises.map((x) => ({ nombre: x.nombre, n: x.n }))} de={r.oyeron.personas} />
              </>
            ) : <p className="rp-nota">No se anotó a nadie en este rato.</p>}
        </Seccion>
      )}

      {r.mensajes.length > 0 && (
        <Seccion icono={Mail} titulo="Quién escribió" nota={cuantos(r.mensajes.length, "mensaje", "mensajes")} testId="reporte-mensajes">
          <ul className="rp-mensajes">
            {(mensajesTodos ? r.mensajes : r.mensajes.slice(0, DE_A)).map((m, i) => (
              <li key={i}>
                <p><b>{m.nombre || "Sin nombre"}</b><span>{horaDe(p.empezo + m.ms)}</span></p>
                <p className="rp-pie">{[m.lugar, NOMBRE_DE_TIPO[m.tipo as TipoDeMensaje], m.contestado ? "Contestado" : "Sin contestar"].filter(Boolean).join(" · ")}</p>
                {m.texto == null ? <p className="rp-nota">El texto ya se borró.</p> : <blockquote>{m.texto}</blockquote>}
                {m.lectura === "no" && <p className="rp-aviso">No leer al aire</p>}
                {m.lectura === "anonimo" && <p className="rp-aviso">Leer sin decir quién es</p>}
              </li>
            ))}
          </ul>
          <VerMas faltan={mensajesTodos ? 0 : r.mensajes.length - DE_A} alVer={() => setMensajesTodos(true)} />
        </Seccion>
      )}

      {(s.canciones.length > 0 || s.fondos.length > 0) && (
        <Seccion icono={ListMusic} titulo="Música que usaste" testId="reporte-musica">
          {s.canciones.length > 0 && <Barras corta={8} de={0} cifra={duracionCorta} filas={s.canciones.map((c) => ({ nombre: c.a ? `${c.t} · ${c.a}` : c.t, n: c.s, nota: c.veces > 1 ? `${c.veces} veces` : "" }))} />}
          {s.fondos.length > 0 && (
            <>
              <h4 className="rp-sub">De fondo</h4>
              <Barras de={0} cifra={duracionCorta} filas={s.fondos.map((c) => ({ nombre: c.t, n: c.s }))} />
            </>
          )}
        </Seccion>
      )}

      {(s.separadores.length > 0 || s.sonidos.length > 0) && (
        <Seccion icono={Sparkles} titulo="Separadores y sonidos" testId="reporte-sonidos">
          {([["Separadores", s.separadores], ["Sonidos", s.sonidos]] as const).map(([nombre, lista]) => lista.length > 0 && (
            <div key={nombre}>
              <h4 className="rp-sub">{nombre}</h4>
              <ul className="rp-veces">{lista.map((x) => <li key={x.t}>{x.t}{x.veces > 1 && <b>{`× ${x.veces}`}</b>}</li>)}</ul>
            </div>
          ))}
        </Seccion>
      )}

      {s.invitados.length > 0 && (
        <Seccion icono={Users} titulo="Invitados" testId="reporte-invitados">
          <p className="rp-nota">Cuánto habló cada uno.</p>
          <Barras de={0} cifra={duracionCorta} filas={s.invitados.map((x) => ({ nombre: x.n, n: x.hablo, nota: x.estuvo ? `estuvo ${duracionCorta(x.estuvo)}` : "" }))} />
        </Seccion>
      )}

      {(s.cortes.length > 0 || s.salidas.length > 0) && (
        <Seccion icono={TriangleAlert} titulo="Si algo falló" testId="reporte-fallos">
          <ul className="rp-fallos">
            {s.cortes.map((c, i) => <li key={`c${i}`}><b>{horaDe(p.empezo + c.de)}</b><span>{`Se fue la conexión ${duracionCorta(c.s)}.`}</span></li>)}
            {s.salidas.map((c, i) => (
              <li key={`s${i}`}>
                <b>{horaDe(p.empezo + c.de)}</b>
                <span>{`Saliste de la página ${duracionCorta(c.s)}.${c.sono.length ? ` Mientras sonó ${c.sono.map((x) => `«${x}»`).join(", ")}.` : ""}${c.siguioLaRadio ? " La radio siguió con su programación." : ""}`}</span>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      {minutoAMinuto.length > 0 && (
        <details className="ps-tarjeta rp-minutos" data-testid="reporte-minutos">
          <summary><ListOrdered aria-hidden="true" />Minuto a minuto<span>{cuantos(minutoAMinuto.length, "cosa", "cosas")}</span></summary>
          <ol>
            {minutoAMinuto.map((h, i) => {
              const Icono = ICONO_DE_HECHO[h.dibujo];
              return <li key={i}><b>{horaDe(p.empezo + h.ms)}</b><Icono aria-hidden="true" /><span>{h.texto}</span></li>;
            })}
          </ol>
        </details>
      )}

      {!deAntes && (
        <div className="rp-acciones">
          <button type="button" className="ps-boton rp-b" disabled={bajando} onClick={() => void excel()} data-testid="reporte-excel">
            {bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}Descargar en Excel
          </button>
          <button type="button" className="ps-suave rp-b" data-tono="mal" onClick={borrar} data-testid="reporte-borrar"><Trash2 aria-hidden="true" />Borrar el reporte</button>
        </div>
      )}
      {ventana}
    </div>
  );
}

const Volver = ({ alVolver }: { alVolver: () => void }) => (
  <button type="button" className="ps-suave rp-b px-4!" onClick={alVolver} data-testid="reporte-volver"><ArrowLeft aria-hidden="true" />Todos los programas</button>
);

/** El reporte básico de una transmisión de antes de que hubiera diario. */
function DeAntes({ t, alVolver }: { t: Transmision; alVolver: () => void }) {
  const h = useHistorial(t.desde, t.hasta ?? t.desde + 60);
  const r = useMemo<ReporteDePrograma | null>(() => {
    if (!h.data) return null;
    const programa = programaDeTransmision(t, h.data);
    return { programa, quien: "", mio: true, ahora: false, quedoSinCerrar: false, fin: programa.termino!, resumen: resumenDe(programa), mensajes: [], oyentes: [], oyeron: { personas: 0, paises: [] }, anterior: null };
  }, [t, h.data]);
  if (h.isError) return <Fallo error={h.error} alProbar={() => void h.refetch()} />;
  if (!r) return <Cargando que="el reporte" />;
  return <VistaDeReporte r={r} deAntes alVolver={alVolver} />;
}

function DeLaEmisora({ id, alVolver }: { id: number; alVolver: () => void }) {
  const tx = useTransmisiones();
  if (!enLaCabina()) return <Vacio icono={Headphones} titulo="Este reporte se ve desde la Cabina"><p>Es de antes de los reportes y lo guarda la emisora.</p><AbrirLaCabina /></Vacio>;
  if (tx.isError) return <Fallo error={tx.error} alProbar={() => void tx.refetch()} />;
  if (!tx.data) return <Cargando que="el reporte" />;
  const t = tx.data.find((x) => x.id === id);
  return t ? <DeAntes t={t} alVolver={alVolver} /> : <Vacio icono={Headphones} titulo="Esa transmisión ya no está" />;
}

/** Si el diario no trae la grabación (la emisora la guarda después), la de la transmisión de ese rato. */
function conSuGrabacion(r: ReporteDePrograma, transmisiones: Transmision[] | undefined): ReporteDePrograma {
  const p = r.programa;
  if (p.grabacion || p.tipo !== "vivo" || r.ahora) return r;
  const t = transmisiones?.find((x) => x.archivo && (x.programa === p.clave || (!!x.hasta && Math.min(r.fin, x.hasta * 1000) - Math.max(p.empezo, x.desde * 1000) > 60_000)));
  return t ? { ...r, programa: { ...p, grabacion: { id: t.archivo!, s: t.hasta ? Math.round(t.hasta - t.desde) : null } } } : r;
}

function Guardado({ clave, alVolver }: { clave: string; alVolver: () => void }) {
  const q = useReporte(clave);
  const tx = useTransmisiones();
  const r = useMemo(() => q.data && conSuGrabacion(q.data, tx.data), [q.data, tx.data]);
  if (q.isError && !r) return <Fallo error={q.error} alProbar={() => void q.refetch()} />;
  if (!r) return <Cargando que="el reporte" />;
  return <VistaDeReporte r={r} alVolver={alVolver} />;
}

export function Reporte({ clave }: { clave: string }) {
  const [, ir] = useLocation();
  const alVolver = () => {
    ir("/cabina/reportes");
    window.scrollTo(0, 0);
  };
  const deAntes = /^t(\d+)$/.exec(clave);
  return (
    <>
      <Volver alVolver={alVolver} />
      {deAntes ? <DeLaEmisora id={Number(deAntes[1])} alVolver={alVolver} /> : <Guardado clave={clave} alVolver={alVolver} />}
    </>
  );
}
