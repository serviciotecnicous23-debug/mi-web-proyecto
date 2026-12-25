// Cuándo participa la gente (día y hora), qué partes de la web visitan y de dónde son; y cómo está la web por dentro.
// Cada gráfico lleva un solo color, con su cifra escrita al lado.
import { useMemo, useState } from "react";
import { BellRing, CalendarClock, ChevronDown, Database, Eye, Globe2, HardDrive, Mail, RefreshCw, Server, type LucideIcon } from "lucide-react";
import { datosDelPeriodo, horaEnPalabras, mejorMomento, type EstadoWeb, type InicioAdmin, type ResumenGeneral } from "@shared/admin-resumen";
import { PARTES_WEB, esParteWeb } from "@shared/visitas";
import { numero } from "@/components/academia/seguimiento";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { hacePoco } from "./movimiento";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const DIAS_LARGOS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

/** El calor de la semana: 7 días por 12 ratos de dos horas, de claro (poco) a fuerte (mucho). */
export function CuandoParticipan({ r }: { r: ResumenGeneral }) {
  const [celda, setCelda] = useState<{ d: number; h: number } | null>(null);
  const ratos = useMemo(() => r.horas.map((f) => Array.from({ length: 12 }, (_, i) => f[i * 2] + f[i * 2 + 1])), [r.horas]);
  const tope = Math.max(1, ...ratos.flat());
  const mejor = mejorMomento(r.horas);
  const total = ratos.flat().reduce((a, b) => a + b, 0);
  const nivel = (n: number) => (n === 0 ? 0 : Math.min(4, 1 + Math.floor((3.999 * n) / tope)));
  const texto = (d: number, h: number) => `${DIAS_LARGOS[d]} de ${horaEnPalabras(h * 2)} a ${horaEnPalabras((h * 2 + 2) % 24)}: ${ratos[d][h] === 1 ? "1 vez" : `${numero(ratos[d][h])} veces`}`;
  return (
    <section className="ps-tarjeta" aria-label="Cuándo participan" data-testid="cuando-participan">
      <TituloCuenta icono={CalendarClock}>Cuándo participan</TituloCuenta>
      <p className="ig-dicho" aria-live="polite">
        {celda ? <span className="first-letter:uppercase">{texto(celda.d, celda.h)}</span> : mejor ? <>Hay más gente los <b>{mejor.dia === "sábado" || mejor.dia === "domingo" ? `${mejor.dia}s` : mejor.dia}</b>, de <b>{mejor.de}</b> a <b>{mejor.a}</b>: un buen rato para un aviso o una reunión.</> : "Con un poco más de movimiento se verá aquí a qué hora hay más gente."}
      </p>
      {total > 0 && (
        <>
          <div className="ig-calor" role="img" aria-label={`Las veces que participaron en ${datosDelPeriodo(r.periodo).frase}, por día y hora. ${mejor ? `Más los ${mejor.dia}, de ${mejor.de} a ${mejor.a}.` : ""}`} onPointerLeave={() => setCelda(null)}>
            {ratos.map((fila, d) => (
              <div key={d}>
                <span>{DIAS[d]}</span>
                {fila.map((n, h) => <i key={h} data-n={nivel(n)} data-activa={(celda?.d === d && celda.h === h) || undefined} onPointerEnter={() => setCelda({ d, h })} onPointerDown={() => setCelda({ d, h })} title={texto(d, h)} />)}
              </div>
            ))}
            <div className="ig-horas"><span />{["12 a. m.", "6 a. m.", "12 p. m.", "6 p. m."].map((h) => <span key={h}>{h}</span>)}</div>
          </div>
          <p className="ig-tonos"><span>Menos</span>{[0, 1, 2, 3, 4].map((n) => <i key={n} data-n={n} aria-hidden="true" />)}<span>Más</span><span className="ml-auto">Hora de Texas</span></p>
        </>
      )}
    </section>
  );
}

/** Una lista con barras de una sola serie: el nombre, su cifra y su parte del total. */
function Barras({ filas, de, corta = 6 }: { filas: { nombre: string; n: number; nota?: string }[]; de: number; corta?: number }) {
  const [todas, setTodas] = useState(false);
  const tope = Math.max(1, ...filas.map((f) => f.n));
  return (
    <>
      <ul className="ig-barras">
        {filas.slice(0, todas ? filas.length : corta).map((f) => (
          <li key={f.nombre}>
            <b>{f.nombre}</b>
            <em>{numero(f.n)}<small>{f.nota ?? (de > 0 ? `${Math.round((100 * f.n) / de)} %` : "")}</small></em>
            <span className="pa-barra" aria-hidden="true"><span style={{ width: `${Math.max(2, (100 * f.n) / tope)}%` }} /></span>
          </li>
        ))}
      </ul>
      {filas.length > corta && !todas && <button type="button" className="ig-mas" onClick={() => setTodas(true)}>Ver los otros {filas.length - corta} <ChevronDown aria-hidden="true" /></button>}
    </>
  );
}

