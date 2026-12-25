// La inscripción en la academia: un asistente corto (tus datos y la confirmación, con el reglamento y el código de honor)
// que da el número de matrícula, la promoción y el carné (server/academia-inscripcion.ts) y termina en la primera
// materia, de un toque. Queda aprobada al instante. Es la página a la que llega quien acaba de crear su cuenta (24-dic:
// «que lo próximo que vea sea el proceso de inscripción»; `nuevo=1`, lib/login-redirect.ts).
// La misma página sirve para completar la ficha (quien se matriculó antes de que existiera) y para corregirla.
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, ChevronDown, ClipboardCheck, GraduationCap, IdCard, Layers, MailCheck, Pencil, ScrollText, ShieldCheck, Smartphone, UserRound,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { ETAPAS, LEMA, NIVELES_N, NOMBRE_ACADEMIA, type MatriculaInfo } from "@shared/academia-base";
import { CODIGO_HONOR, REGLAMENTO } from "@shared/academia-reglamento";
import {
  BAUTISMO, COMO_CONOCIO, LIMITES, PAISES, TIEMPO_FE, etiquetaDe, nombreCompleto, validarFicha,
  type ErroresFicha, type FichaInscripcion, type FichaVista, type IglesiaOpcion,
} from "@shared/academia-inscripcion";
import { inscribirme, useInscripcion, useMateria, type ResultadoInscripcion } from "@/components/academia/api";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { DatosMateria, GuiaDice, LeccionesALaVista, LoQueAprendes } from "@/components/academia/materia-a-la-vista";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { Recorrido } from "@/components/academia/recorrido";
import { useAuth } from "@/hooks/use-auth";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { Volver } from "@/components/volver";

type Paso = "bienvenida" | "datos" | "confirmar" | "listo";
const BORRADOR = "academia-ficha-borrador";
const CAMPOS: (keyof FichaInscripcion)[] = [
  "nombres", "apellidos", "pais", "ciudad", "telefono", "nacimiento", "iglesiaId", "iglesiaOtra", "pastor", "tiempoFe", "bautismo", "ministerio", "comoConocio", "espera",
];
/** Lo que se ve de entrada; lo demás se abre con «Agregar más datos». */
const PRINCIPALES: (keyof FichaInscripcion)[] = ["nombres", "apellidos", "pais", "iglesiaId", "iglesiaOtra", "tiempoFe"];
const SELECT =
  "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-[16px] ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
const fechaNacimiento = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const hoyIso = () => new Date().toISOString().slice(0, 10);

/** La vuelta a donde estaba (solo dentro de la academia). */
function volverDe(search: string): string | null {
  const v = new URLSearchParams(search).get("volver");
  return v && v.startsWith("/academia") && !v.startsWith("//") ? v : null;
}

function soloFicha(f: FichaVista): FichaInscripcion {
  const { iglesiaNombre: _n, foto: _f, creada: _c, actualizada: _a, ...ficha } = f;
  return ficha;
}

