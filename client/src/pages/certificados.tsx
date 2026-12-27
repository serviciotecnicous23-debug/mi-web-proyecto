import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Award, Download, CheckCircle, Clock, Search, FileText, X } from "lucide-react";
import { useRef, useState } from "react";
import { format } from "date-fns";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas as es } from "@/idioma/fechas";
import { useAuth } from "@/hooks/use-auth";
import { enLaApp } from "@/lib/en-la-app";
import { toast } from "@/hooks/use-toast";
import { CertificadoAjustado, descargarCertificado, imprimirCertificado } from "@/components/certificado/certificado";

// ========== MAIN PAGE ==========
export default function CertificadosPage() {
  const { user } = useAuth();
  const [selectedCert, setSelectedCert] = useState<any | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const { data: certificates = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/certificates/mine"],
    enabled: !!user,
  });

  // Los documentos de la Academia Avivando el Fuego (si la persona puede verla; si no, no se muestran).
  const { data: documentosAcademia = [], isLoading: cargandoAcademia } = useQuery<any[]>({
    queryKey: ["academia", "certificados"],
    queryFn: async () => {
      const res = await fetch("/api/academia/certificados", { credentials: "include" });
      return res.ok ? res.json() : [];
    },
    enabled: !!user,
    retry: false,
  });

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
        const res = await fetch(`/api/certificates/verify/${verifyCode.trim()}`);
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
  const handlePrint = () => { if (papel.current) imprimirCertificado(papel.current); };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto p-6 text-center">
          <p>Inicia sesión para ver tus certificados</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-orange-600 flex items-center gap-2">
            <Award className="h-8 w-8" /> Mis Certificados
          </h1>
          <p className="text-muted-foreground">Certificados obtenidos por cursos completados</p>
        </div>

        {/* Selected Certificate Preview + PDF */}
        {selectedCert && (
          <Card className="border-orange-300 border-2">
            <CardHeader className="flex flex-row flex-wrap justify-between items-start gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-orange-600" /> {selectedCert.courseName}
                </CardTitle>
                <CardDescription>Código: {selectedCert.verificationCode || selectedCert.certificateCode}</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={downloadPdf} disabled={generatingPdf} className="bg-orange-600 hover:bg-orange-700">
                  <Download className="h-4 w-4 mr-1" />
                  {generatingPdf ? "Generando..." : "Descargar PDF"}
                </Button>
                {!enLaApp() && (
                  <Button variant="outline" onClick={handlePrint}>
                    <FileText className="h-4 w-4 mr-1" /> Imprimir
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={() => setSelectedCert(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <CertificadoAjustado cert={selectedCert} papel={papel} />
            </CardContent>
          </Card>
        )}

        {/* Certificates Grid. (26-dic-2026) «Aún no tienes» solo si tampoco hay de la academia: antes lo decía y debajo los listaba. */}
        {isLoading || cargandoAcademia ? (
          <div className="text-center py-10"><Clock className="h-8 w-8 animate-spin text-muted-foreground mx-auto" /></div>
        ) : certificates.length === 0 ? (
          documentosAcademia.length > 0 ? null : <Card>
            <CardContent className="text-center py-10">
              <Award className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">Aún no tienes certificados.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Cuando un maestro o administrador marque tu curso como <Badge variant="secondary" className="mx-1">Completado</Badge> tu certificado aparecerá aquí automáticamente.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {certificates.map((cert: any) => (
              <Card
                key={cert.id}
                className="hover:shadow-lg transition-all cursor-pointer border-l-4 border-l-orange-400 hover:border-l-orange-600"
                onClick={() => setSelectedCert(cert)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-2.5 shrink-0">
                      <Award className="h-6 w-6 text-orange-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{cert.courseName || cert.course?.title || "Curso"}</h3>
                      {cert.teacherName && (
                        <p className="text-sm text-muted-foreground truncate">Instructor: {cert.teacherName}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">
                      {cert.issuedAt ? format(new Date(cert.issuedAt), "dd MMM yyyy", { locale: es }) : ""}
                    </span>
                    {cert.grade && <Badge variant="secondary">Nota: {cert.grade}</Badge>}
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                    <CheckCircle className="h-3 w-3" /> Verificado
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Academia Avivando el Fuego */}
        {documentosAcademia.length > 0 && (
          <div data-testid="certificados-academia">
            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Award className="h-5 w-5 text-orange-600" /> De la Academia Avivando el Fuego</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {documentosAcademia.map((d: any) => (
                <a key={d.codigo} href={`/academia/certificado/${d.codigo}`} className="block">
                  <Card className="hover:shadow-lg transition-all border-l-4 border-l-orange-400 hover:border-l-orange-600 h-full">
                    <CardContent className="pt-6">
                      <h3 className="font-semibold">{d.titulo}</h3>
                      {d.nivel && <p className="text-sm text-muted-foreground">Nivel {d.nivel.n} · {d.nivel.nombre}</p>}
                      {!d.nivel && d.especialidad && d.tipo === "materia" && <p className="text-sm text-muted-foreground">Especialidad en {d.especialidad.nombre}</p>}
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs text-muted-foreground">{format(new Date(d.emitido), "dd MMM yyyy", { locale: es })}</span>
                        {d.nota != null && <Badge variant="secondary">{d.tipo === "nivel" ? "Promedio" : "Nota"}: {d.nota}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 tracking-wider">{d.codigo}</p>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Verification */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Search className="h-4 w-4" /> Verificar un Certificado</CardTitle>
            <CardDescription>Ingresa el código de verificación para comprobar la autenticidad</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 max-w-md">
              <Input
                placeholder="Ej: CERT-ABC123… o AAF-XXXX-XXXX"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
              />
              <Button onClick={handleVerify} disabled={verifying}>
                {verifying ? "Verificando..." : "Verificar"}
              </Button>
            </div>
            {verifyResult && (
              <div className="mt-4">
                {verifyResult.error ? (
                  <p className="text-red-500 text-sm">{verifyResult.error}</p>
                ) : (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-600 mb-2">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-semibold">{verifyResult.academia ? `Documento válido · ${verifyResult.academia}` : "Certificado Válido"}</span>
                    </div>
                    <p className="text-sm"><strong>Estudiante:</strong> {verifyResult.studentName}</p>
                    <p className="text-sm"><strong>Curso:</strong> {verifyResult.courseName}</p>
                    {verifyResult.grade && (
                      <p className="text-sm"><strong>Calificación:</strong> {verifyResult.grade}</p>
                    )}
                    <p className="text-sm"><strong>Fecha:</strong> {verifyResult.issuedDateOverride || (verifyResult.issuedAt ? format(new Date(verifyResult.issuedAt), "dd/MM/yyyy") : "—")}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
