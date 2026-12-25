// Los datos de la inscripción (rediseño del 25-dic-2026): lo obligatorio a la vista, con su ✓ apenas está bien, y lo demás
// plegado. Los errores salen al lado de cada campo (@shared/academia-inscripcion valida igual aquí y en el servidor).
import { useState, type ComponentProps, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  BAUTISMO, COMO_CONOCIO, LIMITES, PAISES, TIEMPO_FE, etiquetaDe, limpiarNombre, nombreCompleto, nombrePropio, telefonoDeEjemplo,
  type ErroresFicha, type FichaInscripcion, type IglesiaOpcion,
} from "@shared/academia-inscripcion";
import "@/components/academia/salon/salon.css";
import "./inscripcion.css";

export const CAMPOS: (keyof FichaInscripcion)[] = [
  "nombres", "apellidos", "pais", "ciudad", "telefono", "nacimiento", "iglesiaId", "iglesiaOtra", "pastor", "tiempoFe", "bautismo", "ministerio", "comoConocio", "espera",
];
/** Lo que se ve de entrada; lo demás se abre con «Agregar más datos». */
const PRINCIPALES: (keyof FichaInscripcion)[] = ["nombres", "apellidos", "pais", "iglesiaId", "iglesiaOtra", "tiempoFe"];

const fechaNacimiento = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const hoyIso = () => new Date().toISOString().slice(0, 10);

/** Dónde está: «Austin · Estados Unidos», para el carné. */
export const lugarDeFicha = (f: FichaInscripcion) => [f.ciudad.trim(), f.pais].filter(Boolean).join(" · ");
export const iglesiaDeFicha = (f: FichaInscripcion, iglesias: IglesiaOpcion[], nombre?: string | null) =>
  (f.iglesiaId ? nombre ?? iglesias.find((i) => i.id === f.iglesiaId)?.nombre : f.iglesiaOtra) || "";

function Campo({ id, etiqueta, obligatorio, ayuda, error, bien, children }: {
  id: string; etiqueta: string; obligatorio?: boolean; ayuda?: ReactNode; error?: string; /** Lo escrito está bien: lleva su ✓. */ bien?: boolean; children: ReactNode;
}) {
  return (
    <div className="fi-campo" data-bien={(bien && !error) || undefined} data-mal={!!error || undefined}>
      <label htmlFor={id}>
        <span>{etiqueta}</span>
        {obligatorio && <><i aria-hidden> *</i><span className="sr-only"> (obligatorio)</span></>}
      </label>
      <div className="fi-caja">
        {children}
        {bien && !error && <Check className="fi-bien" aria-hidden />}
      </div>
      {ayuda && !error && <p id={`${id}-ayuda`} className="fi-ayuda">{ayuda}</p>}
      {error && <p id={`${id}-error`} className="fi-error" role="alert">{error}</p>}
    </div>
  );
}

const describe = (id: string, error?: string, ayuda?: boolean) => (error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined);

function Opciones({ id, etiqueta, obligatorio, opciones, valor, cambiar, error }: {
  id: string; etiqueta: string; obligatorio?: boolean; opciones: readonly { id: string; texto: string }[]; valor: string; cambiar: (v: string) => void; error?: string;
}) {
  return (
    <div className="fi-campo" data-mal={!!error || undefined}>
      <p className="fi-pregunta" id={`${id}-etiqueta`}><span>{etiqueta}</span>{obligatorio && <i aria-hidden> *</i>}</p>
      <div id={id} role="radiogroup" aria-labelledby={`${id}-etiqueta`} aria-required={obligatorio} aria-invalid={!!error} tabIndex={-1} className="fi-opciones" data-impar={opciones.length % 2 === 1 || undefined}>
        {opciones.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={valor === o.id} onClick={() => cambiar(valor === o.id && !obligatorio ? "" : o.id)} data-testid={`${id}-${o.id}`}>
            {valor === o.id && <Check aria-hidden />} <span>{o.texto}</span>
          </button>
        ))}
      </div>
      {error && <p className="fi-error" role="alert">{error}</p>}
    </div>
  );
}

