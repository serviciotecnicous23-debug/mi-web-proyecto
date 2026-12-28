// «Para la vida»: la respuesta del alumno en cada lección (25-dic-2026). Se guarda sola mientras escribe, al salir del cuadro
// y al cerrar la página. Sin señal queda en este aparato hasta que llega (27-dic; lib/reflexion-sin-enviar.ts), y si en otro aparato
// se escribió algo más, quedan las dos cosas. Cuándo se manda y cómo se junta lo deciden ./respuesta.ts y shared/reflexion.ts.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, CircleAlert, CloudOff, PenLine } from "lucide-react";
import type { LeccionVista } from "@shared/academia-base";
import type { Guardada } from "@shared/reflexion";
import { CabezaParte } from "@/components/academia/materia/partes";
import { buzon } from "@/lib/reflexion-sin-enviar";
import { Respuesta, mismoLugar } from "./respuesta";

/** Lo que hay escrito en la lección, cómo va su guardado y cómo cambiarlo. */
export function useParaLaVida(l: LeccionVista) {
  const id = l.leccion.id;
  const cuenta = l.docente ? null : l.cuenta;
  const { progreso } = l;
  const hay = useMemo<Guardada>(() => ({ texto: progreso?.reflexion ?? "", marcas: progreso?.marcas ?? {}, vez: progreso?.vez ?? 0 }), [progreso]);
  const [r] = useState(() => new Respuesta(buzon, cuenta ?? 0, id, hay));
  // Se pinta de una vez: si lo que llega de otro aparato tardara un instante en verse, la tecla que se toca mientras tanto lo borraría.
  // Y el cursor sigue donde estaba (el navegador lo manda al final).
  const cuadro = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef<{ texto: string; desde: number; hasta: number } | null>(null);
  const [suscribir] = useState(() => (pintar: () => void) =>
    r.suscribir(() => {
      const c = cuadro.current;
      cursor.current = c && document.activeElement === c ? { texto: c.value, desde: c.selectionStart, hasta: c.selectionEnd } : null;
      pintar();
    }),
  );
  useSyncExternalStore(suscribir, r.foto);
  useLayoutEffect(() => {
    const [c, x] = [cuadro.current, cursor.current];
    if (c && x && c.value !== x.texto) c.setSelectionRange(mismoLugar(x.texto, x.desde, c.value), mismoLugar(x.texto, x.hasta, c.value));
  }, [r.texto]);

  useEffect(() => {
    if (!cuenta) return;
    // lo que había quedado sin mandar; y después, al esconder la página, al volver a ella y al volver la señal
    r.abrir();
    const loQueFalte = () => void r.guardar();
    document.addEventListener("visibilitychange", loQueFalte);
    window.addEventListener("online", loQueFalte);
    return () => {
      document.removeEventListener("visibilitychange", loQueFalte);
      window.removeEventListener("online", loQueFalte);
      r.cerrar();
    };
  }, [cuenta, r]);
  // la lección se cargó otra vez: puede traer lo que se guardó desde otro lado
  useEffect(() => {
    if (cuenta) buzon.supo(cuenta, id, hay);
  }, [cuenta, hay, id]);

  const { texto, estado, porque, cabe, tope } = r;
  return {
    cuadro, texto, estado, porque, cabe, tope, puede: !!cuenta,
    escribir: (t: string) => r.escribir(t),
    guardar: () => void r.guardar(),
    /** Lo que va con «completar la lección», si todavía no se guardó; y cómo quedó. */
    porEntregar: () => (cuenta && r.falta() ? { ...r.sale(), cuenta } : null),
    llego: (g: Guardada) => cuenta && buzon.supo(cuenta, id, g),
  };
}

export function ParaLaVida({ l, tamano, vida }: { l: LeccionVista; tamano: number; vida: ReturnType<typeof useParaLaVida> }) {
  const { texto, estado, puede } = vida;
  return (
    <section id="para-la-vida" className="mt-parte" data-narra="vida" data-testid="para-la-vida">
      <CabezaParte
        icono={PenLine}
        titulo="Para la vida"
        detalle={puede ? "Tómate un momento para responder." : l.docente ? "Aquí responde cada alumno." : "Con tu cuenta puedes guardar tu respuesta."}
        estado={puede && texto.trim() && (!estado || estado.startsWith("guarda")) ? "hecho" : "abierto"}
      />
      <div className="sa-tarjeta mt-cuerpo le-vida" style={tamano !== 1 ? { zoom: tamano } : undefined}>
        <p data-no-traducir>{l.paraLaVida.texto}</p>
        <label htmlFor="reflexion" data-no-traducir>{l.paraLaVida.pregunta}</label>
        {puede && (
          <>
            <textarea id="reflexion" ref={vida.cuadro} value={texto} maxLength={vida.tope} onChange={(e) => vida.escribir(e.target.value)} onBlur={vida.guardar} rows={5} placeholder="Escribe aquí tu respuesta" />
            <p className="le-guarda" data-estado={estado || undefined} role="status" data-testid="reflexion-estado">
              {estado === "guardando" ? (
                <span>Guardando…</span>
              ) : estado === "guardada" ? (
                <><CheckCircle2 aria-hidden /> <span>Guardada</span></>
              ) : estado === "sin-conexion" ? (
                <><CloudOff aria-hidden /> <span>{vida.cabe ? "Sin conexión: se guardará al volver" : "Sin señal ni espacio: no cierres esta página"}</span></>
              ) : estado === "error" ? (
                <><CircleAlert aria-hidden /> <span>{vida.porque}</span> <button type="button" onClick={vida.guardar}>Intentar otra vez</button></>
              ) : (
                <span>Se guarda sola mientras escribes. No lleva nota.</span>
              )}
            </p>
            {texto.length >= vida.tope && <p className="le-guarda" data-estado="sin-conexion" role="status">Llegaste al máximo de letras.</p>}
          </>
        )}
      </div>
    </section>
  );
}
