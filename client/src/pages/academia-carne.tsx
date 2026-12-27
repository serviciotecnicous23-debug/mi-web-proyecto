// El carné digital de la academia: acredita la matrícula y se verifica con su QR (server/academia-matricula.ts;
// rediseñado el 25-dic-2026). Las imágenes y el PDF se hacen en el servidor (server/academia-carne.ts): la página solo los
// muestra y los enlaza, así que se descargan con su nombre en cualquier teléfono (también en la web instalada como app y
// en los navegadores de Facebook, Instagram o WhatsApp) y la página no dibuja nada al abrirse.
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, ChevronRight, Copy, Download, FileText, IdCard, ImageDown, Info, QrCode, RefreshCw, RotateCw } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import type { CarneVista } from "@shared/academia-base";
import { noLlego, useCarne } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { FotoCarne } from "@/components/academia/foto-carne";
import { entornoDeDescarga } from "@/components/academia/descargas";
import { Volver } from "@/components/volver";
import "@/components/academia/salon/salon.css";
import "@/components/academia/carne/carne.css";

const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

const puedeCompartir = () => typeof navigator !== "undefined" && typeof navigator.canShare === "function" && typeof navigator.share === "function";

/**
 * Las dos caras como archivos, para «Guardar en mi teléfono» (compartir → Guardar imagen). Se preparan apenas se ven
 * las imágenes (salen de la caché del navegador), así el botón responde al toque: el iPhone no deja compartir después
 * de esperar una descarga. null: todavía se preparan; []: este teléfono no puede (quedan las descargas).
 */
function useCarasParaCompartir(c: CarneVista | undefined, activo: boolean) {
  const [archivos, setArchivos] = useState<File[] | null>(null);
  const { frente, reverso, nombre } = c?.archivos ?? { frente: "", reverso: "", nombre: "" };
  useEffect(() => {
    setArchivos(null);
    if (!activo || !frente) return;
    let vivo = true;
    Promise.all(
      [frente, reverso].map((u) =>
        fetch(u, { credentials: "same-origin" }).then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        }),
      ),
    )
      .then(([f, r]) => {
        const lista = [new File([f], `${nombre}-frente.png`, { type: "image/png" }), new File([r], `${nombre}-reverso.png`, { type: "image/png" })];
        if (vivo) setArchivos(navigator.canShare({ files: lista }) ? lista : []);
      })
      .catch(() => {
        if (vivo) setArchivos([]);
      });
    return () => {
      vivo = false;
    };
  }, [frente, reverso, nombre, activo]);
  return archivos;
}

/** Una cara del carné tal como se descarga (la imagen del servidor), con su espacio reservado mientras llega. */
function Cara({ src, alt, testid }: { src: string; alt: string; testid: string }) {
  const [intento, setIntento] = useState(0);
  const [estado, setEstado] = useState<"cargando" | "lista" | "error">("cargando");
  useEffect(() => {
    setIntento(0);
    setEstado("cargando");
  }, [src]);
  return (
    <div className="cn-cara">
      {estado === "cargando" && <i aria-hidden />}
      {estado === "error" ? (
        <div className="cn-falla" role="alert">
          <p>No se pudo cargar esta cara del carné.</p>
          <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => { setIntento((i) => i + 1); setEstado("cargando"); }}><RotateCw aria-hidden /> <span>Volver a intentar</span></button>
        </div>
      ) : (
        <img src={intento ? `${src}&r=${intento}` : src} width={1012} height={638} alt={alt} decoding="async" onLoad={() => setEstado("lista")} onError={() => setEstado("error")} data-testid={testid} />
      )}
    </div>
  );
}