function leerBorrador(): FichaInscripcion | null {
  try {
    const t = sessionStorage.getItem(BORRADOR);
    return t ? (JSON.parse(t) as FichaInscripcion) : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- piezas

function Campo({ id, etiqueta, obligatorio, ayuda, error, children }: { id: string; etiqueta: string; obligatorio?: boolean; ayuda?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium block">
        {etiqueta}
        {obligatorio && <span className="text-ac-pri-texto" aria-hidden="true"> *</span>}
        {obligatorio && <span className="sr-only"> (obligatorio)</span>}
      </label>
      {children}
      {ayuda && !error && <p id={`${id}-ayuda`} className="text-xs text-muted-foreground">{ayuda}</p>}
      {error && <p id={`${id}-error`} className="text-xs text-ac-mal-t" role="alert">{error}</p>}
    </div>
  );
}

const describe = (id: string, error?: string, ayuda?: boolean) => (error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined);

function Opciones({ id, etiqueta, obligatorio, opciones, valor, cambiar, error }: {
  id: string; etiqueta: string; obligatorio?: boolean; opciones: readonly { id: string; texto: string }[]; valor: string; cambiar: (v: string) => void; error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium" id={`${id}-etiqueta`}>
        {etiqueta}
        {obligatorio && <span className="text-ac-pri-texto" aria-hidden="true"> *</span>}
      </p>
      <div id={id} role="radiogroup" aria-labelledby={`${id}-etiqueta`} aria-required={obligatorio} aria-invalid={!!error} tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={valor === o.id}
            onClick={() => cambiar(valor === o.id && !obligatorio ? "" : o.id)}
            className={`rounded-full px-4 py-2 text-sm border transition-colors ${valor === o.id ? "bg-ac-pri border-ac-pri text-white" : "border-border hover:border-ac-pri"}`}
            data-testid={`${id}-${o.id}`}
          >
            {o.texto}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-ac-mal-t" role="alert">{error}</p>}
    </div>
  );
}

function Seccion({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <section className="glass-card p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-lg">{titulo}</h3>
        {nota && <p className="text-sm text-muted-foreground">{nota}</p>}
      </div>
      {children}
    </section>
  );
}

/** Los datos de la ficha, para revisarlos antes de confirmar y en la inscripción ya hecha. */
function ResumenFicha({ f, iglesias, iglesiaNombre, soloLlenas = false }: { f: FichaInscripcion; iglesias: IglesiaOpcion[]; iglesiaNombre?: string | null; soloLlenas?: boolean }) {
  const iglesia = (f.iglesiaId ? iglesiaNombre ?? iglesias.find((i) => i.id === f.iglesiaId)?.nombre : f.iglesiaOtra) || "";
  const filas: [string, string][] = [
    ["Nombre completo", nombreCompleto(f)],
    ["País y ciudad", [f.pais, f.ciudad].filter(Boolean).join(" · ")],
    ["Teléfono o WhatsApp", f.telefono],
    ["Fecha de nacimiento", f.nacimiento ? fechaNacimiento(f.nacimiento) : ""],
    ["Iglesia", [iglesia, f.pastor ? `Pastor o líder: ${f.pastor}` : ""].filter(Boolean).join(" · ")],
    ["Tiempo en la fe", etiquetaDe(TIEMPO_FE, f.tiempoFe)],
    ["Bautismo en agua", etiquetaDe(BAUTISMO, f.bautismo)],
    ["Sirve en", f.ministerio],
    ["Conoció la academia por", etiquetaDe(COMO_CONOCIO, f.comoConocio)],
    ["Lo que espera aprender", f.espera],
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-2 text-[15px]" data-testid="inscripcion-resumen">
      {(soloLlenas ? filas.slice(1).filter(([, v]) => v) : filas).map(([k, v]) => (
        <div key={k} className={k === "Lo que espera aprender" ? "sm:col-span-2" : ""}>
          <dt className="text-xs text-muted-foreground">{k}</dt>
          <dd className={v ? "whitespace-pre-line break-words" : "text-muted-foreground"}>{v || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function AvisoPrivacidad() {
  return (
    <aside className="glass-card p-5 border border-ac-bien-b/40 text-sm space-y-2" data-testid="inscripcion-privacidad">
      <p className="font-semibold flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-ac-bien-b" /> Tus datos, protegidos</p>
      <p>
        Los ven la Administración de la academia y, si eliges una iglesia aliada, quienes la dirigen. Se usan solo para acompañarte en tus estudios y para tus
        documentos: no se publican ni se comparten con nadie más.
      </p>
      <p className="text-muted-foreground">Puedes corregirlos cuando quieras. Si borras tu cuenta, tu ficha se borra con ella.</p>
    </aside>
  );
}

// ---------------------------------------------------------------- los pasos

function Bienvenida({ empezar, sinSesion, volver }: { empezar: () => void; sinSesion: boolean; volver: string | null }) {
  const tarjetas = [
    { icono: Layers, titulo: `${NIVELES_N.length} niveles en ${ETAPAS.length} etapas`, texto: `${ETAPAS.map((e) => e.nombre).join(", ").replace(/, ([^,]*)$/, " y $1")}: del nuevo creyente al obrero, al maestro y al pastor.` },
    { icono: Smartphone, titulo: "A tu ritmo, desde el teléfono", texto: "Lecciones de unos 6 a 25 minutos (cada una dice cuánto pide), con lectura, voz, video y prácticas. Es gratuita." },
    { icono: ClipboardCheck, titulo: "Evaluación justa y al instante", texto: "Exámenes con corrección automática, también de lo que escribes. Si una nota no te parece, se revisa." },
    { icono: Award, titulo: "Certificados verificables", texto: "Cada nivel y cada especialidad te dan su certificado con código QR; cada materia, su insignia. También recibes tu carné de estudiante." },
  ];
  // (22-dic) el botón va arriba, a la vista al entrar, y otra vez al final para quien lee todo
  const boton = (testId: string) =>
    sinSesion ? (
      <>
        <a href={registroUrl(enlaceInscripcion(volver ?? undefined))} className="campus-cta" data-testid={testId}>Crear mi cuenta gratis <ArrowRight aria-hidden /></a>
        <p className="text-center"><a href={loginUrl(enlaceInscripcion(volver ?? undefined))} className="campus-enlace">Ya tengo cuenta: entrar</a></p>
      </>
    ) : (
      <button type="button" className="campus-cta" onClick={empezar} data-testid={testId}>Empezar mi inscripción <ArrowRight aria-hidden /></button>
    );
  return (
    <div className="space-y-6" data-testid="inscripcion-bienvenida">
      <section className="glass-card p-5 md:p-8 text-center">
        <p className="accent-serif text-lg md:text-xl">«{LEMA.frase}»</p>
        <p className="text-sm text-muted-foreground mt-1">{LEMA.ref}</p>
        <p className="mt-4 text-[15px] md:text-base max-w-2xl mx-auto">
          La {NOMBRE_ACADEMIA} es el instituto de formación del Ministerio Avivando el Fuego: te forma en la Palabra de Dios desde los primeros pasos de la fe
          hasta el ministerio, por niveles y a tu propio ritmo.
        </p>
        <div className="mx-auto max-w-md text-left">
          <GuiaDice>{sinSesion ? "Crea tu cuenta y sigues aquí mismo con tu ficha." : "Toma un minuto. Queda aprobada al instante."}</GuiaDice>
          {boton(sinSesion ? "inscripcion-crear-cuenta" : "inscripcion-empezar")}
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {tarjetas.map(({ icono: Icono, titulo, texto }) => (
          <div key={titulo} className="glass-card p-5">
            <Icono className="w-6 h-6 text-ac-fuego" />
            <p className="font-semibold mt-2">{titulo}</p>
            <p className="text-sm text-muted-foreground mt-1">{texto}</p>
          </div>
        ))}
      </div>
      <section className="glass-card p-5">
        <h2 className="font-display text-xl font-bold mb-3">Cómo es la inscripción</h2>
        <ol className="space-y-3">
          {[
            ["Tus datos", "Tu nombre como saldrá en tus certificados, tu país y tu tiempo en la fe. Toma un minuto."],
            ["Confirmar", "Aceptas el reglamento y el código de honor, y recibes tu número de matrícula y tu carné."],
            ["Tu primera materia", "Te inscribes con un toque y se abre tu primera lección."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="w-7 h-7 rounded-full bg-ac-pri-suave text-ac-pri-texto font-bold text-sm flex items-center justify-center shrink-0">{i + 1}</span>
              <span><span className="font-semibold">{t}.</span> <span className="text-muted-foreground">{d}</span></span>
            </li>
          ))}
        </ol>
        <p className="text-sm mt-4 flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-ac-bien-b mt-0.5 shrink-0" /> La inscripción queda aprobada al instante: puedes empezar hoy mismo.</p>
      </section>
      <div className="mx-auto max-w-md grid gap-3">
        {boton("inscripcion-empezar-abajo")}
        <Link href="/academia/reglamento"><Button variant="outline" size="lg" className="h-12 w-full"><ScrollText className="w-4 h-4 mr-2" /> Leer el reglamento</Button></Link>
      </div>
    </div>
  );
}

function FormularioFicha({ f, cambiar, errores, iglesias, nombreFijo, todo }: {
  f: FichaInscripcion; cambiar: (c: Partial<FichaInscripcion>) => void; errores: ErroresFicha; iglesias: IglesiaOpcion[]; nombreFijo: boolean;
  /** Con todos los campos abiertos (al corregir la ficha). */
  todo: boolean;
}) {
  const [otraIglesia, setOtraIglesia] = useState(!f.iglesiaId && !!f.iglesiaOtra);
  const [abierto, setAbierto] = useState(todo);
  // (un error en lo plegado lo abre: si no, no se sabría qué falta)
  const mas = abierto || (Object.keys(errores) as (keyof FichaInscripcion)[]).some((k) => errores[k] && !PRINCIPALES.includes(k));
  const valorIglesia = f.iglesiaId ? String(f.iglesiaId) : otraIglesia ? "otra" : "";
  const elegirIglesia = (v: string) => {
    if (v === "otra") {
      setOtraIglesia(true);
      cambiar({ iglesiaId: null });
    } else {
      setOtraIglesia(false);
      cambiar({ iglesiaId: v ? Number(v) : null, iglesiaOtra: "" });
    }
  };
  const input = (campo: keyof FichaInscripcion, extra: React.ComponentProps<typeof Input>, ayuda = false) => ({
    id: `ficha-${campo}`,
    value: String(f[campo] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => cambiar({ [campo]: e.target.value } as Partial<FichaInscripcion>),
    "aria-invalid": !!errores[campo],
    "aria-describedby": describe(`ficha-${campo}`, errores[campo], ayuda),
    className: "h-12 text-[16px]",
    "data-testid": `ficha-${campo}`,
    ...extra,
  });
  return (
    <div className="space-y-5 min-w-0">
      <Seccion titulo="Tus datos" nota="Tu nombre saldrá así en tus certificados y en tu carné.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="ficha-nombres" etiqueta="Nombres" obligatorio error={errores.nombres}>
            <Input {...input("nombres", { autoComplete: "given-name", maxLength: LIMITES.nombre, disabled: nombreFijo })} />
          </Campo>
          <Campo id="ficha-apellidos" etiqueta="Apellidos" obligatorio error={errores.apellidos}>
            <Input {...input("apellidos", { autoComplete: "family-name", maxLength: LIMITES.nombre, disabled: nombreFijo })} />
          </Campo>
          <Campo id="ficha-pais" etiqueta="País" obligatorio error={errores.pais}>
            <select
              id="ficha-pais" className={SELECT} value={f.pais} onChange={(e) => cambiar({ pais: e.target.value })} autoComplete="country-name"
              aria-invalid={!!errores.pais} aria-describedby={describe("ficha-pais", errores.pais)} data-testid="ficha-pais"
            >
              <option value="">Elige tu país</option>
              {PAISES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </Campo>
          <Campo id="ficha-iglesiaId" etiqueta="Iglesia" error={errores.iglesiaId}>
            <select
              id="ficha-iglesiaId" className={SELECT} value={valorIglesia} onChange={(e) => elegirIglesia(e.target.value)}
              aria-invalid={!!errores.iglesiaId} aria-describedby={describe("ficha-iglesiaId", errores.iglesiaId)} data-testid="ficha-iglesiaId"
            >
              <option value="">Todavía no tengo iglesia</option>
              {iglesias.map((i) => <option key={i.id} value={String(i.id)}>{i.nombre}{i.lugar ? ` · ${i.lugar}` : ""}</option>)}
              <option value="otra">Otra iglesia</option>
            </select>
          </Campo>
          {otraIglesia && (
            <Campo id="ficha-iglesiaOtra" etiqueta="Nombre de tu iglesia" error={errores.iglesiaOtra}>
              <Input {...input("iglesiaOtra", { maxLength: LIMITES.iglesia, autoComplete: "organization" })} />
            </Campo>
          )}
        </div>
        {nombreFijo && <p className="text-xs text-muted-foreground">Tu nombre ya figura en tus certificados. Para corregirlo, escribe a la Administración de la academia.</p>}
        <Opciones id="ficha-tiempoFe" etiqueta="¿Cuánto tiempo llevas en la fe?" obligatorio opciones={TIEMPO_FE} valor={f.tiempoFe} cambiar={(v) => cambiar({ tiempoFe: v })} error={errores.tiempoFe} />
      </Seccion>

      {!mas ? (
        <button
          type="button" className="flex w-full min-h-12 items-center justify-between gap-3 rounded-2xl border border-dashed border-border px-4 py-3 text-left hover:border-ac-pri"
          onClick={() => setAbierto(true)} aria-expanded={false} data-testid="ficha-mas-datos"
        >
          <span><b className="block text-[15px]">Agregar más datos</b> <span className="text-sm text-muted-foreground">Es opcional: también puedes hacerlo después.</span></span>
          <ChevronDown className="h-5 w-5 shrink-0 text-ac-pri-texto" aria-hidden />
        </button>
      ) : (
        <Seccion titulo="Más datos" nota="Es opcional. Ayuda a acompañarte mejor.">
          <div className="grid gap-4 sm:grid-cols-2" data-testid="ficha-mas">
            <Campo id="ficha-ciudad" etiqueta="Ciudad" error={errores.ciudad}>
              <Input {...input("ciudad", { autoComplete: "address-level2", maxLength: LIMITES.ciudad })} />
            </Campo>
            <Campo id="ficha-telefono" etiqueta="Teléfono o WhatsApp" error={errores.telefono} ayuda="Con el código de país si vives fuera de Estados Unidos.">
              <Input {...input("telefono", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: LIMITES.telefono, placeholder: "+1 512 555 0123" }, true)} />
            </Campo>
            <Campo id="ficha-nacimiento" etiqueta="Fecha de nacimiento" error={errores.nacimiento}>
              <Input {...input("nacimiento", { type: "date", max: hoyIso(), min: "1900-01-01", autoComplete: "bday" })} />
            </Campo>
            <Campo id="ficha-pastor" etiqueta="Tu pastor o líder" error={errores.pastor}>
              <Input {...input("pastor", { maxLength: LIMITES.pastor })} />
            </Campo>
            <Campo id="ficha-ministerio" etiqueta="¿Sirves en algún ministerio?" error={errores.ministerio}>
              <Input {...input("ministerio", { maxLength: LIMITES.ministerio, placeholder: "Por ejemplo: alabanza, niños, intercesión" })} />
            </Campo>
            <Campo id="ficha-comoConocio" etiqueta="¿Cómo conociste la academia?" error={errores.comoConocio}>
              <select id="ficha-comoConocio" className={SELECT} value={f.comoConocio} onChange={(e) => cambiar({ comoConocio: e.target.value })} data-testid="ficha-comoConocio">
                <option value="">Elige una opción</option>
                {COMO_CONOCIO.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
              </select>
            </Campo>
          </div>
          <Opciones id="ficha-bautismo" etiqueta="¿Te bautizaste en agua?" opciones={BAUTISMO} valor={f.bautismo} cambiar={(v) => cambiar({ bautismo: v })} error={errores.bautismo} />
          <Campo id="ficha-espera" etiqueta="¿Qué esperas aprender?" error={errores.espera}>
            <Textarea
              id="ficha-espera" value={f.espera} onChange={(e) => cambiar({ espera: e.target.value })} maxLength={LIMITES.espera} rows={3} className="text-[16px]"
              placeholder="Cuéntanos en pocas palabras qué te gustaría aprender o en qué quieres crecer." data-testid="ficha-espera"
            />
            <p className="text-xs text-muted-foreground text-right">{f.espera.length} de {LIMITES.espera}</p>
          </Campo>
        </Seccion>
      )}
    </div>
  );
}

/** El reglamento y el código de honor, con sus dos casillas. El texto entero se abre ahí mismo. */
function Compromisos({ reglamento, honor, setReglamento, setHonor, falta }: {
  reglamento: boolean; honor: boolean; setReglamento: (v: boolean) => void; setHonor: (v: boolean) => void; falta: boolean;
}) {
  const casilla = "flex min-h-12 items-center gap-3 cursor-pointer rounded-xl border p-3";
  return (
    <section className={`glass-card p-5 space-y-4 ${falta ? "ring-2 ring-ac-mal-b" : ""}`} data-testid="inscripcion-reglamento">
      <h2 className="font-semibold text-lg flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-ac-fuego" /> Tu compromiso</h2>
      <p className="text-[15px] accent-serif">{CODIGO_HONOR}</p>
      <details className="rounded-xl border border-border text-sm">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-semibold"><ScrollText className="w-4 h-4 text-ac-fuego" /> <span>Leer el reglamento académico</span></summary>
        <div className="max-h-80 overflow-y-auto border-t border-border p-4 space-y-4" tabIndex={0} aria-label="Texto del reglamento académico">
          <p>{REGLAMENTO.intro}</p>
          {REGLAMENTO.secciones.map((sec) => (
            <div key={sec.titulo}>
              <p className="font-semibold">{sec.titulo}</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">{sec.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          ))}
          <a href="/academia/reglamento" target="_blank" rel="noreferrer" className="underline inline-block">Abrir el reglamento en otra pestaña</a>
        </div>
      </details>
      <div className="grid gap-2">
        <label className={`${casilla} ${reglamento ? "border-ac-pri bg-ac-pri-suave" : "border-border"}`}>
          <Checkbox checked={reglamento} onCheckedChange={(v) => setReglamento(v === true)} data-testid="inscripcion-acepto-reglamento" />
          <span className="text-[15px]">Leí y acepto el reglamento académico.</span>
        </label>
        <label className={`${casilla} ${honor ? "border-ac-pri bg-ac-pri-suave" : "border-border"}`}>
          <Checkbox checked={honor} onCheckedChange={(v) => setHonor(v === true)} data-testid="inscripcion-acepto-honor" />
          <span className="text-[15px]">Hago mío el código de honor.</span>
        </label>
      </div>
      {falta && <p className="text-sm text-ac-mal-t" role="alert" data-testid="inscripcion-falta-aceptar">Marca las dos casillas para confirmar tu inscripción.</p>}
    </section>
  );
}

function PasoConfirmar({ f, iglesias, editar }: { f: FichaInscripcion; iglesias: IglesiaOpcion[]; editar: () => void }) {
  return (
    <section className="glass-card p-5" data-testid="inscripcion-confirmar">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">Así saldrá tu nombre en tus certificados y en tu carné</p>
        <p className="font-display text-2xl md:text-3xl font-bold mt-1 text-[#1e3a5f] dark:text-sky-200" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }} data-testid="inscripcion-nombre-certificado">
          {nombreCompleto(f)}
        </p>
      </div>
      <div className="mt-4 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold text-lg">Revisa tus datos</h2>
          <Button variant="outline" className="h-11" onClick={editar} data-testid="inscripcion-corregir"><Pencil className="w-4 h-4 mr-1.5" /> Corregir</Button>
        </div>
        <ResumenFicha f={f} iglesias={iglesias} soloLlenas />
      </div>
    </section>
  );
}

/**
 * Inscrito: su matrícula y, de un toque, su primera lección (22-dic: «inscribirse fácilmente, sin estar saltando entre
 * botones»; 24-dic: con lo que trae la materia, para que dé ganas de empezar). La materia es la que había elegido antes
 * de inscribirse en la academia, si ya se puede cursar; si no, `primera`: la primera materia abierta del Nivel 1 (la
 * manda el servidor con la inscripción).
 */
function Listo({ m, volver, nueva, primera }: { m: MatriculaInfo; volver: string | null; nueva: boolean; primera: { id: string; titulo: string } | null }) {
  const { inscribir, ocupada } = useInscribirme();
  const pedida = volver?.match(/^\/academia\/materia\/([a-z0-9-]+)$/)?.[1];
  const q = useMateria(pedida);
  const d = q.data;
  const elegida = d && d.materia.disponible && !d.inscrita && !d.requisitos.length ? { id: d.materia.id, titulo: d.materia.titulo } : null;
  const masAdelante = !!d && !d.inscrita && !elegida;
  // (de su salón o de la portada no venía a algo en particular: se le ofrece su primera materia)
  const sinDestino = !volver || volver === "/academia" || volver === "/academia/salon";
  const materia = elegida ?? (nueva && (sinDestino || masAdelante) ? primera : null);
  const trae = useMateria(materia?.id).data;
  return (
    <div className="space-y-5" data-testid="inscripcion-lista">
      <p className="flex items-center gap-2.5 text-[15px]" role="status">
        <CheckCircle2 className="w-6 h-6 shrink-0 text-ac-bien-b" aria-hidden />
        <span><span>Tu inscripción quedó aprobada.</span> <span>Matrícula</span> <b className="tracking-wide whitespace-nowrap" data-testid="inscripcion-numero">{m.numero}</b></span>
      </p>
      {q.isLoading ? (
        <div className="h-64 rounded-2xl bg-muted animate-pulse" aria-hidden />
      ) : materia ? (
        <section className="campus-principal" data-dos={trae ? true : undefined} data-testid="inscripcion-primera-materia">
          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="campus-antetitulo"><GraduationCap aria-hidden /> <span>{elegida ? "La materia que elegiste" : "Tu primera materia"}</span></p>
                <h2>{materia.titulo}</h2>
              </div>
              {trae && <FotoMaestro materia={trae.materia} tam={56} />}
            </div>
            {trae?.materia.resumen && <p className="campus-resumen">{trae.materia.resumen}</p>}
            {trae && <DatosMateria d={trae} />}
            <GuiaDice>{masAdelante ? "La que viste se abre más adelante. Empieza por esta: el botón dorado te inscribe." : "Toca el botón dorado: te inscribes y se abre tu primera lección."}</GuiaDice>
            <button type="button" className="campus-cta" onClick={() => void inscribir(materia, true)} disabled={!!ocupada} data-testid="inscripcion-empezar-materia">
              {ocupada ? "Inscribiendo…" : "Inscribirme y empezar"} <ArrowRight aria-hidden />
            </button>
          </div>
          {trae && (
            <div className="campus-lado">
              <LoQueAprendes d={trae} max={5} />
              <LeccionesALaVista d={trae} corta />
            </div>
          )}
        </section>
      ) : (
        <Link href={volver ?? "/academia/salon"} className="campus-cta" data-testid={volver ? "inscripcion-volver" : "inscripcion-ir-estudiar"}>
          {volver ? "Seguir donde estaba" : "Ir a estudiar"} <ArrowRight aria-hidden />
        </Link>
      )}
      <div className="flex flex-wrap justify-center gap-x-6">
        <Link href="/academia/salon" className="campus-enlace" data-testid="inscripcion-ver-salon"><GraduationCap aria-hidden /> <span>Ver mi salón y todas las materias</span></Link>
        <Link href="/academia/carne" className="campus-enlace" data-testid="inscripcion-ver-carne"><IdCard aria-hidden /> <span>Ver mi carné y poner mi foto</span></Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- la página

export default function AcademiaInscripcion() {
  const qc = useQueryClient();
  const q = useInscripcion();
  useTituloAcademia("Inscripción");
  const volver = useMemo(() => volverDe(window.location.search), []);
  // (22-dic) quien tocó «Inscribirme» ya decidió: empieza en su ficha, sin pasar por la bienvenida
  const directo = useMemo(() => new URLSearchParams(window.location.search).has("empezar"), []);
  // (24-dic) viene de crear su cuenta: se le da la bienvenida por su nombre
  const recien = useMemo(() => new URLSearchParams(window.location.search).has("nuevo"), []);
  const { user } = useAuth();
  const [paso, setPaso] = useState<Paso | null>(null);
  const [editando, setEditando] = useState(false);
  const [ficha, setFicha] = useState<FichaInscripcion | null>(null);
  const [errores, setErrores] = useState<ErroresFicha>({});
  const [reglamento, setReglamento] = useState(false);
  const [honor, setHonor] = useState(false);
  const [falta, setFalta] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoInscripcion | null>(null);
  const [guardada, setGuardada] = useState(false);

  const d = q.data;
  const modo: "nuevo" | "completar" | "inscrito" = !d?.matricula ? "nuevo" : !d.ficha ? "completar" : "inscrito";

  useEffect(() => {
    if (d && !ficha) setFicha(d.ficha ? soloFicha(d.ficha) : leerBorrador() ?? d.sugerida);
  }, [d, ficha]);
  useEffect(() => {
    if (ficha && modo !== "inscrito") {
      try {
        sessionStorage.setItem(BORRADOR, JSON.stringify(ficha));
      } catch {
        /* sin almacenamiento: no pasa nada */
      }
    }
  }, [ficha, modo]);

  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  const sinSesion = q.error?.status === 401;

  const pasos: Exclude<Paso, "listo">[] = modo !== "nuevo" || directo ? ["datos", "confirmar"] : ["bienvenida", "datos", "confirmar"];
  const actual: Paso | null = resultado && paso === "listo" ? "listo" : sinSesion ? "bienvenida" : paso ?? (modo === "nuevo" ? (directo ? "datos" : "bienvenida") : modo === "completar" ? "datos" : null);
  const ir = (p: Paso | null) => {
    setError(null);
    setPaso(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cambiar = (c: Partial<FichaInscripcion>) => {
    setFicha((f) => ({ ...(f ?? d!.sugerida), ...c }));
    setErrores((e) => {
      const sin = { ...e };
      for (const k of Object.keys(c) as (keyof FichaInscripcion)[]) delete sin[k];
      return sin;
    });
  };
  const revisarDatos = () => {
    const v = validarFicha(ficha);
    if (!v.ok) {
      setErrores(v.errores);
      const primero = CAMPOS.find((k) => v.errores[k]);
      if (primero) setTimeout(() => document.getElementById(`ficha-${primero}`)?.focus(), 30);
      return;
    }
    setErrores({});
    setFicha(v.ficha);
    ir("confirmar");
  };
  const confirmar = async () => {
    if (!ficha) return;
    if (modo === "nuevo" && !(reglamento && honor)) {
      setFalta(true);
      document.querySelector("[data-testid=inscripcion-reglamento]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setOcupado(true);
    setError(null);
    try {
      const r = await inscribirme(ficha, modo === "nuevo" ? { reglamento, honor } : undefined);
      try {
        sessionStorage.removeItem(BORRADOR);
      } catch {
        /* nada */
      }
      void qc.invalidateQueries({ queryKey: ["academia"] });
      if (r.nueva || modo === "completar") {
        setResultado(r);
        ir("listo");
      } else {
        setFicha(soloFicha(r.ficha));
        setEditando(false);
        setGuardada(true);
        ir(null);
      }
    } catch (e: any) {
      setError(e.message);
      if (e.datos?.errores) {
        setErrores(e.datos.errores);
        ir("datos");
      }
    } finally {
      setOcupado(false);
    }
  };

  // (el número que acompaña a «Tu materia» sale también al terminar, cuando la ficha ya está guardada)
  const nuevo = modo === "nuevo" || (actual === "listo" && !!resultado?.nueva);
  const nombre = (user?.displayName || "").trim().split(/\s+/)[0];
  const titulo = actual === "listo" ? "¡Te damos la bienvenida!"
    : modo === "inscrito" && !editando ? "Mi inscripción"
    : modo === "completar" ? "Completa tu inscripción"
    : editando ? "Corregir mis datos"
    : actual === "confirmar" ? "Confirma tu inscripción"
    : recien ? "Ahora inscríbete"
    : "Inscríbete en la academia";
  const indice = actual && actual !== "listo" ? pasos.indexOf(actual) : -1;
  const primerPaso = indice <= 0;

  return (
    <Layout>
      <div className="campus-pagina max-w-4xl mx-auto px-4 pt-5 pb-16">
        <Volver a="/academia" texto="Academia" />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-4 mb-4" data-testid="inscripcion-titulo">
          {recien && nombre && nuevo && actual === "datos" && <span className="block text-lg font-semibold text-ac-pri-texto"><span translate="no">{nombre}</span>, <span>tu cuenta está lista</span></span>}
          {titulo}
        </h1>
        {nuevo && !sinSesion && actual !== "bienvenida" && <div className="mb-5"><Recorrido actual={actual === "listo" ? 3 : actual === "confirmar" ? 2 : 1} /></div>}

        {!sinSesion && !d ? (
          <p className="glass-card p-5">{q.error?.message ?? "No se pudo cargar tu inscripción."}</p>
        ) : actual === "listo" && resultado ? (
          <Listo m={resultado.matricula} volver={volver} nueva={resultado.nueva} primera={resultado.empezarPor ?? null} />
        ) : actual === null && d?.matricula && d.ficha ? (
          <div className="space-y-5" data-testid="inscripcion-hecha">
            {guardada && <p className="glass-card p-4 border border-ac-bien-b/40 text-sm flex items-center gap-2" role="status"><CheckCircle2 className="w-4 h-4 text-ac-bien-b" /> Tus datos quedaron guardados.</p>}
            <section className="glass-card p-6 border border-ac-bien-b/40">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <CheckCircle2 className="w-10 h-10 text-ac-bien-b shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold text-lg">Tu inscripción está al día</p>
                  <p className="text-sm text-muted-foreground">Matrícula <span className="font-semibold text-foreground tracking-wider" data-testid="inscripcion-numero">{d.matricula.numero}</span> · Promoción {d.matricula.promocion} · desde el {fechaLarga(d.matricula.desde)}</p>
                  <p className="text-sm font-semibold mt-1">{d.matricula.estatus.texto}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Link href="/academia/carne"><Button variant="outline" className="w-full"><IdCard className="w-4 h-4 mr-1.5" /> Mi carné</Button></Link>
                  <Link href={volver ?? "/academia"}><Button className="fire-btn-primary w-full">{volver ? "Seguir donde estaba" : "Ir a estudiar"}</Button></Link>
                </div>
              </div>
            </section>
            <section className="glass-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-semibold text-lg flex items-center gap-2"><UserRound className="w-5 h-5 text-ac-fuego" /> Mi ficha de inscripción</h2>
                <Button variant="outline" size="sm" onClick={() => { setGuardada(false); setEditando(true); setFicha(soloFicha(d.ficha!)); ir("datos"); }} data-testid="inscripcion-editar">
                  <Pencil className="w-4 h-4 mr-1.5" /> Corregir mis datos
                </Button>
              </div>
              <ResumenFicha f={soloFicha(d.ficha)} iglesias={d.iglesias} iglesiaNombre={d.ficha.iglesiaNombre} />
              <p className="text-sm mt-4">
                {d.ficha.foto ? "Tu carné lleva tu foto." : "Tu carné todavía no tiene una foto propia."}{" "}
                <Link href="/academia/carne" className="underline" data-testid="inscripcion-foto-carne">{d.ficha.foto ? "Cambiarla" : "Poner mi foto"}</Link>
              </p>
              <p className="text-xs text-muted-foreground mt-2">Actualizada el {fechaLarga(d.ficha.actualizada)}.</p>
            </section>
          </div>
        ) : (
          <>
            {modo === "completar" && actual === "datos" && (
              <p className="glass-card p-4 mb-5 text-sm border border-ac-pri/30" role="note">
                Ya tienes tu matrícula <strong>{d!.matricula!.numero}</strong>. Para seguir guardando tu avance, completa tu ficha de inscripción: tus certificados
                llevarán el nombre que escribas aquí.
              </p>
            )}
            {actual === "bienvenida" && <Bienvenida empezar={() => ir("datos")} sinSesion={sinSesion} volver={volver} />}
            {modo === "nuevo" && actual === "datos" && <GuiaDice>{recien ? "Revisa tus datos y toca «Siguiente». Toma un minuto y queda aprobada al instante." : "Solo es obligatorio lo que lleva *. Queda aprobada al instante."}</GuiaDice>}
            {actual === "datos" && ficha && d && <FormularioFicha f={ficha} cambiar={cambiar} errores={errores} iglesias={d.iglesias} nombreFijo={d.nombreFijo} todo={editando} />}
            {actual === "confirmar" && ficha && d && (
              <div className="space-y-5">
                <PasoConfirmar f={ficha} iglesias={d.iglesias} editar={() => ir("datos")} />
                {modo === "nuevo" && (
                  <Compromisos
                    reglamento={reglamento} honor={honor} falta={falta && !(reglamento && honor)}
                    setReglamento={(v) => { setReglamento(v); setFalta(false); }} setHonor={(v) => { setHonor(v); setFalta(false); }}
                  />
                )}
              </div>
            )}
            {error && <p className="mt-4 text-sm text-ac-mal-t" role="alert" data-testid="inscripcion-error">{error}</p>}
            {actual && actual !== "bienvenida" && (
              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                {(!primerPaso || editando) && (
                  <Button
                    variant="outline" size="lg" className="h-13 min-h-12 sm:w-auto"
                    onClick={() => {
                      if (!primerPaso) ir(pasos[indice - 1]);
                      else {
                        setEditando(false);
                        ir(null);
                      }
                    }}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" /> {primerPaso ? "Cancelar" : "Atrás"}
                  </Button>
                )}
                {actual === "datos" && <button type="button" className="campus-cta sm:!w-auto sm:min-w-64 sm:ml-auto" onClick={revisarDatos} data-testid="inscripcion-siguiente">Siguiente <ArrowRight aria-hidden /></button>}
                {actual === "confirmar" && (
                  <button type="button" className="campus-cta sm:!w-auto sm:min-w-64 sm:ml-auto" onClick={confirmar} disabled={ocupado} data-testid="inscripcion-confirmar-boton">
                    {ocupado ? "Guardando…" : editando ? "Guardar mis datos" : "Confirmar mi inscripción"} <ArrowRight aria-hidden />
                  </button>
                )}
              </div>
            )}
            {actual === "datos" && recien && user?.email && (
              <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground" data-testid="inscripcion-correo">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-ac-fuego" aria-hidden />
                <span>Te enviamos un correo para verificar tu dirección. Míralo cuando puedas (también en spam): no te detiene.</span>
              </p>
            )}
            {actual === "datos" && <div className="mt-5"><AvisoPrivacidad /></div>}
          </>
        )}
      </div>
    </Layout>
  );
}