export function FormularioFicha({ f, cambiar, errores, iglesias, nombreFijo, todo, paisPuesto }: {
  f: FichaInscripcion; cambiar: (c: Partial<FichaInscripcion>) => void; errores: ErroresFicha; iglesias: IglesiaOpcion[]; nombreFijo: boolean;
  /** Con todos los campos abiertos (al corregir la ficha). */
  todo: boolean;
  /** El país se puso solo, por la zona horaria: se dice, para que lo cambie si no es. */
  paisPuesto: boolean;
}) {
  const [otraIglesia, setOtraIglesia] = useState(!f.iglesiaId && !!f.iglesiaOtra);
  const [abierto, setAbierto] = useState(todo);
  // (un error en lo plegado lo abre: si no, no se sabría qué falta)
  const mas = abierto || (Object.keys(errores) as (keyof FichaInscripcion)[]).some((k) => errores[k] && !PRINCIPALES.includes(k));
  const valorIglesia = f.iglesiaId ? String(f.iglesiaId) : otraIglesia ? "otra" : "";
  const elegirIglesia = (v: string) => {
    setOtraIglesia(v === "otra");
    cambiar(v === "otra" ? { iglesiaId: null } : { iglesiaId: v ? Number(v) : null, iglesiaOtra: "" });
  };
  const input = (campo: keyof FichaInscripcion, extra: ComponentProps<"input">, ayuda = false): ComponentProps<"input"> & { "data-testid": string } => ({
    id: `ficha-${campo}`,
    value: String(f[campo] ?? ""),
    onChange: (e) => cambiar({ [campo]: e.target.value } as Partial<FichaInscripcion>),
    "aria-invalid": !!errores[campo],
    "aria-describedby": describe(`ficha-${campo}`, errores[campo], ayuda),
    enterKeyHint: "next",
    "data-testid": `ficha-${campo}`,
    ...extra,
  });
  /** Los nombres quedan con sus mayúsculas al salir del campo («luis alberto» → «Luis Alberto»): así saldrán en el certificado. */
  const nombre = (campo: "nombres" | "apellidos", completar: string) =>
    input(campo, {
      autoComplete: completar, autoCapitalize: "words", spellCheck: false, maxLength: LIMITES.nombre, disabled: nombreFijo,
      onBlur: () => {
        const limpio = nombrePropio(f[campo]);
        if (limpio !== f[campo]) cambiar({ [campo]: limpio } as Partial<FichaInscripcion>);
      },
    });
  const bien = (campo: "nombres" | "apellidos", que: string) => !!f[campo].trim() && !limpiarNombre(f[campo], que).error;
  return (
    <div className="min-w-0">
      <section className="sa-tarjeta fi-parte">
        <h2>Tus datos</h2>
        <p>Tu nombre saldrá así en tus certificados y en tu carné.</p>
        <div className="fi-campos">
          <Campo id="ficha-nombres" etiqueta="Nombres" obligatorio error={errores.nombres} bien={bien("nombres", "tus nombres")}>
            <input {...nombre("nombres", "given-name")} />
          </Campo>
          <Campo id="ficha-apellidos" etiqueta="Apellidos" obligatorio error={errores.apellidos} bien={bien("apellidos", "tus apellidos")}>
            <input {...nombre("apellidos", "family-name")} />
          </Campo>
          <Campo id="ficha-pais" etiqueta="País" obligatorio error={errores.pais} bien={!!f.pais} ayuda={paisPuesto ? "Lo pusimos por tu zona horaria. Cámbialo si no es el tuyo." : undefined}>
            <select
              id="ficha-pais" value={f.pais} onChange={(e) => cambiar({ pais: e.target.value })} autoComplete="country-name"
              aria-invalid={!!errores.pais} aria-describedby={describe("ficha-pais", errores.pais, paisPuesto)} data-testid="ficha-pais"
            >
              <option value="">Elige tu país</option>
              {PAISES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <ChevronDown className="fi-flecha" aria-hidden />
          </Campo>
          <Campo id="ficha-iglesiaId" etiqueta="Iglesia" error={errores.iglesiaId} bien={!!f.iglesiaId}>
            <select
              id="ficha-iglesiaId" value={valorIglesia} onChange={(e) => elegirIglesia(e.target.value)}
              aria-invalid={!!errores.iglesiaId} aria-describedby={describe("ficha-iglesiaId", errores.iglesiaId)} data-testid="ficha-iglesiaId"
            >
              <option value="">Todavía no tengo iglesia</option>
              {iglesias.map((i) => <option key={i.id} value={String(i.id)}>{i.nombre}{i.lugar ? ` · ${i.lugar}` : ""}</option>)}
              <option value="otra">Otra iglesia</option>
            </select>
            <ChevronDown className="fi-flecha" aria-hidden />
          </Campo>
          {otraIglesia && (
            <Campo id="ficha-iglesiaOtra" etiqueta="Nombre de tu iglesia" error={errores.iglesiaOtra} bien={f.iglesiaOtra.trim().length > 2}>
              <input {...input("iglesiaOtra", { maxLength: LIMITES.iglesia, autoComplete: "organization", autoCapitalize: "words" })} />
            </Campo>
          )}
        </div>
        {nombreFijo && <p className="fi-ayuda">Tu nombre ya figura en tus certificados. Para corregirlo, escribe a la Administración de la academia.</p>}
        <Opciones id="ficha-tiempoFe" etiqueta="¿Cuánto tiempo llevas en la fe?" obligatorio opciones={TIEMPO_FE} valor={f.tiempoFe} cambiar={(v) => cambiar({ tiempoFe: v })} error={errores.tiempoFe} />
      </section>

      {!mas ? (
        <button type="button" className="sa-tarjeta fi-mas" onClick={() => setAbierto(true)} aria-expanded={false} data-testid="ficha-mas-datos">
          <span><b>Agregar más datos</b> <small>Es opcional: también puedes hacerlo después.</small></span>
          <ChevronDown aria-hidden />
        </button>
      ) : (
        <section className="sa-tarjeta fi-parte" data-testid="ficha-mas">
          <h2>Más datos</h2>
          <p>Es opcional. Ayuda a acompañarte mejor.</p>
          <div className="fi-campos">
            <Campo id="ficha-telefono" etiqueta="Teléfono o WhatsApp" error={errores.telefono} ayuda="Con el código de tu país.">
              <input {...input("telefono", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: LIMITES.telefono, placeholder: telefonoDeEjemplo(f.pais) }, true)} />
            </Campo>
            <Campo id="ficha-ciudad" etiqueta="Ciudad" error={errores.ciudad}>
              <input {...input("ciudad", { autoComplete: "address-level2", autoCapitalize: "words", maxLength: LIMITES.ciudad })} />
            </Campo>
            <Campo id="ficha-nacimiento" etiqueta="Fecha de nacimiento" error={errores.nacimiento}>
              <input {...input("nacimiento", { type: "date", max: hoyIso(), min: "1900-01-01", autoComplete: "bday" })} />
            </Campo>
            <Campo id="ficha-pastor" etiqueta="Tu pastor o líder" error={errores.pastor}>
              <input {...input("pastor", { maxLength: LIMITES.pastor, autoCapitalize: "words" })} />
            </Campo>
            <Campo id="ficha-ministerio" etiqueta="¿Sirves en algún ministerio?" error={errores.ministerio}>
              <input {...input("ministerio", { maxLength: LIMITES.ministerio, placeholder: "Por ejemplo: alabanza, niños, intercesión" })} />
            </Campo>
            <Campo id="ficha-comoConocio" etiqueta="¿Cómo conociste la academia?" error={errores.comoConocio}>
              <select id="ficha-comoConocio" value={f.comoConocio} onChange={(e) => cambiar({ comoConocio: e.target.value })} data-testid="ficha-comoConocio">
                <option value="">Elige una opción</option>
                {COMO_CONOCIO.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
              </select>
              <ChevronDown className="fi-flecha" aria-hidden />
            </Campo>
          </div>
          <Opciones id="ficha-bautismo" etiqueta="¿Te bautizaste en agua?" opciones={BAUTISMO} valor={f.bautismo} cambiar={(v) => cambiar({ bautismo: v })} error={errores.bautismo} />
          <Campo id="ficha-espera" etiqueta="¿Qué esperas aprender?" error={errores.espera}>
            <textarea
              id="ficha-espera" value={f.espera} onChange={(e) => cambiar({ espera: e.target.value })} maxLength={LIMITES.espera} rows={3}
              placeholder="Cuéntanos en pocas palabras qué te gustaría aprender o en qué quieres crecer." data-testid="ficha-espera"
            />
          </Campo>
          {f.espera.length > 0 && <p className="fi-ayuda text-right">{f.espera.length} de {LIMITES.espera}</p>}
        </section>
      )}
    </div>
  );
}

const ETIQUETAS: Record<keyof FichaInscripcion, string> = {
  nombres: "Nombres", apellidos: "Apellidos", pais: "País", ciudad: "Ciudad", telefono: "Teléfono o WhatsApp", nacimiento: "Fecha de nacimiento", iglesiaId: "Iglesia",
  iglesiaOtra: "Nombre de tu iglesia", pastor: "Tu pastor o líder", tiempoFe: "Tiempo en la fe", bautismo: "Bautismo en agua", ministerio: "En qué sirves",
  comoConocio: "¿Cómo conociste la academia?", espera: "Lo que esperas aprender",
};

/** Lleva a un campo y lo deja listo para escribir. */
export const irAlCampo = (campo: keyof FichaInscripcion) => {
  const el = document.getElementById(`ficha-${campo}`);
  el?.scrollIntoView({ block: "center", behavior: "smooth" });
  el?.focus({ preventScroll: true });
};

/** Lo que falta o hay que corregir, junto al botón: tocar uno lleva a su campo. */
export function LoQueFalta({ errores }: { errores: ErroresFicha }) {
  const lista = CAMPOS.filter((k) => errores[k]);
  if (!lista.length) return null;
  return (
    <div className="fi-faltan" role="alert" data-testid="inscripcion-falta">
      <span>Revisa esto:</span>
      {lista.map((k) => <button key={k} type="button" onClick={() => irAlCampo(k)}>{ETIQUETAS[k]}</button>)}
    </div>
  );
}

/** Los datos ya escritos, para revisarlos antes de confirmar y en «Mi inscripción». Lo que no puso no ocupa lugar. */
export function ResumenFicha({ f, iglesias, iglesiaNombre, conNombre = false }: { f: FichaInscripcion; iglesias: IglesiaOpcion[]; iglesiaNombre?: string | null; conNombre?: boolean }) {
  const filas: [string, string, boolean?][] = [
    ["Nombre completo", conNombre ? nombreCompleto(f) : ""],
    ["País", f.pais],
    ["Ciudad", f.ciudad],
    ["Teléfono o WhatsApp", f.telefono],
    ["Fecha de nacimiento", f.nacimiento ? fechaNacimiento(f.nacimiento) : ""],
    ["Iglesia", iglesiaDeFicha(f, iglesias, iglesiaNombre)],
    ["Pastor o líder", f.pastor],
    ["Tiempo en la fe", etiquetaDe(TIEMPO_FE, f.tiempoFe)],
    ["Bautismo en agua", etiquetaDe(BAUTISMO, f.bautismo)],
    ["Sirve en", f.ministerio, true],
    ["Conoció la academia por", etiquetaDe(COMO_CONOCIO, f.comoConocio)],
    ["Lo que espera aprender", f.espera, true],
  ];
  return (
    <dl className="fi-resumen" data-testid="inscripcion-resumen">
      {filas.filter(([, v]) => v).map(([k, v, largo]) => (
        <div key={k} data-largo={largo && v.length > 26 ? true : undefined}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}