export default function AcademiaCarne() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = useCarne();
  useTituloAcademia("Mi carné");
  const [donde] = useState(entornoDeDescarga);
  const [comparte] = useState(() => donde.tactil && puedeCompartir());
  const [reverso, setReverso] = useState(false);
  const c = q.data;
  const caras = useCarasParaCompartir(c, comparte);
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!c) {
    const sinMatricula = q.error?.status === 409;
    const sinSesion = q.error?.status === 401;
    return (
      <Layout>
        <div className="sa max-w-xl mx-auto px-4 pt-6 pb-16">
          <Volver a="/academia" texto="Academia" />
          <div className="sa-tarjeta mt-4 p-6 text-center">
            <h1 className="titulo-academia text-2xl">Mi carné</h1>
            <IdCard className="w-10 h-10 mx-auto mt-4 text-ac-fuego" aria-hidden />
            <p className="mt-3 font-semibold">{sinMatricula ? "Tu carné se entrega al inscribirte en la academia." : q.error?.message ?? "No se pudo cargar tu carné."}</p>
            {sinMatricula && <Link href={enlaceInscripcion("/academia/carne")} className="sa-boton mt-4"><span>Inscribirme en la academia</span></Link>}
            {sinSesion && <a href={loginUrl("/academia/carne")} className="sa-boton mt-4"><span>Entrar</span></a>}
          </div>
        </div>
      </Layout>
    );
  }
  const { archivos } = c;
  // en el iPhone con la web instalada, la descarga se abre aparte (con su botón «Listo» para volver)
  const aparte = donde.iosInstalada ? { target: "_blank", rel: "noopener" } : {};
  const compartir = async () => {
    if (!caras?.length) return;
    try {
      await navigator.share({ files: caras, title: "Mi carné de estudiante" });
    } catch (e: any) {
      if (e?.name !== "AbortError") toast({ title: "No se pudo compartir", description: "Usa los botones de descarga o mantén el dedo sobre la imagen.", variant: "destructive" });
    }
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(c.numero);
      toast({ title: "Matrícula copiada" });
    } catch {
      window.prompt("Copia tu matrícula:", c.numero);
    }
  };
  const foto = <FotoCarne foto={c.foto} propia={c.fotoPropia} iniciales={iniciales(c.nombre)} alGuardar={() => void qc.invalidateQueries({ queryKey: ["academia"] })} />;
  return (
    <Layout>
      <div className="sa max-w-5xl mx-auto px-4 pt-6 pb-14" data-nivel={Math.min(5, Math.max(1, c.estatus.nivel || 1))}>
        <div className="mb-3"><Volver a="/academia/salon" texto="Mi salón" /></div>
        <header className="sa-hero cn-hero">
          <h1 tabIndex={-1}>Mi carné</h1>
          <p>{c.estatus.texto}</p>
          <div className="cn-tarjeta">
            <div className="cn-giro" data-reverso={reverso ? "" : undefined}>
              <Cara src={archivos.frente} alt={`Frente del carné de ${c.nombre}`} testid="carne-frente" />
              <Cara src={archivos.reverso} alt="Reverso del carné" testid="carne-reverso" />
            </div>
          </div>
          <div className="cn-pie">
            {comparte && caras?.length !== 0 ? (
              <button type="button" className="sa-boton" data-tono="oro" onClick={compartir} disabled={!caras} data-testid="carne-compartir"><ImageDown aria-hidden /> <span>Guardar en mi teléfono</span></button>
            ) : (
              <a href={archivos.pdf} download={`${archivos.nombre}.pdf`} {...aparte} className="sa-boton" data-tono="oro"><Download aria-hidden /> <span>Descargar para imprimir</span></a>
            )}
            <button type="button" className="sa-boton cn-voltear" data-tono="vidrio" aria-pressed={reverso} onClick={() => setReverso((r) => !r)} data-testid="carne-voltear"><RefreshCw aria-hidden /> <span>{reverso ? "Ver el frente" : "Ver el reverso"}</span></button>
          </div>
        </header>
        {donde.enApp && (
          <div className="sa-aviso mt-3.5" role="note" data-testid="carne-aviso-app">
            <i aria-hidden><Info /></i>
            <span>
              Estás en el navegador de una app (Facebook, Instagram, WhatsApp…), donde a veces las descargas no funcionan. Si no se descarga, abre
              esta página en Chrome o Safari: toca el menú (⋮ o ···) y elige «Abrir en el navegador». También puedes mantener el dedo sobre la
              imagen y guardarla.
            </span>
          </div>
        )}
        <div className="sa-dos">
          <div>
            {/* sin foto, ponerla es lo primero: el carné la necesita para acreditar */}
            {!c.foto && foto}
            <div className="sa-titulo"><h2>Descargarlo</h2></div>
            <ul className="sa-tarjeta cn-lista">
              <li>
                <a href={archivos.pdf} download={`${archivos.nombre}.pdf`} {...aparte} data-testid="carne-pdf">
                  <i aria-hidden><FileText /></i>
                  <span><strong>PDF para imprimir</strong><small>Hoja carta con las dos caras a tamaño real y marcas para recortar. Imprímela al 100 %.</small></span>
                  <Download aria-hidden />
                </a>
              </li>
              <li>
                <a href={`${archivos.frente}&descargar=1`} download={`${archivos.nombre}-frente.png`} {...aparte} data-testid="carne-imagen">
                  <i aria-hidden><IdCard /></i>
                  <span><strong>Imagen del frente</strong><small>Con tu foto, tu matrícula y tu QR.</small></span>
                  <Download aria-hidden />
                </a>
              </li>
              <li>
                <a href={`${archivos.reverso}&descargar=1`} download={`${archivos.nombre}-reverso.png`} {...aparte} data-testid="carne-imagen-reverso">
                  <i aria-hidden><RefreshCw /></i>
                  <span><strong>Imagen del reverso</strong><small>También puedes mantener el dedo sobre la imagen y guardarla.</small></span>
                  <Download aria-hidden />
                </a>
              </li>
            </ul>
          </div>
          <div>
            {c.foto && foto}
            <div className="sa-titulo"><h2>Tus datos</h2></div>
            <ul className="sa-tarjeta cn-lista">
              <li>
                <button type="button" onClick={copiar} data-testid="carne-copiar">
                  <i aria-hidden><IdCard /></i>
                  <span><strong>{c.numero}</strong><small>Tu número de matrícula</small></span>
                  <Copy aria-hidden />
                </button>
              </li>
              <li>
                <Link href={`/academia/verificar/${c.codigo}`} data-testid="carne-verificar">
                  <i aria-hidden><QrCode /></i>
                  <span><strong>Lo que ve quien escanea tu QR</strong><small>Tu nombre, tu matrícula y tu estatus de hoy, sin notas.</small></span>
                  <ChevronRight aria-hidden />
                </Link>
              </li>
              {!c.fotoPropia && c.foto && (
                <li>
                  <a href="#foto-del-carne">
                    <i aria-hidden><Camera /></i>
                    <span><strong>Usa la foto de tu perfil</strong><small>Puedes poner otra solo para el carné.</small></span>
                    <ChevronRight aria-hidden />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
