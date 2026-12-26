// Lo que comparten las reuniones de oración y los eventos (26-dic-2026): el botón para unirse por video, «¿Vas a ir?» con
// tres respuestas, quiénes van y la sala en vivo para abrirla. Los estilos van en cita.css (prefijo ci-), sin depender de
// la página: los detalles se abren en una ventana de lado, fuera de ella.
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Bell, Check, CircleHelp, ExternalLink, LogIn, Radio, UsersRound, Video, X, type LucideIcon } from "lucide-react";
import { Campo, Linea, VentanaLado } from "@/components/admin/campos";
import { Foto } from "@/components/comunidad/publicacion";
import { useStartLiveRoom } from "@/hooks/use-users";
import { loginUrl } from "@/lib/login-redirect";
import "./cita.css";

export type Respuesta = "confirmado" | "tal_vez" | "no_asistire";

/** El nombre que se muestra: nunca un correo (algunas cuentas viejas tienen el correo como usuario). */
export const nombreDe = (u: { displayName?: string | null; username?: string | null } | null | undefined) =>
  u?.displayName || (u?.username && !u.username.includes("@") ? u.username : "") || "Miembro";

const RESPUESTAS: { id: Respuesta; texto: string; icono: LucideIcon }[] = [
  { id: "confirmado", texto: "Asistiré", icono: Check },
  { id: "tal_vez", texto: "Tal vez", icono: CircleHelp },
  { id: "no_asistire", texto: "No podré", icono: X },
];

/** Una línea de aviso arriba de los detalles («está en curso», «ya pasó»). */
export function Aviso({ tono, icono: Icono, children }: { tono?: "vivo"; icono: LucideIcon; children: ReactNode }) {
  return <p className="ci-aviso" data-tono={tono}><Icono aria-hidden="true" />{children}</p>;
}

/** El botón grande para entrar a la reunión por video (sin `plataforma` conocida, «Unirse a la reunión»). */
export function Unirse({ url, plataforma, testId }: { url: string; plataforma: string | null; testId?: string }) {
  return (
    <a className="ps-boton ci-unirse" href={url} target="_blank" rel="noopener noreferrer" data-testid={testId}>
      <Video aria-hidden="true" />
      {plataforma ? <span>Unirse por <span translate="no">{plataforma}</span></span> : <span>Unirse a la reunión</span>}
      <ExternalLink aria-hidden="true" />
    </a>
  );
}

/**
 * «¿Vas a ir?» con las tres respuestas; tocar otra vez la marcada la quita. Sin cuenta, un enlace para entrar que vuelve a
 * `entrar`. `prueba` y `id` arman los data-testid (`asistir-confirmado-7`).
 */
export function TuRespuesta({ mia, ocupado, alResponder, entrar, recuerda, prueba, id }: {
  mia: Respuesta | null;
  ocupado: boolean;
  alResponder: (r: Respuesta) => void;
  entrar: string | null;
  recuerda: string;
  prueba: string;
  id: number;
}) {
  return (
    <div className="ps-tarjeta ci-vas">
      <p className="ci-rotulo">¿Vas a ir?</p>
      {entrar ? (
        <Link href={loginUrl(entrar)} className="ps-suave"><LogIn aria-hidden="true" />Entra para avisar que vas</Link>
      ) : (
        <>
          <div className="ci-respuestas" role="group" aria-label="Tu respuesta">
            {RESPUESTAS.map((x) => (
              <button key={x.id} type="button" aria-pressed={mia === x.id} data-respuesta={x.id} disabled={ocupado} onClick={() => alResponder(x.id)} data-testid={`${prueba}-${x.id}-${id}`}>
                <x.icono aria-hidden="true" />{x.texto}
              </button>
            ))}
          </div>
          {mia && mia !== "no_asistire" && <p className="ci-recuerda"><Bell aria-hidden="true" />{recuerda}</p>}
        </>
      )}
    </div>
  );
}

