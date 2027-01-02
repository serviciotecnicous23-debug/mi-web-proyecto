// Los correos de una persona en su ficha, en el panel y en la academia (1-ene-2027, pedido de Luis: «que cuando yo las vea
// pueda ver cuándo y qué correos se le han enviado»): los que le mandó la Administración y los que la web manda sola, con el
// día y la hora exactos, cómo terminó cada uno y quién lo mandó. Al tocar uno se lee lo que decía.
import { useState } from "react";
import { ChevronDown, Mail } from "lucide-react";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { correoQueLeToca, plantillaDe, type CorreoDeFicha, type PersonaCorreo } from "@shared/correos";
import { useFichaDeCorreos, useTextoDeCorreo } from "./api-correos";
import { ChipEtapa, EstadoEnvio, fechaYHora } from "./piezas";
import "./correos.css";

const PRIMEROS = 4;
const DESDE_CUANDO = "Los que la web manda sola (confirmar el correo, la contraseña, los avisos) se anotan desde el 1 de enero de 2027.";

function LoQueDecia({ c }: { c: CorreoDeFicha }) {
  const q = useTextoDeCorreo(c.clave, c.decia === null);
  if (c.decia !== null) {
    return (
      <div className="co-decia">
        {c.asunto && <b>{c.asunto}</b>}
        <p>{c.decia}</p>
      </div>
    );
  }
  const t = q.data;
  if (!t) return <div className="co-decia"><p>{q.error?.message ?? "Cargando lo que decía…"}</p></div>;
  return (
    <div className="co-decia" data-testid="correo-decia">
      <p className="co-asunto">Asunto: <b>{t.asunto}</b></p>
      {t.parrafos.map((p, i) => <p key={i}>{p}</p>)}
      {t.boton && <p className="co-asunto">Con el botón <b>{`«${t.boton}»`}</b></p>}
      {t.rehecho && <p className="co-asunto">Es de antes de que se guardara el texto: se armó otra vez con sus datos de hoy.</p>}
    </div>
  );
}

function Correo({ c }: { c: CorreoDeFicha }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <li data-testid={`correo-${c.clave}`}>
      <button type="button" className="co-renglon" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto}>
        <span>
          <b>{c.nombre}</b>
          <span className="co-cuando">{fechaYHora(c.cuando)}</span>
          <span className="co-como">
            <EstadoEnvio c={c} />
            <span>{c.por ? `Lo mandó ${c.por}` : "Salió solo"}</span>
            {c.resultado && <span className="font-semibold text-ac-bien-t">{c.resultado}</span>}
          </span>
        </span>
        <ChevronDown className="ps-flecha" aria-hidden="true" />
      </button>
      {abierto && <LoQueDecia c={c} />}
    </li>
  );
}

/** La lista sola, para la ventana de escribirle: los primeros y «Ver todos». */
export function ListaDeCorreos({ correos, primeros = PRIMEROS }: { correos: CorreoDeFicha[]; primeros?: number }) {
  const [todos, setTodos] = useState(false);
  const caben = correos.length <= primeros + 1;
  return (
    <>
      <ul className="ps-hueco" data-testid="correos-recibidos">{(todos || caben ? correos : correos.slice(0, primeros)).map((c) => <Correo key={c.clave} c={c} />)}</ul>
      {!caben && <button type="button" className="ps-suave mt-2 w-full" onClick={() => setTodos((v) => !v)} aria-expanded={todos} data-testid="correos-ver-todos">{todos ? "Ver solo los últimos" : `Ver los ${correos.length}`}</button>}
    </>
  );
}

/** `persona` y `escribir`, donde se le puede enviar uno desde la misma tarjeta: dice además por dónde va y cuál le toca. */
export function CorreosDeFicha({ id, persona, escribir }: { id: number; persona?: PersonaCorreo; escribir?: () => void }) {
  const q = useFichaDeCorreos(id);
  const correos = q.data?.correos ?? [];
  return (
    <section className="ps-tarjeta space-y-3" id="correos-enviados" data-testid="correos-de-ficha">
      <TituloCuenta icono={Mail} nota={correos.length || undefined}>Correos enviados</TituloCuenta>
      {!q.data ? (
        q.error ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="alert">{q.error.message}</p>
            <button type="button" className="ps-suave" onClick={() => void q.refetch()}>Probar otra vez</button>
          </div>
        ) : <div className="h-28 animate-pulse rounded-2xl bg-[var(--ac-sup-2)] motion-reduce:animate-none" role="status" aria-label="Cargando sus correos" />
      ) : correos.length ? (
        <div><ListaDeCorreos correos={correos} /></div>
      ) : (
        <p className="text-sm text-muted-foreground" data-testid="correos-ninguno">Todavía no se le ha enviado ninguno.</p>
      )}
      {q.data && !q.data.recordatorios && <p className="text-[13px] leading-snug text-ac-casi-t">Pidió no recibir recordatorios: solo le llegan los de su cuenta.</p>}
      {q.data && <p className="text-xs leading-snug text-muted-foreground">{DESDE_CUANDO}</p>}
      {persona && escribir && (
        <div className="space-y-2.5 border-t border-[color-mix(in_oklab,var(--ac-borde)_60%,transparent)] pt-3">
          <ChipEtapa etapa={persona.etapa} />
          <p className="text-[13px] leading-snug text-muted-foreground">{`Ahora le toca: «${plantillaDe(correoQueLeToca(persona))!.nombre}». Puedes elegir otro.`}</p>
          <button type="button" className="ps-boton h-11! w-full" onClick={escribir} data-testid="correos-escribir"><Mail aria-hidden="true" /> Enviarle un correo</button>
        </div>
      )}
    </section>
  );
}