export function QueVisitan({ r }: { r: ResumenGeneral }) {
  const visitas = r.medidas.find((m) => m.id === "visitas")?.total ?? 0;
  return (
    <section className="ps-tarjeta" aria-label="Qué visitan" data-testid="que-visitan">
      <TituloCuenta icono={Eye}>Qué visitan</TituloCuenta>
      {r.partes.length ? (
        <>
          <p className="ig-dicho">Las visitas de {datosDelPeriodo(r.periodo).frase} que pasaron por cada parte.</p>
          <Barras filas={r.partes.map((p) => ({ nombre: esParteWeb(p.parte) ? PARTES_WEB[p.parte] : p.parte, n: p.personas }))} de={visitas} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Las visitas se empezaron a contar hoy: en unos días verás aquí qué partes de la web gustan más.</p>
      )}
    </section>
  );
}

export function DeDondeSon({ d }: { d: InicioAdmin }) {
  const conPais = d.cuentas - d.sinPais;
  return (
    <section className="ps-tarjeta" aria-label="De dónde son" data-testid="de-donde-son">
      <TituloCuenta icono={Globe2} nota={d.paises.length ? `${d.paises.length} ${d.paises.length === 1 ? "país" : "países"}` : undefined}>De dónde son</TituloCuenta>
      {d.paises.length ? <Barras filas={d.paises} de={conPais} /> : <p className="text-sm text-muted-foreground">Nadie ha puesto su país todavía.</p>}
      {d.sinPais > 0 && <p className="ig-dicho mt-3! mb-0!">{d.sinPais === 1 ? "1 cuenta no dice" : `${numero(d.sinPais)} cuentas no dicen`} de dónde es.</p>}
    </section>
  );
}

// ---------------------------------------------------------------- cómo está la web

export function EstadoDeLaWeb({ e, alActualizar, actualizando }: { e: EstadoWeb; alActualizar: () => void; actualizando: boolean }) {
  const cosas: { clave: string; icono: LucideIcon; titulo: string; texto: string; tono: "bien" | "mirar" }[] = [
    { clave: "web", icono: Server, titulo: "La web está encendida", texto: `${e.version ? `Versión ${e.version} · ` : ""}desde ${hacePoco(e.desde)}`, tono: "bien" },
    { clave: "base", icono: Database, titulo: e.base.ms < 400 ? "La base responde bien" : "La base responde lento", texto: `Contesta en ${e.base.ms < 1 ? "menos de 1 milésima" : e.base.ms === 1 ? "1 milésima" : `${numero(e.base.ms)} milésimas`} de segundo${e.base.mb ? ` · ${numero(e.base.mb)} MB` : ""}`, tono: e.base.ms < 400 ? "bien" : "mirar" },
    { clave: "correo", icono: Mail, titulo: e.correo.activo ? "El correo está conectado" : "El correo no está conectado", texto: e.correo.fallidos ? `${e.correo.fallidos} no ${e.correo.fallidos === 1 ? "salió" : "salieron"} en 24 horas` : `${e.correo.hoy} ${e.correo.hoy === 1 ? "enviado" : "enviados"} en 24 horas`, tono: e.correo.activo && !e.correo.fallidos ? "bien" : "mirar" },
    { clave: "avisos", icono: BellRing, titulo: e.avisos.activo ? "Los avisos al teléfono funcionan" : "Los avisos al teléfono no están conectados", texto: e.avisos.telefonos ? `${e.avisos.telefonos} ${e.avisos.telefonos === 1 ? "aparato" : "aparatos"} de ${e.avisos.personas} ${e.avisos.personas === 1 ? "persona" : "personas"}` : "Nadie los ha activado todavía", tono: e.avisos.activo ? "bien" : "mirar" },
    { clave: "archivos", icono: HardDrive, titulo: `${numero(e.archivos.n)} ${e.archivos.n === 1 ? "archivo guardado" : "archivos guardados"}`, texto: `${numero(e.archivos.mb)} MB entre fotos, documentos y audios`, tono: "bien" },
  ];
  return (
    <section className="ps-tarjeta" aria-label="Cómo está la web" data-testid="estado-web">
      <TituloCuenta icono={Server} nota={<button type="button" className="ig-enlace" onClick={alActualizar} disabled={actualizando} data-testid="inicio-actualizar"><RefreshCw className={actualizando ? "animate-spin" : ""} aria-hidden="true" /> Actualizar</button>}>Cómo está la web</TituloCuenta>
      <ul className="ig-estado">
        {cosas.map(({ clave, icono: Icono, titulo, texto, tono }) => (
          <li key={clave} data-tono={tono} data-testid={`estado-${clave}`}><i aria-hidden="true"><Icono /></i><span><b>{titulo}</b><small>{texto}</small></span></li>
        ))}
      </ul>
    </section>
  );
}
