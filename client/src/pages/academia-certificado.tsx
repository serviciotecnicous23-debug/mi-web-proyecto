// Un documento de la academia (certificado de materia, de nivel o de especialidad): verlo, descargarlo en PDF y compartir
// su enlace de verificación (server/academia-documentos.ts; rediseñado el 25-dic-2026).
import { useState } from "react";
import { Link, useParams } from "wouter";
import { format } from "date-fns";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas as es } from "@/idioma/fechas";
import { Award, ChevronRight, CircleAlert, Copy, Download, QrCode, Share2 } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { noLlego, useCertificado } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { DocumentoAjustado, DocumentoVista } from "@/components/academia/documento";
import { atributosDeDescarga } from "@/components/academia/descargas";
import { Volver } from "@/components/volver";
import "@/components/academia/salon/salon.css";
import "@/components/academia/carne/carne.css";

const comparte = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export default function AcademiaCertificado() {
  const { codigo } = useParams<{ codigo: string }>();
  const q = useCertificado(codigo);
  const { toast } = useToast();
  const [conCompartir] = useState(comparte);
  useTituloAcademia(q.data ? (q.data.tipo === "materia" ? `Certificado · ${q.data.titulo}` : q.data.titulo) : "Documento de la academia");
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    // sin cuenta (o si el documento es de otra persona): entrar, o comprobarlo en la verificación pública con su código
    const sinSesion = q.error?.status === 401;
    return (
      <Layout>
        <div className="sa max-w-xl mx-auto px-4 pt-6 pb-16">
          <Volver a="/academia" texto="Academia" />
          <div className="sa-tarjeta mt-4 p-6 text-center">
            <h1 className="titulo-academia text-2xl">Documento de la academia</h1>
            <Award className="w-10 h-10 mx-auto mt-4 text-ac-fuego" aria-hidden />
            <p className="mt-3 font-semibold">
              {sinSesion
                ? "El documento completo lo ve su dueño al entrar con su cuenta. Cualquiera puede comprobar que es válido con su código."
                : (q.error?.message ?? "No encontramos ese documento.")}
            </p>
            <div className="cn-botones justify-center !mt-5">
              {sinSesion && <a href={loginUrl()} className="sa-boton"><span>Entrar</span></a>}
              {codigo && <Link href={`/academia/verificar/${encodeURIComponent(codigo)}`} className="sa-boton" data-tono="suave"><span>Verificar este código</span></Link>}
            </div>
          </div>
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const volver =
    d.tipo === "nivel"
      ? { href: `/academia/nivel/${d.ref}`, texto: d.nivel ? `Nivel ${d.nivel.n} · ${d.nivel.nombre}` : "El nivel" }
      : d.tipo === "especialidad"
        ? { href: `/academia/especialidad/${d.ref}`, texto: d.especialidad ? `Especialidad en ${d.especialidad.nombre}` : "La especialidad" }
        : { href: `/academia/materia/${d.ref}`, texto: d.titulo };
  const archivo = `academia-${d.tipo === "materia" ? d.ref : `${d.tipo}-${d.ref}`}-${d.codigo}.pdf`.toLowerCase();
  const alPortapapeles = async (texto: string, titulo: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      toast({ title: titulo });
    } catch {
      window.prompt("Copia este texto:", texto);
    }
  };
  const copiarCodigo = () => void alPortapapeles(d.codigo, "Código copiado");
  const compartir = async () => {
    if (!conCompartir) return alPortapapeles(d.verificar, "Enlace copiado");
    try {
      await navigator.share({ title: d.titulo, url: d.verificar });
    } catch (e: any) {
      if (e?.name !== "AbortError") void alPortapapeles(d.verificar, "Enlace copiado");
    }
  };
  return (
    <Layout>
      <div className="sa max-w-4xl mx-auto px-4 pt-6 pb-14" data-nivel={d.nivel?.n ?? 5}>
        <div className="mb-3"><Volver a={volver.href} texto={volver.texto} /></div>
        {d.revocado && (
          <div className="sa-aviso mb-3" role="alert">
            <i className="!bg-ac-mal-f !text-ac-mal-t" aria-hidden><CircleAlert /></i>
            <span><strong className="block">Este documento fue revocado</strong>{d.motivo && <span className="font-medium">{d.motivo}</span>}</span>
          </div>
        )}
        <header className="sa-hero cn-hero">
          <h1 tabIndex={-1}>{d.tipo === "materia" ? "Certificado de la materia" : d.titulo}</h1>
          <p>{`Otorgado el ${format(new Date(d.emitido), "dd 'de' MMMM 'de' yyyy", { locale: es })}`}</p>
          <div className="cn-documento">
            <DocumentoAjustado>
              <DocumentoVista d={d} />
            </DocumentoAjustado>
          </div>
          <div className="cn-pie">
            <a href={`/api/academia/certificado/${encodeURIComponent(d.codigo)}/pdf`} download={archivo} {...atributosDeDescarga()} className="sa-boton" data-tono="oro" data-testid="certificado-pdf"><Download aria-hidden /> <span>Descargar PDF</span></a>
            <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => void compartir()} data-testid="certificado-compartir"><Share2 aria-hidden /> <span>Compartir</span></button>
          </div>
        </header>
        <ul className="sa-tarjeta cn-lista mt-4">
          <li>
            <Link href={`/academia/verificar/${d.codigo}`} data-testid="certificado-verificar">
              <i aria-hidden><QrCode /></i>
              <span><strong>Lo que ve quien lo comprueba</strong><small>Tu nombre, el documento y la fecha, sin tus notas. Se abre con el código QR o con el enlace que compartes.</small></span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
          <li>
            <button type="button" onClick={copiarCodigo}>
              <i aria-hidden><Award /></i>
              <span><strong className="tracking-wider" data-testid="certificado-codigo">{d.codigo}</strong><small>El código de verificación</small></span>
              <Copy aria-hidden />
            </button>
          </li>
        </ul>
      </div>
    </Layout>
  );
}
