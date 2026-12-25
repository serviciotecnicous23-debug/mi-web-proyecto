// Sitio → Textos (25-dic-2026): el anuncio de la portada, los textos de cada página y el grupo de WhatsApp. Se ve lo que dice
// ahora la web, se cambia en el momento y siempre se puede volver a lo de siempre.
import { useState, type ReactNode } from "react";
import { ExternalLink, FileText, Loader2, Megaphone, PencilLine, RotateCcw, Save, Trash2 } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { Campo, Cargando, Elegir, Linea, Parrafo } from "@/components/admin/campos";
import { useGuardarTexto, useTextosDelPanel } from "@/components/admin/comunidad/api-comunidad";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { TarjetaAnuncio } from "@/components/home/anuncio";
import { useToast } from "@/hooks/use-toast";
import { LUGARES_AVISO } from "@shared/avisos-panel";
import { CLAVE_ANUNCIO, TEXTOS_PANEL, TOPE_ANUNCIO, type Guardado, type TextoPanel, type TextosDelPanel } from "@shared/textos-panel";
import { TEXTOS_ORIGINALES, type Anuncio, type ParTexto } from "@shared/textos-web";
import { diaDeLaSede } from "@shared/visitas";
import "./sitio.css";

const quienYCuando = (g: Guardado) => `Lo cambió ${g.quien ?? "alguien que ya no tiene cuenta"} ${cuandoFue(g.cuando)}`;
const dia = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

export function PanelTextos({ confirmar }: { confirmar: (c: Confirmacion) => void }) {
  const { data, isLoading, error, refetch } = useTextosDelPanel();
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Textos de la web" data-testid="panel-textos">
      <header className="ps-parte">
        <i aria-hidden="true"><FileText /></i>
        <div>
          <h2>Textos de la web</h2>
          <p>Lo que guardas aquí sale en la página en el momento</p>
        </div>
      </header>
      {isLoading ? <Cargando que="los textos" /> : !data ? (
        <div className="ps-tarjeta grid justify-items-start gap-2 text-sm"><p>{error?.message ?? "No se pudieron leer los textos."}</p><button type="button" className="ps-suave" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : (
        <div className="st-textos">
          <div className="grid content-start gap-3">
            <ElAnuncio guardado={data.anuncio} confirmar={confirmar} />
            <ElGrupo guardado={data.whatsapp} confirmar={confirmar} />
          </div>
          <ul className="grid content-start gap-3">
            {TEXTOS_PANEL.map((t) => <UnTexto key={t.clave} t={t} guardado={data.textos[t.clave]} />)}
          </ul>
        </div>
      )}
    </section>
  );
}

const SIN_ANUNCIO: Anuncio = { titulo: "", texto: "", ruta: "", hasta: null };

