// Lo común del guion y de los mensajes de la Cabina: la puerta (solo la Administración), la ventana que sube desde abajo y el
// aviso corto con su «Deshacer».
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { enLaCabina } from "@/lib/incrustado";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { isAdminRole } from "@/lib/utils";
import "./cabina.css";

/** La página entera. Lo de adentro se dibuja solo si quien entra es de la Administración. */
export function Cabina({ nombre, fondo, children }: { nombre: string; fondo?: string; children: (cuenta: number) => ReactNode }) {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const puerta = puertaDe({ user, isLoading, puede: isAdminRole(user?.role) });
  const dentro = enLaCabina();
  useLayoutEffect(() => {
    if (!dentro) return;
    document.documentElement.classList.add("cab-dentro");
    return () => document.documentElement.classList.remove("cab-dentro");
  }, [dentro]);

  return (
    <main className="cab" data-fondo={fondo} aria-label={nombre} data-testid="cabina">
      {puerta === "pasa" ? children(user!.id) : (
        <div className="cab-puerta">
          {puerta === "cargando" && <div className="cab-gira" role="status" aria-label="Abriendo" />}
          {puerta === "entrar" && (
            <>
              <h2>Entra con tu cuenta del ministerio</h2>
              <p>Es la misma de la página. Se hace una sola vez en este aparato.</p>
              <a className="cab-boton" data-principal href={loginUrl()} data-testid="cabina-entrar">Entrar</a>
            </>
          )}
          {puerta === "no-es-suya" && (
            <>
              <h2>Esta parte es de la Administración</h2>
              <p>Entraste con una cuenta que no transmite. Cambia de cuenta en la página del ministerio.</p>
            </>
          )}
          {puerta === "no-llego" && (
            <>
              <h2>No hay señal</h2>
              <p>No se pudo comprobar tu cuenta.</p>
              <button type="button" className="cab-boton" data-principal onClick={() => preguntarOtraVez()}>Intentar otra vez</button>
            </>
          )}
        </div>
      )}
    </main>
  );
}

/** Abierta suelta desde el panel, cómo volver a él. Dentro de la Cabina ya están sus pestañas. */
export function Regreso() {
  return enLaCabina() ? null : <Link href="/admin?tab=radio-library" className="cab-redondo" aria-label="Volver al panel de la radio" data-testid="cabina-regreso"><ArrowLeft aria-hidden="true" /></Link>;
}

export function Ventana({ titulo, alCerrar, children, testId }: { titulo: string; alCerrar: () => void; children: ReactNode; testId?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    // (al cambiar de guion la ventana se quita sin pasar por «cerrar»)
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="cab-ventana"
      aria-label={titulo}
      data-testid={testId}
      onCancel={(e) => {
        e.preventDefault();
        cerrar.current();
      }}
      onClick={(e) => e.target === ref.current && cerrar.current()}
    >
      <header>
        <h2>{titulo}</h2>
        <button type="button" className="cab-redondo" onClick={() => cerrar.current()} aria-label="Cerrar"><X aria-hidden="true" /></button>
      </header>
      <div>{children}</div>
    </dialog>
  );
}

export type Aviso = { texto: string; boton?: string; alTocar?: () => void };
/** El aviso corto de abajo: se va solo a los 5 segundos (8 si tiene botón). */
export function useAviso(): [ReactNode, (a: Aviso | string) => void] {
  const [aviso, setAviso] = useState<(Aviso & { n: number }) | null>(null);
  const n = useRef(0);
  const avisar = useCallback((a: Aviso | string) => setAviso({ ...(typeof a === "string" ? { texto: a } : a), n: ++n.current }), []);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), aviso.boton ? 8000 : Math.max(5000, aviso.texto.length * 70));
    return () => clearTimeout(t);
  }, [aviso]);
  const pieza = aviso && (
    <div className="cab-aviso" role="status" key={aviso.n} data-testid="cabina-aviso">
      <span>{aviso.texto}</span>
      {aviso.boton && (
        <button
          type="button"
          onClick={() => {
            aviso.alTocar?.();
            setAviso(null);
          }}
        >
          {aviso.boton}
        </button>
      )}
    </div>
  );
  return [pieza, avisar];
}

/** Que la pantalla no se apague mientras se lee (si el teléfono lo permite). */
export function usePantallaDespierta(si: boolean) {
  useEffect(() => {
    if (!si || !("wakeLock" in navigator)) return;
    let cerrojo: WakeLockSentinel | null = null, fin = false;
    const pedir = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then((c) => (fin ? void c.release() : (cerrojo = c))).catch(() => {});
    };
    pedir();
    document.addEventListener("visibilitychange", pedir); // (al salir de la página el teléfono lo suelta)
    return () => {
      fin = true;
      document.removeEventListener("visibilitychange", pedir);
      void cerrojo?.release().catch(() => {});
    };
  }, [si]);
}

/** Algo que se recuerda en este aparato (el tamaño de la letra, el fondo…). */
export function useRecordado<T extends object>(clave: string, deFabrica: T): [T, (con: Partial<T>) => void] {
  const [valor, setValor] = useState<T>(() => {
    try {
      return { ...deFabrica, ...JSON.parse(localStorage.getItem(clave) ?? "{}") };
    } catch {
      return deFabrica;
    }
  });
  const cambiar = useCallback((con: Partial<T>) => setValor((v) => {
    const queda = { ...v, ...con };
    try {
      localStorage.setItem(clave, JSON.stringify(queda));
    } catch {
      // (sin almacenamiento vale mientras la página esté abierta)
    }
    return queda;
  }), [clave]);
  return [valor, cambiar];
}
