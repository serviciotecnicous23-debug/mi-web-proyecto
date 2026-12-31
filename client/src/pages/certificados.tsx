import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Award, ChevronRight, Download, CheckCircle, FileText, Loader2, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas as es } from "@/idioma/fechas";
import { useAuth } from "@/hooks/use-auth";
import { enLaApp } from "@/lib/en-la-app";
import { toast } from "@/hooks/use-toast";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { CertificadoAjustado, descargarCertificado, imprimirCertificado } from "@/components/certificado/certificado";

// ========== MAIN PAGE ==========
export default function CertificadosPage() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [selectedCert, setSelectedCert] = useState<any | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const deCursos = useQuery<any[]>({
    queryKey: ["/api/certificates/mine"],
    enabled: !!user,
  });

  // Los documentos de la Academia Avivando el Fuego (si la persona puede verla; si no, no se muestran).
  const deAcademia = useQuery<any[]>({
    queryKey: ["academia", "certificados"],
    queryFn: async () => {
      const res = await fetch("/api/academia/certificados", { credentials: "include" });
      if (res.status >= 500) throw new Error("No se pudo cargar.");
      return res.ok ? res.json() : [];
    },
    enabled: !!user,
    retry: 1,
  });
  const certificates = deCursos.data ?? [], documentosAcademia = deAcademia.data ?? [];
  // Lo que no llegó se dice (con «Intentar otra vez»): antes salía «Aún no tienes certificados».
  const faltan = [deCursos, deAcademia].filter((q) => !q.isLoading && !q.data);

  const handleVerify = async () => {
    if (!verifyCode.trim()) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      // Los códigos de la academia (AAF-XXXX-XXXX) se verifican en la academia; los demás, en la Escuela.
      if (/^\s*aaf/i.test(verifyCode)) {
        const res = await fetch(`/api/academia/verificar/${encodeURIComponent(verifyCode.trim())}`);
        const d = await res.json().catch(() => null);
        if (!res.ok || !d) setVerifyResult({ error: d?.message || "Documento no encontrado" });
        else if (!d.valido) setVerifyResult({ error: "Ese documento de la academia fue revocado." });
        else setVerifyResult({ studentName: d.nombre, courseName: `${d.documento}${d.honores ? ", con honores" : ""}${d.nivel ? ` (${d.nivel})` : d.especialidad ? ` (Especialidad en ${d.especialidad})` : ""}`, issuedAt: d.emitido, academia: d.academia });
      } else {
        const res = await fetch(`/api/certificates/verify/${encodeURIComponent(verifyCode.trim().toUpperCase())}`);
        if (res.ok) {
          setVerifyResult(await res.json());
        } else {
          setVerifyResult({ error: "Certificado no encontrado" });
        }
      }
    } catch {
      setVerifyResult({ error: "Error al verificar" });
    }
    setVerifying(false);
  };

  const papel = useRef<HTMLDivElement>(null);
  const downloadPdf = async () => {
    if (!papel.current) return;
    setGeneratingPdf(true);
    try {
      await descargarCertificado(papel.current, selectedCert?.courseName);
    } catch (err) {
      console.error("PDF generation error:", err);
      if (enLaApp()) toast({ title: "No se pudo crear el PDF", description: "Inténtalo de nuevo en un momento.", variant: "destructive" });
      else handlePrint();
    }
    setGeneratingPdf(false);
  };
  // el certificado se abre arriba de la lista: la página sube hasta él
  const abierto = useRef<HTMLElement>(null);
  useEffect(() => { if (selectedCert) abierto.current?.scrollIntoView({ block: "start" }); }, [selectedCert]);
  const handlePrint = () => { if (papel.current) imprimirCertificado(papel.current); };

  const verificar = (
    <section className="pg-tarjeta">
      <h2 className="pg-h2"><Search aria-hidden /> Verificar un certificado</h2>
      <p>Ingresa el código de verificación para comprobar la autenticidad</p>
      <form className="mt-3 flex flex-wrap gap-2.5" onSubmit={(e) => { e.preventDefault(); void handleVerify(); }}>
        <Input className="min-w-0 flex-[1_1_15rem]" placeholder="Ej: CERT-ABC123… o AAF-XXXX-XXXX" aria-label="Código de verificación" autoCapitalize="characters" spellCheck={false} value={verifyCode} onChange={(e) => setVerifyCode(e.target.value)} />
        <button type="submit" className="pg-suave grow sm:grow-0" disabled={verifying}>{verifying ? "Verificando..." : "Verificar"}</button>
      </form>
      <div role="status">
        {verifyResult?.error && <p className="pg-aviso mt-3" data-tono="mal">{verifyResult.error}</p>}
        {verifyResult && !verifyResult.error && (
          <div className="pg-aviso mt-3" data-tono="bien">
            <CheckCircle aria-hidden />
            <div className="grid min-w-0 gap-0.5 wrap-anywhere">
              <b>{verifyResult.academia ? `Documento válido · ${verifyResult.academia}` : "Certificado válido"}</b>
              <p><span>Estudiante:</span> <b translate="no">{verifyResult.studentName}</b></p>
              <p><span>Curso:</span> <b>{verifyResult.courseName}</b></p>
              {verifyResult.grade && <p><span>Calificación:</span> <b>{verifyResult.grade}</b></p>}
              <p><span>Fecha:</span> <b>{verifyResult.issuedDateOverride || (verifyResult.issuedAt ? format(new Date(verifyResult.issuedAt), "dd/MM/yyyy") : "—")}</b></p>
            </div>
          </div>
        )}
      </div>
    </section>
  );

  // (también sin cuenta: quien recibe un certificado de otra persona puede comprobarlo)
  const puerta = puertaDe({ user, isLoading });
  if (puerta !== "pasa") {
    return (
      <Pagina>
        {puerta === "cargando" ? <Hueco cuantos={1} /> : puerta === "no-llego" ? <NoLlego alIntentar={preguntarOtraVez} /> : (
          <Vacio icono={Award} principal titulo="Inicia sesión para ver tus certificados"><Link href={loginUrl()} className="pg-boton">Entrar</Link></Vacio>
        )}
        {verificar}
      </Pagina>
    );
  }

  return (
    <Pagina>
      <Portada icono={Award} titulo="Mis certificados" texto="Certificados obtenidos por cursos completados" />

      {selectedCert && (
        <section ref={abierto} className="pg-tarjeta scroll-mt-20" aria-label="El certificado">
          <div className="mb-3 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="text-[18px]/6 font-extrabold wrap-anywhere">{selectedCert.courseName}</h2>
              <p className="pg-texto wrap-anywhere"><span>Código:</span> {selectedCert.verificationCode || selectedCert.certificateCode}</p>
            </div>
            <button type="button" className="pg-suave w-11 shrink-0 px-0!" onClick={() => setSelectedCert(null)} aria-label="Cerrar el certificado"><X aria-hidden /></button>
          </div>
          <CertificadoAjustado cert={selectedCert} papel={papel} />
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" className="pg-boton grow" onClick={downloadPdf} disabled={generatingPdf}>
              {generatingPdf ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />} <span>{generatingPdf ? "Generando..." : "Descargar PDF"}</span>
            </button>
            {!enLaApp() && <button type="button" className="pg-suave grow" onClick={handlePrint}><FileText aria-hidden /> Imprimir</button>}
          </div>
        </section>
      )}

      {/* (26-dic-2026) «Aún no tienes» solo si tampoco hay de la academia: antes lo decía y debajo los listaba. */}
      {deCursos.isLoading || deAcademia.isLoading ? <Hueco cuantos={1} /> : faltan.length > 0 ? (
        <NoLlego alIntentar={() => faltan.forEach((q) => void q.refetch())} />
      ) : certificates.length === 0 && documentosAcademia.length === 0 && (
        <Vacio icono={Award} titulo="Aún no tienes certificados.">
          <p>Cuando completes un curso o apruebes una materia de la academia, tu certificado aparece aquí solo.</p>
        </Vacio>
      )}
      {certificates.length > 0 && (
        <section className="pg-tarjeta">
          <h2 className="pg-h2">De los cursos</h2>
          <div className="pg-filas">
            {certificates.map((cert: any) => (
              <button key={cert.id} type="button" className="pg-fila" aria-pressed={selectedCert?.id === cert.id} onClick={() => setSelectedCert(cert)}>
                <i aria-hidden="true"><Award /></i>
                <span>
                  <b>{cert.courseName || cert.course?.title || "Curso"}</b>
                  {cert.teacherName && <small><span>Instructor:</span> <span translate="no">{cert.teacherName}</span></small>}
                  <small>{cert.issuedAt ? format(new Date(cert.issuedAt), "dd MMM yyyy", { locale: es }) : ""}{cert.grade && <> · <span>Nota:</span> {cert.grade}</>}</small>
                </span>
                <ChevronRight aria-hidden />
              </button>
            ))}
          </div>
        </section>
      )}

      {documentosAcademia.length > 0 && (
        <section className="pg-tarjeta" data-testid="certificados-academia">
          <h2 className="pg-h2">De la Academia Avivando el Fuego</h2>
          <div className="pg-filas">
            {documentosAcademia.map((d: any) => (
              <Link key={d.codigo} href={`/academia/certificado/${d.codigo}`} className="pg-fila">
                <i aria-hidden="true"><Award /></i>
                <span>
                  <b>{d.titulo}</b>
                  {d.nivel && <small>Nivel {d.nivel.n} · {d.nivel.nombre}</small>}
                  {!d.nivel && d.especialidad && d.tipo === "materia" && <small>Especialidad en {d.especialidad.nombre}</small>}
                  <small>{format(new Date(d.emitido), "dd MMM yyyy", { locale: es })}{d.nota != null && <> · <span>{d.tipo === "nivel" ? "Promedio" : "Nota"}</span>: {d.nota}</>}</small>
                </span>
                <ChevronRight aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}
      {verificar}
    </Pagina>
  );
}
