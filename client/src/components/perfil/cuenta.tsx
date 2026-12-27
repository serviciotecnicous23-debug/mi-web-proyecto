// «Cuenta y seguridad» (26-dic-2026): cambiar la contraseña (cada campo con su nombre, lo que el teléfono necesita para
// guardarla, y un ojo para verla), el idioma, la pantalla clara u oscura, las personas que bloqueaste y la privacidad.
import { useState, type FormEvent, type MouseEvent } from "react";
import { Check, ChevronRight, CircleAlert, Eye, EyeOff, KeyRound, Languages, Loader2, Lock, Medal, Monitor, Moon, ShieldCheck, Sun } from "lucide-react";
import { Campo, VentanaLado } from "@/components/admin/campos";
import { useMatricula } from "@/components/academia/insignia-perfil";
import { PersonasBloqueadas } from "@/components/moderacion/bloquear";
import { useTheme } from "@/components/ThemeProvider";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { IDIOMAS_LISTOS, useIdioma } from "@/idioma/contexto";
import { irDesdeCapa } from "@/lib/navegacion";
import { pedir } from "@/lib/pedir";
import type { CuentaPropia } from "@/lib/perfil";
import "./perfil.css";

export function VentanaCuenta({ user, alCerrar }: { user: CuentaPropia; alCerrar: () => void }) {
  return (
    <VentanaLado titulo="Cuenta y seguridad" detalle="Tu contraseña, el idioma, la pantalla y las personas que bloqueaste." icono={KeyRound} alCerrar={alCerrar} testId="ventana-cuenta">
      {() => ({
        cuerpo: (
          <>
            <CambiarContrasena usuario={user.username} />
            <ElegirIdioma />
            <ElegirPantalla />
            <PersonasBloqueadas conVacio="No has bloqueado a nadie." />
            <TuPrivacidad />
          </>
        ),
        pie: null,
      })}
    </VentanaLado>
  );
}

function Titulo({ icono: Icono, id, children }: { icono: typeof Lock; id: string; children: string }) {
  return <h3 id={id} className="pf-h3"><i aria-hidden="true"><Icono /></i>{children}</h3>;
}

/** Un campo de contraseña con su ojo para verla mientras se escribe. */
function Clave({ id, nombre, ayuda, valor, alCambiar, autocompletar, testId }: { id: string; nombre: string; ayuda?: string; valor: string; alCambiar: (v: string) => void; autocompletar: "current-password" | "new-password"; testId: string }) {
  const [ver, setVer] = useState(false);
  return (
    <Campo id={id} nombre={nombre} ayuda={ayuda}>
      <div className="pf-clave">
        <Input id={id} type={ver ? "text" : "password"} value={valor} onChange={(e) => alCambiar(e.target.value)} autoComplete={autocompletar} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="ca-entrada pf-con-ojo" data-testid={testId} />
        <button type="button" className="pf-ojo" onClick={() => setVer((v) => !v)} aria-controls={id} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} title={ver ? "Ocultar contraseña" : "Mostrar contraseña"} data-testid={`${testId}-ver`}>
          {ver ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
    </Campo>
  );
}

function CambiarContrasena({ usuario }: { usuario: string }) {
  const { toast } = useToast();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [otra, setOtra] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const listo = !!actual && !!nueva && !!otra && !cambiando;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!listo) return;
    if (nueva.length < 8) return setError("La nueva contraseña debe tener al menos 8 caracteres.");
    if (nueva !== otra) return setError("Las contraseñas no coinciden.");
    setError(null);
    setCambiando(true);
    try {
      const r = await pedir<{ sesionesCerradas?: number }>("POST", "/api/users/change-password", { currentPassword: actual, newPassword: nueva });
      toast({
        title: "Contraseña actualizada",
        description: (r?.sesionesCerradas ?? 0) > 0
          ? "Tu contraseña ha sido cambiada. Por seguridad, se cerró la sesión en tus otros dispositivos."
          : "Tu contraseña ha sido cambiada exitosamente.",
      });
      setActual("");
      setNueva("");
      setOtra("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCambiando(false);
    }
  };

  const pon = (cambiar: (v: string) => void) => (v: string) => {
    cambiar(v);
    setError(null);
  };
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-contrasena" data-testid="cuenta-contrasena">
      <Titulo icono={Lock} id="pf-contrasena">Contraseña</Titulo>
      <p className="pf-letra">Al cambiarla se cierran tus otras sesiones.</p>
      <form className="grid gap-3" onSubmit={(e) => void enviar(e)} noValidate>
        {/* el teléfono guarda la contraseña nueva con este usuario */}
        <input type="text" name="username" autoComplete="username" value={usuario} readOnly hidden />
        <Clave id="pf-clave-actual" nombre="Contraseña actual" valor={actual} alCambiar={pon(setActual)} autocompletar="current-password" testId="input-clave-actual" />
        <Clave id="pf-clave-nueva" nombre="Nueva contraseña" ayuda="Mínimo 8 caracteres" valor={nueva} alCambiar={pon(setNueva)} autocompletar="new-password" testId="input-clave-nueva" />
        <Clave id="pf-clave-otra" nombre="Repite la nueva contraseña" valor={otra} alCambiar={pon(setOtra)} autocompletar="new-password" testId="input-clave-otra" />
        {error && <p className="pf-error" role="alert" data-testid="cuenta-clave-error"><CircleAlert aria-hidden="true" />{error}</p>}
        <button type="submit" className="ps-boton pf-ancho" disabled={!listo} data-testid="button-cambiar-clave">
          {cambiando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}Cambiar mi contraseña
        </button>
      </form>
    </section>
  );
}

