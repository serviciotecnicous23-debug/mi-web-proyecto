// «Mis datos» (26-dic-2026): una ventana de lado con lo que ven los demás, cómo contactarte y lo que cuentas de ti. Cada
// bloque dice quién lo ve (lo que de verdad hace el servidor: server/private-fields.ts). Solo se manda lo que cambió, y si
// el servidor dice que no, el mensaje queda debajo de su campo. (27-dic) Tu nombre no se deja vacío, y si cierras con
// algo sin guardar, pregunta antes.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, CircleAlert, Contact, Eye, Loader2, UserPen, UserRound } from "lucide-react";
import { Campo, Elegir, Parrafo, VentanaLado } from "@/components/admin/campos";
import { useConfirmar } from "@/components/confirmar";
import { Input } from "@/components/ui/input";
import { ErrorDelPerfil, useUpdateUser } from "@/hooks/use-users";
import { useCorreoActivo } from "@/lib/correo";
import { asiTeVen, cambiosDelFormulario, CAMPOS_DEL_PERFIL, datosDe, TOPES, type CampoDelPerfil, type CuentaPropia, type DatosDelPerfil } from "@/lib/perfil";
import { pareceCorreo } from "@shared/alias";
import { withAccents } from "@shared/labels";
import { FALTA_EL_NOMBRE } from "@shared/perfil-campos";
import { MINISTRY_COUNTRIES, type UpdateUser } from "@shared/schema";
import { BotonEnlace, Imagen, useEnviarEnlace } from "./cabecera";
import "./perfil.css";

const ID: Record<CampoDelPerfil, string> = {
  displayName: "pf-nombre", username: "pf-usuario", country: "pf-pais", email: "pf-correo", phone: "pf-telefono", bio: "pf-bio",
  facebook: "pf-facebook", instagram: "pf-instagram", youtube: "pf-youtube", tiktok: "pf-tiktok", twitter: "pf-twitter", website: "pf-web",
};
const REDES = [
  { campo: "facebook", nombre: "Facebook", pista: "https://facebook.com/..." },
  { campo: "instagram", nombre: "Instagram", pista: "https://instagram.com/..." },
  { campo: "youtube", nombre: "YouTube", pista: "https://youtube.com/..." },
  { campo: "tiktok", nombre: "TikTok", pista: "https://tiktok.com/@..." },
  { campo: "twitter", nombre: "X", pista: "https://x.com/..." },
  { campo: "website", nombre: "Página web", pista: "https://..." },
] as const;

type Fallo = { texto: string; sugerencia?: string };

