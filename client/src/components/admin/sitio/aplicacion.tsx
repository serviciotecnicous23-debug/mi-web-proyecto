// Sitio → Aplicación (26-dic-2026, pedido de Luis: «crear un nuevo espacio de correo electrónico para invitar a la gente a
// que descargue la aplicación»): en qué va en Google Play, quién se anotó para probarla y a quién falta agregar, y las tres
// maneras de invitar: por correo, por WhatsApp y con el código QR. Las reglas están en shared/app-movil.ts
// (docs/aplicacion-en-la-web.md).
import { useMemo, useRef, useState, type ReactNode } from "react";
import { BadgeCheck, ChevronDown, Copy, Download, ExternalLink, Eye, EyeOff, Hourglass, Loader2, MailCheck, MailPlus, QrCode, Send, Smartphone, UserCheck, UserPlus, Users, X, type LucideIcon } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { Cargando } from "@/components/admin/campos";
import { useCorreos } from "@/components/admin/correos/api-correos";
import type { EscribirCorreo } from "@/components/admin/correos/correo-listo";
import { Grupo, gruposCon } from "@/components/admin/correos/panel-correos";
import { cuandoFue, FotoPersona } from "@/components/admin/correos/piezas";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  DIAS_QUE_PIDE_GOOGLE, ENLACE_TIENDA, PERSONAS_QUE_PIDE_GOOGLE, RUTA_APP,
  correosPorAgregar, cuantosProbadores, mensajeParaCompartir,
  type AppDelPanel, type EstadoApp, type Probador,
} from "@shared/app-movil";
import { MAXIMO_POR_SUMAR, MOTIVO_SIN_APROBAR, MOTIVO_SIN_GMAIL, avanceDeLaPrueba, avanceDeLosDias, comoVaLaGente, cuantosLaAbrieron, diasDeLaPrueba, quienesEntran } from "@shared/app-panel";
import { GRUPOS_APP, MAXIMO_DE_INVITACIONES, type PersonaCorreo } from "@shared/correos";
import { useAppDelPanel, useCambiosDeLaApp } from "./api-aplicacion";
import "./sitio.css";

/** Una parte de Google Play Console. Pasa por la entrada de Google: con otra cuenta puesta, ahí mismo se elige la buena. */
const enGoogle = (parte: string) => `https://accounts.google.com/AccountChooser?continue=${encodeURIComponent(`https://play.google.com/console/developers/8674883736489161835/app/4972615910421159782/${parte}`)}`;
const LISTA_EN_GOOGLE = enGoogle("tracks/4699262109243669309?tab=testers");
const REVISION_EN_GOOGLE = enGoogle("publishing");
/** Ahí dice cuántas personas aceptaron la invitación: cuentan desde que la aceptan, aunque no entren con su cuenta de la web. */
const CUENTA_DE_GOOGLE = enGoogle("app-dashboard");

type Confirmar = (c: Confirmacion) => void;