/** El anuncio: sale arriba de la portada, con cuenta y sin ella, hasta el día que se diga. */
function ElAnuncio({ guardado, confirmar }: { guardado: TextosDelPanel["anuncio"]; confirmar: (c: Confirmacion) => void }) {
  const { toast } = useToast();
  const guardar = useGuardarTexto();
  const [a, setA] = useState<Anuncio | null>(null);
  const hoy = diaDeLaSede();
  const vencido = !!guardado?.hasta && guardado.hasta < hoy;
  const poner = (c: Partial<Anuncio>) => setA((x) => ({ ...(x ?? SIN_ANUNCIO), ...c }));
  const mandar = (cuerpo: Anuncio, listo: string) => guardar.mutate({ clave: CLAVE_ANUNCIO, cuerpo }, { onSuccess: () => { setA(null); toast({ title: listo }); } });
  return (
    <section className="ps-tarjeta grid gap-3" aria-label="El anuncio de la portada" data-testid="texto-anuncio">
      <TituloCuenta icono={Megaphone} nota={guardado && !a ? (vencido ? "Ya terminó" : guardado.hasta ? `Hasta el ${dia(guardado.hasta)}` : "Sin fecha de fin") : undefined}>Anuncio de la portada</TituloCuenta>
      {!a ? (
        guardado ? (
          <>
            <div className={vencido ? "opacity-55" : undefined}><TarjetaAnuncio a={guardado} /></div>
            <p className="text-xs text-muted-foreground">{vencido ? "Ya no se ve en la portada. Cambia el día o quítalo." : `${quienYCuando(guardado)}.`}</p>
            <div className="flex gap-2">
              <button type="button" className="ps-suave flex-1" onClick={() => { guardar.reset(); setA({ titulo: guardado.titulo, texto: guardado.texto, ruta: guardado.ruta, hasta: guardado.hasta }); }} data-testid="anuncio-cambiar"><PencilLine aria-hidden="true" /> Cambiarlo</button>
              <button type="button" className="ps-suave" onClick={() => confirmar({ titulo: "¿Quitar el anuncio?", detalle: "Deja de verse en la portada.", boton: "Sí, quitarlo", accion: () => mandar(SIN_ANUNCIO, "Anuncio quitado") })} disabled={guardar.isPending} data-testid="anuncio-quitar"><Trash2 aria-hidden="true" /> Quitar</button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm leading-snug text-muted-foreground">Sale arriba de la portada para todos, con cuenta y sin ella. Sirve para una vigilia, un viaje o una fecha importante.</p>
            <button type="button" className="ps-boton h-12! w-full" onClick={() => setA(SIN_ANUNCIO)} data-testid="anuncio-poner"><Megaphone aria-hidden="true" /> Poner un anuncio</button>
          </>
        )
      ) : (
        <>
          <Campo id="anuncio-titulo" nombre="Título" valor={a.titulo} tope={TOPE_ANUNCIO.titulo}><Linea id="anuncio-titulo" valor={a.titulo} alCambiar={(titulo) => poner({ titulo })} tope={TOPE_ANUNCIO.titulo} pista="Vigilia este viernes" testId="input-content-title-anuncio_general" /></Campo>
          <Campo id="anuncio-texto" nombre="Qué quieres decir" opcional valor={a.texto} tope={TOPE_ANUNCIO.texto}><Parrafo id="anuncio-texto" valor={a.texto} alCambiar={(texto) => poner({ texto })} tope={TOPE_ANUNCIO.texto} lineas={3} pista="La hora, el lugar y para quién es." testId="input-content-body-anuncio_general" /></Campo>
          <div className="ca-dos">
            <Campo id="anuncio-ruta" nombre="El botón abre"><Elegir id="anuncio-ruta" valor={a.ruta} alCambiar={(ruta) => poner({ ruta })} testId="anuncio-ruta">{LUGARES_AVISO.map((l) => <option key={l.ruta} value={l.ruta}>{l.ruta ? l.texto : "Nada: sin botón"}</option>)}</Elegir></Campo>
            <Campo id="anuncio-hasta" nombre="Se ve hasta" opcional><Linea id="anuncio-hasta" tipo="date" valor={a.hasta ?? ""} alCambiar={(v) => poner({ hasta: v || null })} testId="anuncio-hasta" /></Campo>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-bold">Así se ve</p>
            <TarjetaAnuncio a={{ ...a, titulo: a.titulo.trim() || "El título del anuncio" }} />
          </div>
          <Guardar id="anuncio" pendiente={guardar.isPending} fallo={guardar.error} apagado={a.titulo.trim().length < 3} alCancelar={() => { guardar.reset(); setA(null); }} alGuardar={() => mandar(a, guardado ? "Anuncio cambiado" : "Anuncio puesto")} texto={guardado ? "Guardar" : "Ponerlo en la portada"} />
        </>
      )}
    </section>
  );
}

function Guardar({ id, pendiente, fallo, apagado, alCancelar, alGuardar, texto = "Guardar" }: { id: string; pendiente: boolean; fallo: Error | null; apagado?: boolean; alCancelar: () => void; alGuardar: () => void; texto?: ReactNode }) {
  return (
    <>
      {fallo && <p className="text-sm text-ac-mal-t" role="alert" data-testid={`texto-fallo-${id}`}>{fallo.message}</p>}
      <div className="flex gap-2">
        <button type="button" className="ps-suave h-12!" onClick={alCancelar}>Cancelar</button>
        <button type="button" className="ps-boton h-12! flex-1!" disabled={pendiente || apagado} onClick={alGuardar} data-testid={`button-save-content-${id}`}>{pendiente ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />} {texto}</button>
      </div>
    </>
  );
}