export function VentanaMisDatos({ user, enfocar, alCerrar }: { user: CuentaPropia; enfocar?: "email"; alCerrar: () => void }) {
  // lo de la cuenta al abrir: contra eso se mira qué cambió (si la cuenta se refresca mientras escribes, no se pierde nada).
  // Al guardarse, pasa a ser lo que se guardó
  const [antes, setAntes] = useState(() => datosDe(user));
  const [datos, setDatos] = useState(antes);
  const [fallos, setFallos] = useState<Partial<Record<CampoDelPerfil, Fallo>>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  // mientras la ventana está abierta, lo que contesta el servidor sale en ella (el error, debajo de su campo); si se cerró
  // mientras guardaba, lo dice un aviso («Perfil actualizado» o el error): nada se guarda ni falla sin que se sepa
  const abierta = useRef(true);
  // (27-dic) lo que se mandó al tocar «Guardar», mientras el servidor no contesta, y lo último que escribiste: si cambiaste
  // algo más mientras se guardaba, eso no se pierde sin preguntar, y el aviso «Perfil actualizado» dice que lo anterior ya
  // quedó (la ventana sigue abierta con «Guardar» para lo nuevo). Lo mismo con un error: lo dice el aviso flotante, que
  // queda por encima de «¿Salir sin guardar?» y no se borra al seguir escribiendo, y la ventana no lo repite
  const mandado = useRef<DatosDelPerfil | null>(null);
  const ultimos = useRef(datos);
  ultimos.current = datos;
  const sinMasCambios = () => !mandado.current || Object.keys(cambiosDelFormulario(mandado.current, ultimos.current)).length === 0;
  const guardar = useUpdateUser({ silencioso: () => abierta.current && sinMasCambios() });
  const correoActivo = useCorreoActivo();
  const enlace = useEnviarEnlace(user.email);
  const { pedir: preguntar, ventana: pregunta } = useConfirmar();
  const cambios = cambiosDelFormulario(antes, datos);
  const hayCambios = Object.keys(cambios).length > 0;
  const cierre = useRef<number | undefined>(undefined);
  useEffect(() => {
    abierta.current = true;
    return () => {
      abierta.current = false;
      window.clearTimeout(cierre.current);
    };
  }, []);

  /**
   * Antes de cerrar con la X, Escape, tocando fuera o con el botón atrás: si hay cambios sin guardar, pregunta. Mientras se
   * guardan, no: ya se mandaron y se guardan igual («se pierde» no sería cierto); si la ventana se cierra antes de la
   * respuesta, la dice un aviso. `cerrar` cierra sin volver a preguntar.
   */
  const quiereSalir = (cerrar: () => void): boolean => {
    if (!hayCambios || (guardar.isPending && sinMasCambios())) return true;
    preguntar({ titulo: "¿Salir sin guardar?", detalle: "Se pierde lo que cambiaste.", boton: "Salir", cancelar: "Seguir editando", accion: cerrar });
    return false;
  };

  // «Agregar mi correo» abre la ventana con el cursor en el correo, después de que la ventana termina de entrar (al
  // abrirse, VentanaLado pone el foco en su título; esto va después y lo mueve al correo)
  useEffect(() => {
    if (enfocar !== "email") return;
    const t = window.setTimeout(() => document.getElementById(ID.email)?.focus(), 350);
    return () => window.clearTimeout(t);
  }, [enfocar]);

  const pon = (campo: CampoDelPerfil) => (valor: string) => {
    // si se acababa de guardar, la ventana ya no se cierra sola: sigues escribiendo
    window.clearTimeout(cierre.current);
    setDatos((d) => ({ ...d, [campo]: valor }));
    setFallos((f) => (f[campo] ? { ...f, [campo]: undefined } : f));
    setGeneral(null);
    setGuardado(false);
  };

  const enviar = (cerrar: () => void) => (e: FormEvent) => {
    e.preventDefault();
    if (!hayCambios || guardar.isPending || guardado) return;
    setGeneral(null);
    // sin nombre, otros verían tu usuario (el servidor tampoco deja vaciarlo); una cuenta vieja sin nombre lo escribe ahora
    if (!datos.displayName.trim()) {
      setFallos({ displayName: { texto: FALTA_EL_NOMBRE } });
      document.getElementById(ID.displayName)?.focus();
      return;
    }
    const enviados = datos;
    mandado.current = enviados;
    guardar.mutate({ id: user.id, updates: cambios as UpdateUser }, {
      onSuccess: () => {
        mandado.current = null;
        setAntes(enviados);
        // si mientras se guardaba cambiaste algo más, la ventana sigue abierta, con «Guardar» para eso
        if (Object.keys(cambiosDelFormulario(enviados, ultimos.current)).length) return;
        setGuardado(true);
        cierre.current = window.setTimeout(cerrar, 900);
      },
      onError: (err) => {
        mandado.current = null;
        // si mientras se guardaba cambiaste algo más, el error ya salió en el aviso flotante (ver arriba): aquí no se repite,
        // ni se te lleva el cursor del campo donde escribes
        if (Object.keys(cambiosDelFormulario(enviados, ultimos.current)).length) return;
        const campo = err instanceof ErrorDelPerfil ? err.campo : undefined;
        if (campo && (CAMPOS_DEL_PERFIL as readonly string[]).includes(campo)) {
          const c = campo as CampoDelPerfil;
          setFallos({ [c]: { texto: err.message, sugerencia: (err as ErrorDelPerfil).sugerencia } });
          document.getElementById(ID[c])?.focus();
        } else setGeneral(err.message || "No se pudo guardar");
      },
    });
  };

  const vista = asiTeVen({ id: user.id, displayName: datos.displayName, username: datos.username, cargo: user.cargo, country: datos.country });
  const paises: string[] = [...MINISTRY_COUNTRIES];
  if (antes.country && !paises.includes(antes.country)) paises.unshift(antes.country);
  const sinConfirmar = !!user.email && !user.emailVerified && correoActivo === true && datos.email.trim() === user.email.trim();
  const ayudaUsuario = pareceCorreo(datos.username.trim()) ? "Con él entras a la web. Como es un correo, los demás no lo ven." : "Con él entras a la web.";

  /** Pone el usuario libre que propuso el servidor y deja el cursor en su campo (el botón se va junto con el error). */
  const usar = (campo: CampoDelPerfil, valor: string) => {
    pon(campo)(valor);
    document.getElementById(ID[campo])?.focus();
  };

  /**
   * El mensaje debajo de su campo, y el botón con el usuario libre que propone el servidor. «Usar» se traduce solo y el
   * usuario va aparte, sin traducir: en una sola frase, el traductor la dejaba entera en español, porque no cambia una
   * frase si lo de su hueco no parece un nombre («luisr2»).
   */
  const fallo = (campo: CampoDelPerfil) => {
    const f = fallos[campo];
    if (!f) return null;
    const sugerencia = f.sugerencia;
    return (
      <div className="grid justify-items-start gap-2" id={`${ID[campo]}-fallo`}>
        <p className="pf-error" role="alert"><CircleAlert aria-hidden="true" />{f.texto}</p>
        {sugerencia && (
          <button type="button" className="ps-suave" onClick={() => usar(campo, sugerencia)} data-testid={`${ID[campo]}-usar`}>
            <span>Usar <span translate="no">{sugerencia}</span></span>
          </button>
        )}
      </div>
    );
  };
  /** El id del mensaje de error de un campo, mientras lo tiene (lo marca como inválido y el lector lo lee con el campo). */
  const idFallo = (campo: CampoDelPerfil) => (fallos[campo] ? `${ID[campo]}-fallo` : undefined);
  /** Lo que todo campo de texto lleva: su nombre, su valor y, si hubo un error, cómo leerlo. */
  const comun = (campo: CampoDelPerfil) => ({
    id: ID[campo],
    value: datos[campo],
    onChange: (e: { target: { value: string } }) => pon(campo)(e.target.value),
    "aria-invalid": idFallo(campo) ? true : undefined,
    "aria-describedby": idFallo(campo),
    className: "ca-entrada",
  });

  return (
    <VentanaLado titulo="Mis datos" detalle="Tu nombre, tu país y cómo contactarte." icono={UserPen} alCerrar={alCerrar} quiereSalir={quiereSalir} testId="ventana-mis-datos">
      {(cerrar) => ({
        cuerpo: (
          <form id="pf-datos" noValidate onSubmit={enviar(cerrar)} className="pf-datos grid gap-4" data-testid="form-mis-datos">
            <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-vista-titulo">
              <h3 id="pf-vista-titulo" className="pf-h3"><i aria-hidden="true"><Eye /></i>Así te ven en la Comunidad</h3>
              <div className="pf-vista" data-testid="perfil-vista">
                <Imagen key={user.avatarUrl ?? ""} url={user.avatarUrl} nombre={vista.nombre} clase="pf-mini" />
                <div>
                  <b translate="no">{vista.nombre}</b>
                  <small>
                    {vista.arroba && <span translate="no">{`@${vista.arroba}`}</span>}
                    {vista.cargo && <span>{vista.cargo}</span>}
                    {vista.pais && <span>{vista.pais}</span>}
                  </small>
                </div>
              </div>
            </section>

            <Bloque icono={UserRound} titulo="Lo que ven los demás" nota="Sale junto a lo que publicas en la Comunidad, que puede ver cualquiera.">
              <Campo id={ID.displayName} nombre="Tu nombre" valor={datos.displayName} tope={TOPES.displayName}>
                <Input {...comun("displayName")} maxLength={TOPES.displayName} aria-required="true" autoComplete="name" placeholder="Tu nombre completo" data-testid="input-display-name" />
                {fallo("displayName")}
              </Campo>
              <Campo id={ID.username} nombre="Tu usuario" ayuda={ayudaUsuario} valor={datos.username} tope={TOPES.username}>
                <Input {...comun("username")} maxLength={TOPES.username} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} data-testid="input-username" />
                {fallo("username")}
              </Campo>
              <Campo id={ID.country} nombre="País">
                <Elegir id={ID.country} valor={datos.country} alCambiar={pon("country")} fallo={idFallo("country")} testId="select-profile-country">
                  <option value="">Elige tu país</option>
                  {paises.map((p) => <option key={p} value={p}>{withAccents(p)}</option>)}
                </Elegir>
                {fallo("country")}
              </Campo>
            </Bloque>

            <Bloque icono={Contact} titulo="Para contactarte" nota="Solo lo ven la Administración, los maestros de tus clases y los encargados de tu iglesia.">
              <Campo id={ID.email} nombre="Tu correo" ayuda="Sirve para recuperar tu contraseña.">
                <Input {...comun("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={TOPES.email} placeholder="tu@correo.com" data-testid="input-profile-email" />
                {fallo("email")}
                {sinConfirmar && (
                  <div className="flex flex-wrap items-center gap-2" data-testid="perfil-correo-sin-confirmar">
                    <span className="pa-chip" data-s="mirar"><CircleAlert aria-hidden="true" />Sin confirmar</span>
                    <BotonEnlace enlace={enlace} testId="perfil-datos-enviar-enlace" />
                  </div>
                )}
              </Campo>
              <Campo id={ID.phone} nombre="Teléfono" opcional>
                <Input {...comun("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={TOPES.phone} placeholder="+1 234 567 8900" data-testid="input-profile-phone" />
                {fallo("phone")}
              </Campo>
            </Bloque>

            <Bloque icono={UserPen} titulo="Sobre ti" nota="Lo ve la Administración. Si das clases, tu biografía sale también en la página de tus cursos.">
              <Campo id={ID.bio} nombre="Biografía" opcional valor={datos.bio} tope={TOPES.bio}>
                <Parrafo id={ID.bio} valor={datos.bio} alCambiar={pon("bio")} tope={TOPES.bio} pista="Cuéntanos sobre ti y tu llamado..." fallo={idFallo("bio")} testId="textarea-bio" />
                {fallo("bio")}
              </Campo>
              {REDES.map((r) => (
                <Campo key={r.campo} id={ID[r.campo]} nombre={r.nombre} opcional valor={datos[r.campo]} tope={TOPES[r.campo]}>
                  <Input {...comun(r.campo)} type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={TOPES[r.campo]} placeholder={r.pista} data-testid={`input-${r.campo}`} />
                  {fallo(r.campo)}
                </Campo>
              ))}
            </Bloque>
          </form>
        ),
        pie: (
          <>
            {general && <p role="alert">{general}</p>}
            <div>
              <button type="submit" form="pf-datos" className="ps-boton" disabled={!hayCambios || guardar.isPending || guardado} data-testid="button-save-profile">
                {guardado ? <><Check aria-hidden="true" />Guardado</> : guardar.isPending ? <><Loader2 className="animate-spin" aria-hidden="true" />Guardando…</> : "Guardar"}
              </button>
            </div>
            {/* «¿Salir sin guardar?»: se abre encima, aparte (aquí no ocupa lugar), y se va junto con la ventana */}
            {pregunta}
          </>
        ),
      })}
    </VentanaLado>
  );
}

function Bloque({ icono: Icono, titulo, nota, children }: { icono: typeof Eye; titulo: string; nota: string; children: ReactNode }) {
  return (
    <section className="ps-tarjeta pf-bloque">
      <h3 className="pf-h3"><i aria-hidden="true"><Icono /></i>{titulo}</h3>
      <p className="pf-letra">{nota}</p>
      {children}
    </section>
  );
}