export type QuienVa = { id: number; nombre: string; foto: string | null; talVez: boolean };

/** Quiénes van (las que confirmaron primero), con «Tal vez» al lado de quienes no están seguros. */
export function QuienesVan({ titulo, nota, gente, cargando, nadie, children }: {
  titulo: string;
  nota?: string | null;
  gente: QuienVa[];
  cargando: boolean;
  nadie: string;
  /** Lo que va en lugar de la lista (sin cuenta, solo cuántos); `false` o nada: la lista. */
  children?: ReactNode;
}) {
  return (
    <div className="ps-tarjeta ci-van">
      <p className="ci-rotulo"><UsersRound aria-hidden="true" />{titulo}{nota && <span>{nota}</span>}</p>
      {children || (cargando ? null : gente.length ? (
        <ul>
          {gente.map((a) => (
            <li key={a.id}>
              <Foto nombre={a.nombre} url={a.foto} tam={32} />
              <b translate="no">{a.nombre}</b>
              {a.talVez && <small>Tal vez</small>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="ci-nadie">{nadie}</p>
      ))}
    </div>
  );
}

/**
 * La sala de video en vivo, para abrirla cuando no está en vivo: lo mismo que el botón de LiveRoom (el nombre, opcional, y
 * se les avisa a todos) con el diseño de la página. Ya en vivo, la sala la muestra LiveRoom arriba de la página.
 */
export function IniciarSala({ contexto, titulo, detalle, tituloVentana, detalleVentana, nombre: nombrePorDefecto }: {
  contexto: "prayer" | "event";
  titulo: string;
  detalle: string;
  tituloVentana: string;
  detalleVentana: string;
  /** El nombre de la sala si no se escribe otro. */
  nombre: string;
}) {
  const [abierta, setAbierta] = useState(false);
  const [nombre, setNombre] = useState("");
  const iniciar = useStartLiveRoom();
  return (
    <section className="ci-sala" aria-label={titulo} data-testid="iniciar-sala">
      <i aria-hidden="true"><Radio /></i>
      <div><b>{titulo}</b><small>{detalle}</small></div>
      <button type="button" className="ps-suave" onClick={() => setAbierta(true)} data-testid="button-iniciar-sala">Iniciar</button>
      {abierta && (
        <VentanaLado titulo={tituloVentana} detalle={detalleVentana} icono={Radio} alCerrar={() => setAbierta(false)} testId="ventana-iniciar-sala">
          {(cerrar) => ({
            cuerpo: (
              <>
                <Campo id="ci-sala-nombre" nombre="Nombre de la sala" opcional>
                  <Linea id="ci-sala-nombre" valor={nombre} alCambiar={setNombre} tope={100} pista={nombrePorDefecto} testId="input-sala-nombre" />
                </Campo>
                <div className="ps-tarjeta ci-incluye">
                  <p className="ci-rotulo">Lo que incluye la sala</p>
                  <ul>
                    <li>Video y audio en tiempo real</li>
                    <li>Chat de texto integrado</li>
                    <li>Compartir pantalla</li>
                    <li>Levantar la mano</li>
                    <li>Sin límite de tiempo y gratis (Jitsi Meet)</li>
                  </ul>
                </div>
              </>
            ),
            pie: (
              <div>
                <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
                <button
                  type="button"
                  className="ps-boton"
                  disabled={iniciar.isPending}
                  onClick={() =>
                    iniciar.mutate(
                      { context: contexto, contextId: "main", title: nombre.trim() || nombrePorDefecto },
                      {
                        onSuccess: () => {
                          cerrar();
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        },
                      },
                    )
                  }
                  data-testid="button-iniciar-sala-ahora"
                >
                  <Radio aria-hidden="true" />{iniciar.isPending ? "Iniciando…" : "Iniciar ahora"}
                </button>
              </div>
            ),
          })}
        </VentanaLado>
      )}
    </section>
  );
}