/** Un texto de una página: lo que dice ahora, si es el de siempre y dónde se ve. */
function UnTexto({ t, guardado }: { t: TextoPanel; guardado?: ParTexto & Guardado }) {
  const { toast } = useToast();
  const guardar = useGuardarTexto();
  const original: ParTexto = TEXTOS_ORIGINALES[t.clave];
  const ahora = { titulo: guardado?.titulo ?? original.titulo ?? "", texto: guardado?.texto ?? original.texto ?? "" };
  const [v, setV] = useState<Required<ParTexto> | null>(null);
  const mandar = (cuerpo: ParTexto, listo: string) => guardar.mutate({ clave: t.clave, cuerpo }, { onSuccess: () => { setV(null); toast({ title: listo }); } });
  return (
    <li className="ps-tarjeta grid gap-2.5" data-testid={`content-section-${t.clave}`}>
      <div className="st-cabeza">
        <h3>{t.nombre}</h3>
        <span className="pa-chip" data-s={guardado ? "curso" : "pausa"}>{guardado ? "Cambiado" : "El de siempre"}</span>
      </div>
      <p className="-mt-1.5 text-xs leading-snug text-muted-foreground">{t.donde}</p>
      {!v ? (
        <>
          <blockquote className="st-dice" translate="no">
            {ahora.texto && <p>{ahora.texto}</p>}
            {ahora.titulo && <cite data-solo={!ahora.texto || undefined}>{ahora.titulo}</cite>}
          </blockquote>
          {guardado && <p className="text-xs text-muted-foreground">{`${quienYCuando(guardado)}.`}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ps-suave flex-1" onClick={() => { guardar.reset(); setV(ahora); }} data-testid={`button-edit-content-${t.clave}`}><PencilLine aria-hidden="true" /> Cambiar</button>
            <Link href={t.ruta} className="ps-suave" aria-label={`Ver en la página: ${t.nombre}`}><ExternalLink aria-hidden="true" /> Ver</Link>
            {guardado && <button type="button" className="ps-suave max-sm:w-full" onClick={() => mandar({}, "Volvió a decir lo de siempre")} disabled={guardar.isPending} data-testid={`texto-original-${t.clave}`}><RotateCcw aria-hidden="true" /> Volver al de siempre</button>}
          </div>
          {guardar.error && <p className="text-sm text-ac-mal-t" role="alert">{guardar.error.message}</p>}
        </>
      ) : (
        <>
          {t.texto && <Campo id={`${t.clave}-texto`} nombre={t.texto.nombre} valor={v.texto} tope={t.texto.tope}><Parrafo id={`${t.clave}-texto`} valor={v.texto} alCambiar={(texto) => setV({ ...v, texto })} tope={t.texto.tope} lineas={3} testId={`input-content-body-${t.clave}`} /></Campo>}
          {t.titulo && <Campo id={`${t.clave}-titulo`} nombre={t.titulo.nombre} valor={v.titulo} tope={t.titulo.tope}><Linea id={`${t.clave}-titulo`} valor={v.titulo} alCambiar={(titulo) => setV({ ...v, titulo })} tope={t.titulo.tope} testId={`input-content-title-${t.clave}`} /></Campo>}
          <p className="text-xs leading-snug text-muted-foreground">Si lo dejas vacío, vuelve a decir lo de siempre. Lo que escribas sale igual en las tres lenguas.</p>
          <Guardar id={t.clave} pendiente={guardar.isPending} fallo={guardar.error} alCancelar={() => { guardar.reset(); setV(null); }} alGuardar={() => mandar(v, "Texto guardado")} />
        </>
      )}
    </li>
  );
}

/** El enlace del grupo de WhatsApp del Club de Lectura: lo ven los miembros en la Biblia. */
function ElGrupo({ guardado, confirmar }: { guardado: TextosDelPanel["whatsapp"]; confirmar: (c: Confirmacion) => void }) {
  const { toast } = useToast();
  const guardar = useGuardarTexto();
  const [v, setV] = useState<string | null>(null);
  const mandar = (enlace: string, listo: string) => guardar.mutate({ clave: "whatsapp_group_link", cuerpo: { enlace } }, { onSuccess: () => { setV(null); toast({ title: listo }); } });
  return (
    <section className="ps-tarjeta grid gap-3" aria-label="El grupo de WhatsApp" data-testid="texto-whatsapp">
      <div className="st-cabeza">
        <h3 className="inline-flex items-center gap-2"><SiWhatsapp className="h-5 w-5 text-[#1f9d57]" aria-hidden="true" /> Grupo de WhatsApp</h3>
        {guardado && <span className="pa-chip" data-s="al-dia">Puesto</span>}
      </div>
      <p className="-mt-1.5 text-xs leading-snug text-muted-foreground">El del Club de Lectura: los miembros lo ven en la Biblia, en la parte del club.</p>
      {v === null ? (
        <>
          {guardado ? <p className="truncate rounded-[13px] bg-[var(--ac-sup-2)] px-3 py-2.5 text-sm" translate="no" data-testid="whatsapp-enlace">{guardado.enlace.replace(/^https:\/\//, "")}</p> : <p className="text-sm">Todavía no hay ningún enlace.</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ps-suave flex-1" onClick={() => { guardar.reset(); setV(guardado?.enlace ?? ""); }} data-testid="button-edit-whatsapp"><PencilLine aria-hidden="true" /> {guardado ? "Cambiar" : "Poner el enlace"}</button>
            {guardado && <a href={guardado.enlace} target="_blank" rel="noopener noreferrer" className="ps-suave"><ExternalLink aria-hidden="true" /> Probar</a>}
            {guardado && <button type="button" className="ps-suave" aria-label="Quitar el enlace del grupo" onClick={() => confirmar({ titulo: "¿Quitar el enlace del grupo?", detalle: "Los miembros dejan de verlo en el club. El grupo de WhatsApp sigue igual.", boton: "Sí, quitarlo", accion: () => mandar("", "Enlace quitado") })} data-testid="whatsapp-quitar"><Trash2 aria-hidden="true" /></button>}
          </div>
        </>
      ) : (
        <>
          <Campo id="whatsapp-enlace" nombre="Enlace de invitación" ayuda="En WhatsApp: abre el grupo, toca su nombre, «Invitar con enlace» y «Copiar enlace»."><Linea id="whatsapp-enlace" tipo="url" valor={v} alCambiar={setV} pista="https://chat.whatsapp.com/…" testId="input-whatsapp-link" /></Campo>
          <Guardar id="whatsapp" pendiente={guardar.isPending} fallo={guardar.error} apagado={!v.trim()} alCancelar={() => { guardar.reset(); setV(null); }} alGuardar={() => mandar(v, "Enlace guardado")} />
        </>
      )}
    </section>
  );
}