/** Los nombres de las lenguas van en su propia lengua: no se traducen. */
function ElegirIdioma() {
  const { idioma, cambiar } = useIdioma();
  const [cambiando, setCambiando] = useState<string | null>(null);
  if (IDIOMAS_LISTOS.length < 2) return null;
  const elegir = async (codigo: string) => {
    if (codigo === idioma || cambiando) return;
    setCambiando(codigo);
    try {
      await cambiar(codigo);
    } finally {
      setCambiando(null);
    }
  };
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-idioma" data-testid="cuenta-idioma">
      <Titulo icono={Languages} id="pf-idioma">Idioma</Titulo>
      <div className="pf-opciones" role="group" aria-labelledby="pf-idioma">
        {IDIOMAS_LISTOS.map((i) => (
          <button key={i.codigo} type="button" className="pf-opcion" aria-pressed={i.codigo === idioma} disabled={!!cambiando} onClick={() => void elegir(i.codigo)} lang={i.codigo} dir={i.dir} data-testid={`idioma-${i.codigo}`}>
            {cambiando === i.codigo ? <Loader2 className="animate-spin" aria-hidden="true" /> : i.codigo === idioma && <Check className="pf-marca" aria-hidden="true" />}
            <span data-no-traducir="" translate="no">{i.nombre}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

const PANTALLAS = [
  { valor: "light", nombre: "Claro", icono: Sun },
  { valor: "dark", nombre: "Oscuro", icono: Moon },
  { valor: "system", nombre: "Automático", icono: Monitor },
] as const;

function ElegirPantalla() {
  const { theme, setTheme } = useTheme();
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-pantalla" data-testid="cuenta-pantalla">
      <Titulo icono={Sun} id="pf-pantalla">Pantalla clara u oscura</Titulo>
      <div className="pf-opciones" role="group" aria-labelledby="pf-pantalla">
        {PANTALLAS.map(({ valor, nombre, icono: Icono }) => (
          <button key={valor} type="button" className="pf-opcion" aria-pressed={theme === valor} onClick={() => setTheme(valor)} data-testid={`pantalla-${valor}`}>
            {theme === valor && <Check className="pf-marca" aria-hidden="true" />}
            <Icono aria-hidden="true" />
            <span>{nombre}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/**
 * Un enlace que sale de la ventana: la página nueva toma el lugar de la ventana en el historial, así «atrás» vuelve al
 * perfil y no a una ventana ya cerrada.
 */
function Salida({ href, icono: Icono, children, testId }: { href: string; icono: typeof Lock; children: string; testId: string }) {
  const ir = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    irDesdeCapa(href);
  };
  return (
    <a href={href} onClick={ir} className="pf-enlace" data-testid={testId}>
      <Icono aria-hidden="true" />
      <span>{children}</span>
      <ChevronRight className="pf-flecha" aria-hidden="true" />
    </a>
  );
}

function TuPrivacidad() {
  const { matricula } = useMatricula();
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-privacidad" data-testid="cuenta-privacidad">
      <Titulo icono={ShieldCheck} id="pf-privacidad">Tu privacidad</Titulo>
      <div className="pf-enlaces">
        <Salida href="/privacidad" icono={ShieldCheck} testId="cuenta-ir-privacidad">Cómo cuidamos tus datos</Salida>
        {matricula && <Salida href="/academia/cuadro-de-honor" icono={Medal} testId="cuenta-ir-honor">Salir o no en el cuadro de honor</Salida>}
      </div>
    </section>
  );
}
