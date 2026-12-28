// Una publicación del muro de las iglesias o de los países, con la forma de las de Comunidad: quién la escribió y cuándo,
// el texto (con «Ver más» si es largo), la foto grande y debajo lo que cada página le ponga.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { fechaCompleta, hace } from "@/components/comunidad/publicacion";
import { FileAttachment } from "@/components/media/FileAttachment";
import { RichText } from "@/components/media/RichText";
import { iniciales } from "@/lib/iniciales";
import "./ig2-muro.css";

export function FotoPersona({ nombre, url }: { nombre: string; url?: string | null }) {
  const [rota, setRota] = useState(false);
  return <span className="ig2-foto" aria-hidden="true">{url && !rota ? <img src={url} alt="" loading="lazy" onError={() => setRota(true)} /> : iniciales(nombre)}</span>;
}

function Texto({ texto, testId }: { texto: string; testId?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [largo, setLargo] = useState(false);
  useLayoutEffect(() => {
    const p = caja.current?.querySelector<HTMLElement>(":scope > p");
    if (!p || abierto) return;
    const medir = () => setLargo(p.scrollHeight > p.clientHeight + 4);
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(p);
    return () => ojo.disconnect();
  }, [texto, abierto]);
  return (
    <>
      <div ref={caja} className="ig2-texto" data-corto={abierto ? undefined : ""}><RichText text={texto} testId={testId} /></div>
      {largo && <button type="button" className="pg-enlace ig2-mas" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>{abierto ? "Ver menos" : "Ver más"}</button>}
    </>
  );
}

export function Publicacion({ nombre, avatar, fecha, detalle, texto, imagen, alBorrar, borrando, ids = {}, children }: {
  nombre: string; avatar?: string | null; fecha: string; detalle?: string; texto: string; imagen?: string | null;
  alBorrar?: () => void; borrando?: boolean; ids?: { tarjeta?: string; autor?: string; fecha?: string; texto?: string; borrar?: string }; children?: ReactNode;
}) {
  return (
    <article className="ig2-pub" data-testid={ids.tarjeta}>
      <header className="ig2-quien">
        <FotoPersona nombre={nombre} url={avatar} />
        <div>
          <b translate="no" data-testid={ids.autor}>{nombre}</b>
          <small>
            <span><time dateTime={fecha} title={fechaCompleta(fecha)} data-testid={ids.fecha}>{hace(fecha)}</time></span>
            {detalle && <span translate="no">{detalle}</span>}
          </small>
        </div>
        {alBorrar && (
          <button type="button" className="ig2-icono" onClick={alBorrar} disabled={borrando} aria-label="Borrar la publicación" title="Borrar la publicación" data-testid={ids.borrar}>
            <Trash2 aria-hidden="true" />
          </button>
        )}
      </header>
      {texto && <Texto texto={texto} testId={ids.texto} />}
      {imagen && <FileAttachment url={imagen} name="Imagen de la publicación" fileType="image" />}
      {children}
    </article>
  );
}
