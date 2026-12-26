// El certificado de un curso: el mismo papel para quien lo recibe, para su maestro y para la Administración. Mide 800 px de
// ancho; en la pantalla se encoge hasta donde quepa y el PDF sale siempre de su tamaño.
import { useEffect, useRef, useState, type RefObject } from "react";
import { format } from "date-fns";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas as es } from "@/idioma/fechas";

const ANCHO = 800;
export type DatosCertificado = {
  id?: number; studentName?: string | null; courseName?: string | null; teacherName?: string | null; grade?: string | null; customMessage?: string | null; signatureUrl?: string | null;
  issuedDateOverride?: string | null; issuedAt?: string | null; verificationCode?: string | null; certificateCode?: string | null;
};

function Certificado({ cert }: { cert: DatosCertificado }) {
  const studentName = cert.studentName || "Estudiante";
  const courseName = cert.courseName || "Curso";
  const teacherName = cert.teacherName || "";
  const grade = cert.grade;
  const customMessage = cert.customMessage || "";
  const signatureUrl = cert.signatureUrl || "";
  const issuedDate = cert.issuedDateOverride
    ? cert.issuedDateOverride
    : cert.issuedAt
      ? format(new Date(cert.issuedAt), "dd 'de' MMMM 'de' yyyy", { locale: es })
      : format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es });
  const code = cert.verificationCode || cert.certificateCode || "";

  return (
    <div
      style={{
        width: "800px",
        minHeight: "566px",
        background: "linear-gradient(135deg, #fffbeb 0%, #ffffff 40%, #fef3c7 70%, #fff7ed 100%)",
        border: "4px solid #b45309",
        borderRadius: "12px",
        padding: "0",
        fontFamily: "'Georgia', 'Times New Roman', serif",
        position: "relative",
        overflow: "hidden",
        boxSizing: "border-box",
        boxShadow: "0 4px 24px rgba(180,83,9,0.12)",
      }}
    >
      {/* Decorative corner accents */}
      <div style={{ position: "absolute", top: "0", left: "0", width: "80px", height: "80px", borderTop: "4px solid #f59e0b", borderLeft: "4px solid #f59e0b", borderTopLeftRadius: "12px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "0", right: "0", width: "80px", height: "80px", borderTop: "4px solid #f59e0b", borderRight: "4px solid #f59e0b", borderTopRightRadius: "12px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "0", left: "0", width: "80px", height: "80px", borderBottom: "4px solid #f59e0b", borderLeft: "4px solid #f59e0b", borderBottomLeftRadius: "12px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "0", right: "0", width: "80px", height: "80px", borderBottom: "4px solid #f59e0b", borderRight: "4px solid #f59e0b", borderBottomRightRadius: "12px", pointerEvents: "none" }} />

      {/* Inner border */}
      <div style={{ position: "absolute", top: "12px", left: "12px", right: "12px", bottom: "12px", border: "1.5px solid #d9770633", borderRadius: "6px", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, padding: "40px 50px", textAlign: "center" }}>
        {/* Logo del ministerio */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", marginBottom: "6px" }}>
          <img
            src="/icons/logo-transparent.png?v4"
            alt="Logo Avivando el Fuego"
            crossOrigin="anonymous"
            style={{
              width: "72px",
              height: "72px",
              objectFit: "contain",
              filter: "drop-shadow(0 2px 8px rgba(180,83,9,0.18))",
            }}
          />
        </div>

        <h1 style={{ fontSize: "1.6em", color: "#92400e", margin: "0 0 2px", fontWeight: "bold", letterSpacing: "2px", textTransform: "uppercase" }}>
          Avivando el Fuego
        </h1>
        <p style={{ fontSize: "0.85em", color: "#a16207", margin: "0 0 6px", letterSpacing: "1px" }}>
          Ministerio Evangelístico Internacional
        </p>

        <div style={{ width: "200px", height: "1px", background: "linear-gradient(to right, transparent, #d97706, transparent)", margin: "12px auto" }} />

        <h2 style={{ fontSize: "1.8em", color: "#78350f", margin: "8px 0", fontWeight: "normal", letterSpacing: "3px", textTransform: "uppercase" }}>
          Certificado
        </h2>
        <p style={{ fontSize: "0.9em", color: "#92400e", margin: "2px 0 16px", fontStyle: "italic" }}>
          de Finalización
        </p>

        <p style={{ fontSize: "0.95em", color: "#78350f", margin: "0" }}>Se certifica que</p>

        <div style={{ margin: "10px 0", padding: "8px 0", borderBottom: "2px solid #d97706" }}>
          <p style={{ fontSize: "2em", color: "#1e3a5f", fontStyle: "italic", margin: "0", fontWeight: "bold" }}>
            {studentName}
          </p>
        </div>

        <p style={{ fontSize: "0.95em", color: "#78350f", margin: "12px 0 4px" }}>
          ha completado satisfactoriamente el curso
        </p>

        <p style={{ fontSize: "1.5em", color: "#b45309", fontWeight: "bold", margin: "6px 0 12px" }}>
          «{courseName}»
        </p>

        {customMessage && (
          <p style={{ fontSize: "0.85em", color: "#78350f", margin: "0 40px 10px", fontStyle: "italic", lineHeight: "1.4" }}>
            {customMessage}
          </p>
        )}

        {grade && (
          <p style={{ fontSize: "0.95em", color: "#78350f", margin: "4px 0" }}>
            Calificación obtenida: <strong style={{ color: "#b45309", fontSize: "1.1em" }}>{grade}</strong>
          </p>
        )}

        <p style={{ fontSize: "0.85em", color: "#92400e", margin: "8px 0 16px" }}>
          Otorgado el {issuedDate}
        </p>

        {/* Signatures */}
        <div style={{ display: "flex", justifyContent: "center", gap: "80px", marginTop: "20px", alignItems: "flex-end" }}>
          {teacherName && (
            <div style={{ textAlign: "center" }}>
              {signatureUrl && (
                <img
                  src={signatureUrl}
                  alt="Firma"
                  crossOrigin="anonymous"
                  style={{ width: "120px", height: "50px", objectFit: "contain", margin: "0 auto 4px" }}
                />
              )}
              <div style={{ width: "180px", borderTop: "2px solid #b4530966", margin: "0 auto", paddingTop: "6px" }}>
                <p style={{ margin: "0", fontWeight: "bold", color: "#1e3a5f", fontSize: "0.95em" }}>{teacherName}</p>
                <p style={{ margin: "2px 0 0", fontSize: "0.75em", color: "#92400e" }}>Instructor</p>
              </div>
            </div>
          )}
          <div style={{ textAlign: "center" }}>
            <img
              src="/icons/icon-192.png?v=6"
              alt=""
              crossOrigin="anonymous"
              style={{ width: "32px", height: "32px", objectFit: "contain", margin: "0 auto 4px", opacity: 0.7 }}
            />
            <div style={{ width: "180px", borderTop: "2px solid #b4530966", margin: "0 auto", paddingTop: "6px" }}>
              <p style={{ margin: "0", fontWeight: "bold", color: "#1e3a5f", fontSize: "0.95em" }}>Avivando el Fuego</p>
              <p style={{ margin: "2px 0 0", fontSize: "0.75em", color: "#92400e" }}>Ministerio</p>
            </div>
          </div>
        </div>

        {code && (
          <div style={{ marginTop: "16px", padding: "6px 16px", background: "rgba(180,83,9,0.08)", borderRadius: "4px", display: "inline-block" }}>
            <p style={{ fontSize: "0.7em", color: "#92400e", margin: "0" }}>
              Código de verificación: <strong>{code}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** El papel del ancho que haya (en el teléfono, entero y sin moverlo de lado). `papel` es para descargarlo o imprimirlo. */
export function CertificadoAjustado({ cert, papel }: { cert: DatosCertificado; papel: RefObject<HTMLDivElement | null> }) {
  const caja = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState({ escala: 0, alto: 0 });
  useEffect(() => {
    if (!caja.current || !papel.current) return;
    const medir = () => {
      const escala = Math.min(1, (caja.current?.clientWidth ?? 0) / ANCHO);
      setMedida({ escala, alto: (papel.current?.offsetHeight ?? 0) * escala });
    };
    const mira = new ResizeObserver(medir);
    mira.observe(caja.current);
    mira.observe(papel.current);
    return () => mira.disconnect();
  }, [papel]);
  return (
    <div ref={caja} style={{ width: "100%", height: medida.alto, overflow: "hidden" }} data-testid="certificado">
      <div ref={papel} style={{ width: ANCHO, transform: `scale(${medida.escala})`, transformOrigin: "0 0", marginLeft: medida.escala === 1 ? "auto" : undefined, marginRight: medida.escala === 1 ? "auto" : undefined }}>
        <Certificado cert={cert} />
      </div>
    </div>
  );
}

const archivoDe = (nombre: string | null | undefined) => `certificado-${(nombre || "curso").replace(/\s+/g, "-").toLowerCase()}.pdf`;

/** Baja el papel en PDF, de su tamaño (se copia fuera de la pantalla para no mover lo que se está viendo). */
export async function descargarCertificado(papel: HTMLElement, nombre: string | null | undefined): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  const fuera = document.createElement("div");
  fuera.style.cssText = `position:fixed;left:-10000px;top:0;width:${ANCHO}px`;
  const copia = papel.cloneNode(true) as HTMLElement;
  copia.style.transform = "none";
  fuera.appendChild(copia);
  document.body.appendChild(fuera);
  try {
    const lienzo = await html2canvas(copia, { scale: 2, useCORS: true, backgroundColor: "#fffbeb", logging: false, width: ANCHO, height: copia.scrollHeight, windowWidth: 900 });
    const ancho = 297; // mm: el de una hoja A4 acostada; el alto, el del papel, para que sea una sola página
    const alto = (lienzo.height / lienzo.width) * ancho;
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [ancho, alto] });
    pdf.addImage(lienzo.toDataURL("image/png"), "PNG", 0, 0, ancho, alto);
    pdf.save(archivoDe(nombre));
  } finally {
    fuera.remove();
  }
}

export function imprimirCertificado(papel: HTMLElement): void {
  const w = window.open("", "_blank");
  if (!w) return;
  const copia = papel.cloneNode(true) as HTMLElement;
  copia.style.transform = "none";
  w.document.write(`<!DOCTYPE html><html><head><title>Certificado</title><style>
      body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fff; }
      @media print { body { margin: 0; } @page { size: landscape; margin: 0; } }
    </style></head><body>${copia.outerHTML}</body></html>`);
  w.document.close();
  setTimeout(() => w.print(), 500);
}
