// Los reportes de la radio (Cabina → Reportes, pedido de Luis del 1-ene-2027: «un reporte detallado de todo»): los programas, quién
// oye, cómo va la radio todo el día y lo que se ha hecho. Se abre dentro de la Cabina, como una parte suya, o suelta desde el panel.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BarChart3, History, Mic, Radio, Users, type LucideIcon } from "lucide-react";
import { Link, useRoute } from "wouter";
import { recuerdo } from "@/components/cabina/reportes/comun";
import { CLAVE } from "@/components/cabina/reportes/datos";
import { LoQueSeHaHecho } from "@/components/cabina/reportes/hecho";
import { LaRadioTodoElDia } from "@/components/cabina/reportes/la-radio";
import { Oyentes } from "@/components/cabina/reportes/oyentes";
import { Programas } from "@/components/cabina/reportes/programas";
import { Reporte } from "@/components/cabina/reportes/reporte";
import { usePuente } from "@/components/cabina/puente";
import "@/components/admin/actividad/actividad.css";
import "@/components/admin/personas-piezas";
import "@/components/cabina/reportes/reportes.css";
import { useAuth } from "@/hooks/use-auth";
import { enLaCabina } from "@/lib/incrustado";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { isAdminRole } from "@/lib/utils";

const PARTES: [string, string, LucideIcon][] = [["programas", "Programas", Mic], ["oyentes", "Oyentes", Users], ["radio", "La radio", Radio], ["hecho", "Lo que se ha hecho", History]];

function LasPartes() {
  const [parte, setParte] = useState(recuerdo.parte ?? "programas");
  const elegir = (p: string) => {
    recuerdo.parte = p;
    setParte(p);
  };
  return (
    <>
      <nav className="rp-partes" aria-label="Qué quieres ver">
        {PARTES.map(([id, nombre, Icono]) => <button key={id} type="button" aria-pressed={parte === id} onClick={() => elegir(id)} data-testid={`reportes-${id}`}><Icono aria-hidden="true" />{nombre}</button>)}
      </nav>
      {parte === "oyentes" ? <Oyentes /> : parte === "radio" ? <LaRadioTodoElDia /> : parte === "hecho" ? <LoQueSeHaHecho /> : <Programas />}
    </>
  );
}

export default function CabinaReportes() {
  const dentro = enLaCabina();
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const puerta = puertaDe({ user, isLoading, puede: isAdminRole(user?.role) });
  const [, ruta] = useRoute("/cabina/reportes/:clave");
  const { visible } = usePuente("reportes");
  const qc = useQueryClient();
  const seVeia = useRef(true);
  // Al volver a esta parte de la Cabina se pide todo otra vez: pudo haber un programa mientras tanto.
  useEffect(() => {
    if (visible && !seVeia.current) void qc.invalidateQueries({ queryKey: CLAVE });
    seVeia.current = visible;
  }, [visible, qc]);

  // Dentro de la Cabina es una parte más de ella: oscura y con el fondo de la Cabina detrás.
  useLayoutEffect(() => {
    if (!dentro) return;
    const html = document.documentElement;
    const yaOscura = html.classList.contains("dark");
    const poner = () => {
      if (!html.classList.contains("dark")) html.classList.add("dark");
    };
    html.classList.add("cab-dentro", "rp-dentro");
    poner();
    // (si cambia el tema de la web, aquí sigue oscuro)
    const mira = new MutationObserver(poner);
    mira.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mira.disconnect();
      html.classList.remove("cab-dentro", "rp-dentro");
      if (!yaOscura) html.classList.remove("dark");
    };
  }, [dentro]);

  return (
    <main className="rp-pagina" data-testid="cabina-reportes">
      <section className="pa pa-sitio rp space-y-3" aria-label="Los reportes de la radio">
        <header className="ps-parte">
          {!dentro && <Link href="/admin?tab=radio-library" className="ps-suave rp-b px-3!" aria-label="Volver al panel de la radio" data-testid="reportes-regreso"><ArrowLeft aria-hidden="true" /></Link>}
          <i aria-hidden="true"><BarChart3 /></i>
          <div>
            <h1>Reportes</h1>
            <p className="rp-nota">Lo que ha pasado en tu radio</p>
          </div>
        </header>
        {puerta === "pasa" ? (ruta ? <Reporte clave={ruta.clave} /> : <LasPartes />) : (
          <div className="ps-tarjeta rp-puerta">
            {puerta === "cargando" && <p role="status">Abriendo…</p>}
            {puerta === "entrar" && (
              <>
                <h2>Entra con tu cuenta del ministerio</h2>
                <p className="rp-nota">Es la misma de la página. Se hace una sola vez en este aparato.</p>
                <a className="ps-boton rp-b px-6!" href={loginUrl()} data-testid="reportes-entrar">Entrar</a>
              </>
            )}
            {puerta === "no-es-suya" && <><h2>Esta parte es de la Administración</h2><p className="rp-nota">Entraste con una cuenta que no transmite.</p></>}
            {puerta === "no-llego" && <><h2>No hay señal</h2><button type="button" className="ps-boton rp-b px-6!" onClick={() => preguntarOtraVez()}>Intentar otra vez</button></>}
          </div>
        )}
      </section>
    </main>
  );
}