export function PanelAplicacion({ escribir, confirmar }: { escribir: EscribirCorreo; confirmar: Confirmar }) {
  const { data, isLoading, error, refetch } = useAppDelPanel();
  return (
    <section className="pa pa-sitio space-y-3" aria-label="La aplicación" data-testid="panel-aplicacion" data-estado={data?.estado}>
      <header className="ps-parte">
        <i aria-hidden="true"><Smartphone /></i>
        <div>
          <h2>La aplicación</h2>
          <p>Cómo va en Google Play, quién la prueba y cómo invitar</p>
        </div>
      </header>
      {isLoading ? <Cargando que="la aplicación" /> : !data ? (
        <div className="ps-tarjeta grid justify-items-start gap-2 text-sm"><p role="alert">{error?.message ?? "No se pudo cargar."}</p><button type="button" className="ps-suave" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : (
        <div className="sa-partes">
          <EnQueVa d={data} escribir={escribir} confirmar={confirmar} />
          <div className="sa-gente">
            {data.estado === "prueba" && <QuienesLaPrueban d={data} escribir={escribir} confirmar={confirmar} />}
            <InvitarPorCorreo estado={data.estado} escribir={escribir} />
          </div>
          {data.estado !== "apagada" && <ParaCompartir estado={data.estado} />}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- en qué va

const ASPECTO: Record<EstadoApp, { s: string; texto: string; icono: LucideIcon; dice: string }> = {
  prueba: { s: "mirar", texto: "En prueba", icono: Hourglass, dice: "Todavía no sale al buscarla en Google Play. Para publicarla, Google pide esto:" },
  publicada: { s: "al-dia", texto: "Publicada", icono: BadgeCheck, dice: "Ya está en Google Play para todos. En un teléfono Android, los botones de la web y los correos llevan directo a descargarla." },
  apagada: { s: "pausa", texto: "No se ofrece", icono: EyeOff, dice: "La web no la menciona ni invita a nadie. Enciéndela cuando quieras." },
};

/** Deshacer una marca: casi nunca hace falta, así que no compite con los botones. */
const DESHACER = "inline-flex h-10 items-center text-[13px] font-semibold text-muted-foreground underline underline-offset-2";

/** Lo primero: hasta que Google apruebe la prueba nadie la puede instalar. Google no se lo dice a la web: se marca aquí. */
function QueGoogleApruebe({ d, escribir, confirmar }: { d: AppDelPanel; escribir: EscribirCorreo; confirmar: Confirmar }) {
  const { toast } = useToast();
  const { abrirPrueba } = useCambiosDeLaApp();
  const esperan = d.probadores.filter((p) => p.agregada && !p.abierta).map((p) => p.id);
  const aprobada = () => abrirPrueba.mutate(true, {
    onSuccess: () => {
      if (esperan.length) escribir(esperan, "app-instalar", "Ya pueden instalar la aplicación");
      else toast({ title: "Ya se puede instalar", description: "Cuando agregues a alguien, sale el correo para avisarle." });
    },
  });
  return (
    <li data-listo={!!d.abierta || undefined} data-testid="app-revision">
      <i aria-hidden="true">1</i>
      <div>
        <b>Que Google apruebe la prueba</b>
        {d.abierta ? <small>{`Aprobada. Se marcó ${cuandoFue(d.abierta.cuando)}.`}</small> : <small>La está revisando y puede tardar hasta 7 días. Mientras tanto se pueden anotar, pero nadie la puede instalar. Ya está cuando Google Play deja de decir «Cambios en revisión».</small>}
        <div className={d.abierta ? undefined : "mt-1 flex flex-wrap gap-2"}>
          {d.abierta ? (
            <button type="button" className={DESHACER} disabled={abrirPrueba.isPending} onClick={() => abrirPrueba.mutate(false)} data-testid="app-sin-aprobar">Se marcó por error</button>
          ) : (
            <>
              <a href={REVISION_EN_GOOGLE} target="_blank" rel="noopener noreferrer" className="ps-suave" data-testid="app-ver-revision"><ExternalLink aria-hidden="true" /> Ver si ya está</a>
              <button type="button" className="ps-suave" data-tono="bien" disabled={abrirPrueba.isPending} data-testid="app-aprobada"
                onClick={() => confirmar({ titulo: "¿Google ya aprobó la prueba?", detalle: esperan.length ? "Se abre la instalación y sale el correo para quienes ya agregaste. Antes de enviarlo lo ves." : "Se abre la instalación para quienes agregues.", boton: "Sí, ya la aprobó", accion: aprobada })}><BadgeCheck aria-hidden="true" /> Ya la aprobó</button>
            </>
          )}
        </div>
        {abrirPrueba.error && <small className="text-ac-mal-t" role="alert">{abrirPrueba.error.message}</small>}
      </div>
    </li>
  );
}

/** Lo segundo y lo tercero: las doce personas, y los catorce días que corren desde que Google las cuenta. Eso también se marca aquí. */
function LasDoceYLosDias({ d }: { d: AppDelPanel }) {
  const { toast } = useToast();
  const { marcarDoce } = useCambiosDeLaApp();
  const n = cuantosLaAbrieron(d.probadores);
  const dias = d.doce ? diasDeLaPrueba(d.doce.cuando) : null;
  const cumplidos = dias?.van === DIAS_QUE_PIDE_GOOGLE;
  const contadas = () => marcarDoce.mutate(true, { onSuccess: () => toast({ title: `Ya corren los ${DIAS_QUE_PIDE_GOOGLE} días`, description: avanceDeLosDias(new Date().toISOString()) }) });
  return (
    <>
      <li data-listo={!!d.doce || n >= PERSONAS_QUE_PIDE_GOOGLE || undefined} data-testid="app-doce">
        <i aria-hidden="true">2</i>
        <div>
          <b>{`${PERSONAS_QUE_PIDE_GOOGLE} personas que la instalen`}</b>
          {d.doce ? (
            <>
              <small>{`Google ya las contó. Se marcó ${cuandoFue(d.doce.cuando)}.`}</small>
              <small>{`${n === 1 ? "1 entró" : `${n} entraron`} con su cuenta: ${n === 1 ? "sale" : "salen"} abajo, con su nombre. Google no dice quiénes son las demás.`}</small>
              <div><button type="button" className={DESHACER} disabled={marcarDoce.isPending} onClick={() => marcarDoce.mutate(false)} data-testid="app-sin-doce">Se marcó por error</button></div>
            </>
          ) : (
            <>
              <span className="pa-barra" role="img" aria-label={`${n} de ${PERSONAS_QUE_PIDE_GOOGLE}`}><span style={{ width: `${Math.min(100, (n / PERSONAS_QUE_PIDE_GOOGLE) * 100)}%` }} /></span>
              <small data-testid="app-avance">{avanceDeLaPrueba(cuantosProbadores(d.probadores), n)}</small>
              {d.abierta && (
                <>
                  <small>Aquí salen las que ya entraron con su cuenta. Google cuenta desde que aceptan la invitación, así que su número puede ser distinto: cuando llega, tacha la línea de los {PERSONAS_QUE_PIDE_GOOGLE} probadores.</small>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <a href={CUENTA_DE_GOOGLE} target="_blank" rel="noopener noreferrer" className="ps-suave" data-testid="app-cuenta-google"><ExternalLink aria-hidden="true" /> Ver cuántas lleva Google</a>
                    <button type="button" className="ps-suave" data-tono="bien" disabled={marcarDoce.isPending} onClick={contadas} data-testid="app-ya-doce"><BadgeCheck aria-hidden="true" /> {`Ya contó ${PERSONAS_QUE_PIDE_GOOGLE}`}</button>
                  </div>
                </>
              )}
            </>
          )}
          {marcarDoce.error && <small className="text-ac-mal-t" role="alert">{marcarDoce.error.message}</small>}
        </div>
      </li>
      <li data-listo={cumplidos || undefined} data-testid="app-dias">
        <i aria-hidden="true">3</i>
        <div>
          <b>{`${DIAS_QUE_PIDE_GOOGLE} días seguidos sin quitarla`}</b>
          {d.doce && dias ? (
            <>
              <span className="pa-barra" role="img" aria-label={`${dias.van} de ${DIAS_QUE_PIDE_GOOGLE} días`}><span style={{ width: `${(dias.van / DIAS_QUE_PIDE_GOOGLE) * 100}%` }} /></span>
              <small>{avanceDeLosDias(d.doce.cuando)}</small>
              {!cumplidos && <small>Si quedan menos de {PERSONAS_QUE_PIDE_GOOGLE}, Google vuelve a contar los días: conviene que la acepten algunas más.</small>}
            </>
          ) : (
            <small>Google los cuenta desde que ya son {PERSONAS_QUE_PIDE_GOOGLE}.</small>
          )}
        </div>
      </li>
      <li>
        <i aria-hidden="true">4</i>
        <div>
          <b>Pedir que la publiquen</b>
          <small>Se pide en Google Play; la revisan en unos 7 días. La web lo nota sola y cambia los botones.</small>
          {cumplidos && <div className="mt-1"><a href={CUENTA_DE_GOOGLE} target="_blank" rel="noopener noreferrer" className="ps-suave" data-tono="bien" data-testid="app-pedir"><ExternalLink aria-hidden="true" /> Pedirla en Google Play</a></div>}
        </div>
      </li>
    </>
  );
}

function EnQueVa({ d, escribir, confirmar }: { d: AppDelPanel; escribir: EscribirCorreo; confirmar: Confirmar }) {
  const { toast } = useToast();
  const { ofrecer } = useCambiosDeLaApp();
  const { s, texto, icono: Icono, dice } = ASPECTO[d.estado];
  const cambiar = (si: boolean) => ofrecer.mutate(si, { onSuccess: () => toast({ title: si ? "La web la ofrece otra vez" : "La web ya no la ofrece" }) });
  return (
    <section className="ps-tarjeta grid content-start gap-3" aria-label="En qué va" data-testid="app-estado">
      <TituloCuenta icono={Smartphone} nota={<span className="pa-chip" data-s={s}><Icono aria-hidden="true" />{texto}</span>}>En qué va</TituloCuenta>
      <p className="text-sm leading-snug">{dice}</p>
      {d.estado === "prueba" && (
        <ol className="sa-pide">
          <QueGoogleApruebe d={d} escribir={escribir} confirmar={confirmar} />
          <LasDoceYLosDias d={d} />
        </ol>
      )}
      <div className="ca-si">
        <label htmlFor="app-ofrecer"><b>Ofrecerla en la web</b><small>{d.estado === "apagada" ? "Ahora no aparece en ninguna parte." : "Sale en la portada, en el inicio de los miembros, en «Más» y al pie."}</small></label>
        <Switch
          id="app-ofrecer"
          checked={d.estado !== "apagada"}
          disabled={ofrecer.isPending}
          onCheckedChange={(si) => (si ? cambiar(true) : confirmar({ titulo: "¿Dejar de ofrecer la aplicación?", detalle: "Se quitan los botones de la web y no se puede invitar a nadie. Quien ya la tiene la sigue usando.", boton: "Sí, dejar de ofrecerla", accion: () => cambiar(false) }))}
          data-testid="app-ofrecer"
        />
      </div>
      {ofrecer.error && <p className="text-sm text-ac-mal-t" role="alert">{ofrecer.error.message}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground" data-testid="app-la-usan">{d.laUsan === 0 ? "Nadie con cuenta la ha abierto todavía." : d.laUsan === 1 ? "1 persona con cuenta ya la abrió." : `${d.laUsan} personas con cuenta ya la abrieron.`}</span>
        {d.enLaTienda && <a href={ENLACE_TIENDA} target="_blank" rel="noopener noreferrer" className="ps-suave"><ExternalLink aria-hidden="true" /> Google Play</a>}
        <Link href={RUTA_APP} className="ps-suave"><Eye aria-hidden="true" /> Ver su página</Link>
      </div>
      {d.cambiado && (d.cambiado.quien || d.estado === "publicada") && <p className="-mt-1 text-xs text-muted-foreground">{d.cambiado.quien ? `Lo cambió ${d.cambiado.quien} ${cuandoFue(d.cambiado.cuando)}.` : `La web notó que Google la publicó ${cuandoFue(d.cambiado.cuando)}.`}</p>}
    </section>
  );
}

// ---------------------------------------------------------------- quiénes la prueban

const DE_A = 12;
/** En qué va cada persona de la prueba. */
function comoVa(p: Probador, sePuede: boolean): { s: string; texto: string } {
  if (p.abierta) return { s: "al-dia", texto: p.dias === 1 ? "La abrió 1 día" : `La abrió ${p.dias} días` };
  if (!p.agregada) return { s: "mirar", texto: "Por agregar" };
  return { s: "sin-empezar", texto: sePuede ? "Le falta instalarla" : "Espera a Google" };
}

/** Una parte de la gente de la prueba: quienes ya la abrieron, o quienes todavía no. */
function ParteDeLaGente({ titulo, gente, prueba, fila }: { titulo: string; gente: Probador[]; prueba: string; fila: (p: Probador) => ReactNode }) {
  const [cuantos, setCuantos] = useState(DE_A);
  if (!gente.length) return null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5" data-testid={prueba} data-n={gente.length}>
      <h4 className="px-0.5 text-sm font-bold">{`${titulo} (${gente.length})`}</h4>
      <ul className="ps-hueco sa-lista">{gente.slice(0, cuantos).map(fila)}</ul>
      {gente.length > cuantos && <button type="button" className="ps-suave h-11! w-full" onClick={() => setCuantos((n) => n + 30)}>{`Ver más (quedan ${gente.length - cuantos})`}</button>}
    </div>
  );
}

function QuienesLaPrueban({ d, escribir, confirmar }: { d: AppDelPanel; escribir: EscribirCorreo; confirmar: Confirmar }) {
  const { toast } = useToast();
  const { quitar, agregados } = useCambiosDeLaApp();
  const nuevas = d.probadores.filter((p) => !p.agregada);
  const [sumando, setSumando] = useState(false);
  const tarjeta = useRef<HTMLElement>(null);
  // lo que sigue (copiar los correos) sale arriba de la tarjeta: se la lleva a la vista
  const sumadas = () => {
    setSumando(false);
    requestAnimationFrame(() => tarjeta.current?.scrollIntoView({ block: "start" }));
  };
  // se pide desde aquí: al terminar ya no hay nadie por agregar y esa parte desaparece
  const yaLasAgregue = () => agregados.mutate(nuevas.map((p) => p.id), {
    onSuccess: ({ ids }) => {
      if (!ids.length) return;
      if (d.abierta) escribir(ids, "app-instalar", "Ya pueden instalar la aplicación");
      else toast({ title: ids.length === 1 ? "Quedó en la lista" : "Quedaron en la lista", description: "Cuando Google apruebe la prueba, sale el correo para avisar." });
    },
  });
  const { yaLaAbrieron, todaviaNo } = comoVaLaGente(d.probadores);
  const fila = (p: Probador) => {
    const { s, texto } = comoVa(p, !!d.abierta);
    return (
      <li key={p.id} data-testid="app-probador" data-directa={p.directa || undefined}>
        <FotoPersona p={p} className="h-9 w-9" />
        <div>
          <b>{p.nombre}</b>
          {p.correo && <small translate="no">{p.correo}</small>}
          <span className="pa-chip" data-s={s}>{texto}</span>
          {p.abierta && <small className="mt-1">{`La última vez, ${cuandoFue(p.abierta)}`}</small>}
          {p.directa && <small>La agregaste directo en Google Play</small>}
          {d.abierta && p.agregada && !p.abierta && <button type="button" className="ps-suave mt-2 h-11!" onClick={() => escribir([p.id], "app-instalar")} aria-label={`Enviarle el enlace a ${p.nombre}`} data-testid="app-enviar-enlace"><Send aria-hidden="true" /> Enviarle el enlace</button>}
        </div>
        {!p.directa && (
          <button
            type="button"
            className="ps-redondo"
            data-tono="gris"
            disabled={quitar.isPending}
            onClick={() => confirmar({
              titulo: `¿Quitar a ${p.nombre} de la prueba?`,
              detalle: p.agregada ? "Sale de esta lista. Para que ya no pueda instalarla, borra también su correo en Google Play." : "Sale de esta lista. Si quiere, puede anotarse otra vez.",
              boton: "Sí, quitar",
              accion: () => quitar.mutate(p.id, { onSuccess: () => toast({ title: "Ya no está en la lista" }), onError: (e) => toast({ title: "No se pudo", description: e.message, variant: "destructive" }) }),
            })}
            aria-label={`Quitar a ${p.nombre}`}
            title="Quitar"
            data-testid="app-quitar"
          ><X aria-hidden="true" /></button>
        )}
      </li>
    );
  };
  return (
    <section ref={tarjeta} className="ps-tarjeta grid scroll-mt-20 grid-cols-[minmax(0,1fr)] content-start gap-3" aria-label="Quiénes la prueban" data-testid="app-probadores" data-n={d.probadores.length}>
      <TituloCuenta icono={Users} nota={`${cuantosProbadores(d.probadores)} en la lista`}>Quiénes la prueban</TituloCuenta>
      {nuevas.length > 0 && <PorAgregar key={nuevas.map((p) => p.id).join("-")} nuevas={nuevas} abierta={!!d.abierta} alAgregar={yaLasAgregue} agregando={agregados.isPending} fallo={agregados.error} />}
      {sumando ? (
        <SumarPersonas d={d} cerrar={() => setSumando(false)} listo={sumadas} />
      ) : (
        <button type="button" className="ps-suave h-11! w-full" onClick={() => setSumando(true)} data-testid="app-sumar"><UserPlus aria-hidden="true" /> Sumar personas</button>
      )}
      {!d.probadores.length ? (
        <p className="text-sm leading-snug text-muted-foreground">Todavía no hay nadie en la lista. Súmalos con «Sumar personas», o que cada quien se anote en la página de la aplicación con el correo de Google de su teléfono Android: invítalos por correo o por WhatsApp.</p>
      ) : (
        <>
          <ParteDeLaGente titulo="Ya la abrieron" gente={yaLaAbrieron} prueba="app-ya-la-abrieron" fila={fila} />
          <ParteDeLaGente titulo="Todavía no la abren" gente={todaviaNo} prueba="app-todavia-no" fila={fila} />
        </>
      )}
    </section>
  );
}

/**
 * Sumar a la prueba a quienes ya tienen cuenta, con el Gmail de ella: los inscritos en la academia vienen marcados y las
 * demás cuentas, plegadas y sin marcar. Lo que sigue es lo de siempre: copiar los correos, ponerlos en Google Play y avisar.
 */
function SumarPersonas({ d, cerrar, listo }: { d: AppDelPanel; cerrar: () => void; listo: () => void }) {
  const { toast } = useToast();
  const { sumar } = useCambiosDeLaApp();
  const { data, isLoading, error, refetch } = useCorreos();
  /** A quién se le cambió la marca con la que venía. */
  const [cambiadas, setCambiadas] = useState<ReadonlySet<number>>(new Set());
  const [verOtras, setVerOtras] = useState(false);
  const { inscritas, otras, sinGmail, sinAprobar } = useMemo(() => {
    const enLaAcademia = (p: PersonaCorreo) => p.etapa !== "sin-inscribirse";
    // primero los inscritos: entre dos cuentas con el mismo correo, sale la de la academia
    const todas = [...(data?.personas ?? [])].sort((a, b) => Number(enLaAcademia(b)) - Number(enLaAcademia(a)) || b.desde.localeCompare(a.desde));
    const { entran, fuera } = quienesEntran(todas.map((p) => ({ id: p.id, nombre: p.nombre, correo: p.correo, activa: true, aprobada: p.aprobada })), d.probadores);
    const van = new Set(entran.map((p) => p.id));
    const porNombre = (a: PersonaCorreo, b: PersonaCorreo) => a.nombre.localeCompare(b.nombre, "es");
    const sin = (motivo: string) => {
      const ids = new Set(fuera.filter((x) => x.motivo === motivo).map((x) => x.id));
      return todas.filter((p) => enLaAcademia(p) && ids.has(p.id)).sort(porNombre).map((p) => p.nombre);
    };
    return {
      inscritas: todas.filter((p) => van.has(p.id) && enLaAcademia(p)).sort(porNombre),
      otras: todas.filter((p) => van.has(p.id) && !enLaAcademia(p)).sort(porNombre),
      sinGmail: sin(MOTIVO_SIN_GMAIL),
      sinAprobar: sin(MOTIVO_SIN_APROBAR),
    };
  }, [data, d.probadores]);
  const elegidas = [...inscritas.filter((p) => !cambiadas.has(p.id)), ...otras.filter((p) => cambiadas.has(p.id))].map((p) => p.id);
  const marcar = (id: number) => setCambiadas((antes) => {
    const ahora = new Set(antes);
    if (!ahora.delete(id)) ahora.add(id);
    return ahora;
  });
  const enviar = () => sumar.mutate(elegidas, {
    onSuccess: ({ ids, fuera }) => {
      toast({
        title: !ids.length ? "No se sumó a nadie" : ids.length === 1 ? "Se sumó 1 persona" : `Se sumaron ${ids.length} personas`,
        description: fuera.length ? fuera.map((x) => (x.nombre ? `${x.nombre}: ${x.motivo}` : x.motivo)).join(" ") : undefined,
      });
      listo();
    },
  });
  const filas = (gente: PersonaCorreo[], marcadas: boolean) => (
    <ul className="max-h-[16.5rem] overflow-y-auto overscroll-contain">
      {gente.map((p) => (
        <li key={p.id}>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5 text-sm">
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary" checked={marcadas !== cambiadas.has(p.id)} onChange={() => marcar(p.id)} data-testid="app-elegir" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium [overflow-wrap:anywhere]">{p.nombre}</span>
              <span className="block truncate text-xs text-muted-foreground" translate="no">{p.app.gmail}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ps-hueco grid grid-cols-[minmax(0,1fr)] gap-2.5" data-testid="app-selector">
      {isLoading ? <Cargando que="las personas" /> : !data ? (
        <div className="grid justify-items-start gap-2 text-sm"><p role="alert">{error?.message ?? "No se pudo cargar."}</p><button type="button" className="ps-suave h-11!" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : (
        <>
          <div data-testid="app-inscritas">
            <h4 className="text-sm font-bold">{`Inscritos en la academia (${inscritas.length})`}</h4>
            {inscritas.length ? filas(inscritas, true) : <p className="py-1.5 text-sm text-muted-foreground">No queda ningún inscrito por sumar.</p>}
          </div>
          {sinGmail.length > 0 && (
            <p className="text-xs leading-snug text-muted-foreground" data-testid="app-sin-gmail">
              {sinGmail.length === 1 ? "1 inscrito no tiene Gmail en su cuenta. Pídele el suyo: " : `${sinGmail.length} inscritos no tienen Gmail en su cuenta. Pídeles el suyo: `}
              <span translate="no">{sinGmail.join(", ")}</span>.
            </p>
          )}
          {sinAprobar.length > 0 && (
            <p className="text-xs leading-snug text-muted-foreground" data-testid="app-sin-aprobar-cuenta">
              {sinAprobar.length === 1 ? "1 inscrito tiene la cuenta sin aprobar y no sale aquí: " : `${sinAprobar.length} inscritos tienen la cuenta sin aprobar y no salen aquí: `}
              <span translate="no">{sinAprobar.join(", ")}</span>.
            </p>
          )}
          {otras.length > 0 && (
            <div>
              <button type="button" className="ps-suave h-11! w-full" aria-expanded={verOtras} onClick={() => setVerOtras((v) => !v)} data-testid="app-otras">{`Otras cuentas (${otras.length})`} <ChevronDown className={verOtras ? "rotate-180" : undefined} aria-hidden="true" /></button>
              {verOtras && filas(otras, false)}
            </div>
          )}
          {elegidas.length > MAXIMO_POR_SUMAR && <p className="text-sm text-ac-mal-t" role="alert">{`Se suman ${MAXIMO_POR_SUMAR} como mucho cada vez: quita algunas marcas.`}</p>}
        </>
      )}
      {sumar.error && <p className="text-sm text-ac-mal-t" role="alert">{sumar.error.message}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ps-boton h-11! flex-1!" disabled={!data || !elegidas.length || elegidas.length > MAXIMO_POR_SUMAR || sumar.isPending} onClick={enviar} data-testid="app-sumar-ya">
          {sumar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />} {`Sumar a ${elegidas.length}`}
        </button>
        <button type="button" className="ps-suave h-11!" onClick={cerrar} data-testid="app-sumar-cerrar">Cancelar</button>
      </div>
    </div>
  );
}

/** Los correos que faltan en la lista de Google Play, en tres toques: copiarlos, pegarlos allá y avisarles. */
function PorAgregar({ nuevas, abierta, alAgregar, agregando, fallo }: { nuevas: Probador[]; abierta: boolean; alAgregar: () => void; agregando: boolean; fallo: Error | null }) {
  const { toast } = useToast();
  const [copiados, setCopiados] = useState(false);
  const correos = correosPorAgregar(nuevas);
  const uno = correos.length === 1;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(correos.join(", "));
      setCopiados(true);
    } catch {
      toast({ title: "No se pudo copiar", description: "Mantén el dedo sobre los correos de abajo para copiarlos.", variant: "destructive" });
    }
  };
  return (
    <div className="sa-nuevas" data-testid="app-por-agregar">
      <h4>{uno ? "Hay 1 correo por agregar en Google Play" : `Hay ${correos.length} correos por agregar en Google Play`}</h4>
      <ol>
        <li>
          <i aria-hidden="true">1</i>
          <div>
            <p translate="no" className="sa-correos">{correos.join(", ")}</p>
            <button type="button" className="ps-suave" data-tono={copiados ? "bien" : undefined} onClick={() => void copiar()} data-testid="app-copiar-correos">{copiados ? <MailCheck aria-hidden="true" /> : <Copy aria-hidden="true" />} {copiados ? "Copiado" : uno ? "Copiar el correo" : "Copiar los correos"}</button>
          </div>
        </li>
        <li>
          <i aria-hidden="true">2</i>
          <div>
            <p>Abre Google Play con tu cuenta. En «Probadores de la app» toca la flecha, pega {uno ? "el correo" : "los correos"}, presiona Intro y toca «Guardar cambios».</p>
            <a href={LISTA_EN_GOOGLE} target="_blank" rel="noopener noreferrer" className="ps-suave" data-testid="app-abrir-google"><ExternalLink aria-hidden="true" /> Abrir Google Play</a>
          </div>
        </li>
        <li>
          <i aria-hidden="true">3</i>
          <div>
            <p>{!abierta ? (uno ? "Cuando ya esté, márcalo aquí. Le escribes cuando Google apruebe la prueba." : "Cuando ya estén, márcalos aquí. Les escribes cuando Google apruebe la prueba.") : uno ? "Cuando ya esté, avísale que la puede instalar. El correo ya está escrito." : "Cuando ya estén, avísales que la pueden instalar. El correo ya está escrito."}</p>
            <button type="button" className="ps-boton" onClick={alAgregar} disabled={agregando} data-testid="app-agregados">{agregando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UserCheck aria-hidden="true" />} {uno ? "Ya lo agregué" : "Ya los agregué"}</button>
          </div>
        </li>
      </ol>
      {fallo && <p className="text-sm text-ac-mal-t" role="alert">{fallo.message}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- las tres maneras de invitar

function InvitarPorCorreo({ estado, escribir }: { estado: EstadoApp; escribir: EscribirCorreo }) {
  const { data, isLoading, error, refetch } = useCorreos();
  const grupos = useMemo(() => gruposCon(GRUPOS_APP, data?.personas ?? []), [data]);
  if (estado === "apagada") return null;
  return (
    <section className="space-y-2" aria-label="Invitar por correo" data-testid="app-correos">
      <h3 className="sa-titulo"><MailPlus aria-hidden="true" /> Invitar por correo</h3>
      {isLoading ? <Cargando que="las personas" /> : !data ? (
        <div className="ps-tarjeta grid justify-items-start gap-2 text-sm"><p role="alert">{error?.message ?? "No se pudo cargar."}</p><button type="button" className="ps-suave" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : !grupos.length ? (
        <p className="ps-tarjeta text-sm text-muted-foreground">{estado === "prueba" ? "No queda nadie por invitar: todos se anotaron ya." : "No queda nadie por invitar: todos la abrieron ya."}</p>
      ) : (
        <>
          {grupos.map(({ g, gente }) => <Grupo key={g.id} g={g} gente={gente} escribir={escribir} />)}
          <p className="px-0.5 text-xs leading-snug text-muted-foreground">{`Antes de enviar ves el correo y puedes cambiarlo. Salen hasta ${MAXIMO_DE_INVITACIONES} por envío, porque el servicio de correo tiene un límite por día.`}</p>
        </>
      )}
    </section>
  );
}

function ParaCompartir({ estado }: { estado: EstadoApp }) {
  const { toast } = useToast();
  const base = useCorreos().data?.base ?? window.location.origin;
  const mensaje = mensajeParaCompartir(estado, base);
  // en WhatsApp, lo que va entre asteriscos sale en negrita
  const [titulo, ...parrafos] = mensaje.split("\n\n");
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensaje);
      toast({ title: "Mensaje copiado", description: "Pégalo donde quieras." });
    } catch {
      toast({ title: "No se pudo copiar", description: "Usa el botón de WhatsApp.", variant: "destructive" });
    }
  };
  return (
    <section className="ps-tarjeta grid content-start gap-3" aria-label="Para WhatsApp y para imprimir" data-testid="app-compartir">
      <TituloCuenta icono={QrCode}>Para WhatsApp y para imprimir</TituloCuenta>
      <blockquote className="st-dice grid gap-2" translate="no">
        <p><b>{titulo.replace(/\*/g, "")}</b></p>
        {parrafos.map((p) => <p key={p}>{p}</p>)}
      </blockquote>
      <div className="flex gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer" className="ps-suave h-12! flex-1" data-tono="bien" data-testid="app-whatsapp"><SiWhatsapp aria-hidden="true" /> Enviarlo por WhatsApp</a>
        <button type="button" className="ps-suave h-12!" onClick={() => void copiar()} aria-label="Copiar el mensaje" title="Copiar el mensaje"><Copy aria-hidden="true" /></button>
      </div>
      <div className="sa-qr">
        <img src="/app/qr.svg" alt="Código QR de la aplicación" width={132} height={132} loading="lazy" />
        <div>
          <b>El código QR</b>
          <p>Para la pantalla del culto o un volante. Al apuntarle con la cámara, abre la aplicación. No cambia cuando se publique.</p>
          <a href="/app/qr.png" download="aplicacion-avivando-el-fuego.png" className="ps-suave" data-testid="app-qr"><Download aria-hidden="true" /> Descargarlo</a>
        </div>
      </div>
    </section>
  );
}
