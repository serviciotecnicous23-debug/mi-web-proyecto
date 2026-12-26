// El certificado de una persona (panel → Cursos → Terminaron): se ve tal como lo recibe, se baja en PDF y se corrige escribiendo
// (el papel cambia mientras se escribe).
import { useRef, useState } from "react";
import { Award, Download, Loader2, PenLine, Pencil, Save, Trash2 } from "lucide-react";
import { Campo, Cargando, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { CertificadoAjustado, descargarCertificado } from "@/components/certificado/certificado";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { isAdminRole } from "@/lib/utils";
import { subirFirma, useCertificadoDe, useCursos, type CertificadoGuardado, type CursoPanel, type Inscrito } from "./api-cursos";
import "./cursos.css";

export function VentanaCertificado({ inscrito, curso, alCerrar }: { inscrito: Inscrito; curso: CursoPanel; alCerrar: () => void }) {
  const { data, isLoading, error } = useCertificadoDe(inscrito.id);
  if (data) return <UnCertificado key={data.id} cert={data} alCerrar={alCerrar} />;
  return (
    <VentanaLado icono={Award} titulo="Certificado" detalle={curso.title} alCerrar={alCerrar} testId="ventana-certificado">
      {(cerrar) => ({ cuerpo: isLoading ? <Cargando que="el certificado" /> : <p className="pa-aviso" role="alert">{error?.message ?? "No se pudo abrir el certificado."}</p>, pie: <div><button type="button" className="ps-suave flex-1" onClick={cerrar}>Cerrar</button></div> })}
    </VentanaLado>
  );
}

function UnCertificado({ cert, alCerrar }: { cert: CertificadoGuardado; alCerrar: () => void }) {
  const { corregirCertificado: corregir } = useCursos();
  // la imagen de la firma solo la sube la Administración
  const administra = isAdminRole(useAuth().user?.role);
  const { toast } = useToast();
  const papel = useRef<HTMLDivElement>(null);
  const elegirFirma = useRef<HTMLInputElement>(null);
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [bajando, setBajando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const comoEsta = () => ({ studentName: cert.studentName ?? "", courseName: cert.courseName ?? "", teacherName: cert.teacherName ?? "", grade: cert.grade ?? "", customMessage: cert.customMessage ?? "", issuedDateOverride: cert.issuedDateOverride ?? "", signatureUrl: cert.signatureUrl ?? "" });
  const [f, setF] = useState(comoEsta);
  const poner = (c: Partial<typeof f>) => setF((x) => ({ ...x, ...c }));
  const fallo = (titulo: string, e: unknown) => toast({ title: titulo, description: e instanceof Error ? e.message : undefined, variant: "destructive" });
  const bajar = async () => {
    if (!papel.current) return;
    setBajando(true);
    await descargarCertificado(papel.current, f.studentName).catch((e) => fallo("No se pudo crear el PDF", e));
    setBajando(false);
  };
  const firmar = async (archivo: File | undefined) => {
    if (!archivo) return;
    setSubiendo(true);
    await subirFirma(archivo).then((signatureUrl) => poner({ signatureUrl })).catch((e) => fallo("No se pudo subir la firma", e));
    setSubiendo(false);
  };
  const guardar = () =>
    corregir.mutate(
      { id: cert.id, datos: { studentNameOverride: f.studentName.trim(), courseNameOverride: f.courseName.trim(), teacherName: f.teacherName.trim(), grade: f.grade.trim(), customMessage: f.customMessage.trim(), issuedDateOverride: f.issuedDateOverride.trim(), signatureUrl: f.signatureUrl } },
      { onSuccess: () => { toast({ title: "Certificado corregido", description: "Quien lo abra ya lo ve así." }); setCorrigiendo(false); }, onError: (e) => fallo("No se pudo guardar", e) },
    );
  return (
    <VentanaLado icono={Award} titulo="Certificado" detalle={cert.studentName ?? ""} alCerrar={alCerrar} testId="ventana-certificado">
      {() => ({
        cuerpo: (
          <>
            <CertificadoAjustado cert={{ ...cert, ...f }} papel={papel} />
            {corrigiendo && (
              <div className="ps-tarjeta grid gap-3.5" data-testid="certificado-campos">
                <Campo id="cert-nombre" nombre="Nombre de la persona"><Linea id="cert-nombre" valor={f.studentName} alCambiar={(studentName) => poner({ studentName })} tope={90} testId="input-cert-student" /></Campo>
                <Campo id="cert-curso" nombre="Curso"><Linea id="cert-curso" valor={f.courseName} alCambiar={(courseName) => poner({ courseName })} tope={120} testId="input-cert-course" /></Campo>
                <div className="ca-dos">
                  <Campo id="cert-maestro" nombre="Maestro"><Linea id="cert-maestro" valor={f.teacherName} alCambiar={(teacherName) => poner({ teacherName })} tope={90} testId="input-cert-teacher" /></Campo>
                  <Campo id="cert-nota" nombre="Nota" opcional><Linea id="cert-nota" valor={f.grade} alCambiar={(grade) => poner({ grade })} tope={20} testId="input-cert-grade" /></Campo>
                </div>
                <Campo id="cert-fecha" nombre="Fecha" opcional ayuda="Como quieres que salga: «24 de diciembre de 2026». Vacía: el día en que se creó."><Linea id="cert-fecha" valor={f.issuedDateOverride} alCambiar={(issuedDateOverride) => poner({ issuedDateOverride })} tope={60} testId="input-cert-date" /></Campo>
                <Campo id="cert-mensaje" nombre="Mensaje" opcional valor={f.customMessage} tope={220}><Parrafo id="cert-mensaje" valor={f.customMessage} alCambiar={(customMessage) => poner({ customMessage })} tope={220} lineas={2} testId="input-cert-message" /></Campo>
                {administra && <div className="grid gap-2">
                  <TituloCuenta icono={PenLine}>Firma del maestro</TituloCuenta>
                  {f.signatureUrl && <img src={f.signatureUrl} alt="La firma" className="cr-firma" />}
                  <input ref={elegirFirma} type="file" accept="image/*" className="hidden" onChange={(e) => { void firmar(e.target.files?.[0]); e.target.value = ""; }} data-testid="input-cert-signature" />
                  <div className="flex gap-2">
                    <button type="button" className="ps-suave flex-1" disabled={subiendo} onClick={() => elegirFirma.current?.click()}>{subiendo ? <Loader2 className="animate-spin" aria-hidden="true" /> : <PenLine aria-hidden="true" />} {subiendo ? "Subiendo…" : f.signatureUrl ? "Cambiar la firma" : "Subir la firma"}</button>
                    {f.signatureUrl && <button type="button" className="ps-suave" onClick={() => poner({ signatureUrl: "" })} aria-label="Quitar la firma"><Trash2 aria-hidden="true" /></button>}
                  </div>
                  {!f.teacherName.trim() && <p className="cr-nadie">La firma sale sobre el nombre del maestro: escríbelo también.</p>}
                </div>}
              </div>
            )}
          </>
        ),
        pie: corrigiendo ? (
          <div>
            <button type="button" className="ps-suave" onClick={() => { setF(comoEsta()); setCorrigiendo(false); }}>Dejarlo como estaba</button>
            <button type="button" className="ps-boton" disabled={corregir.isPending || subiendo || !f.studentName.trim() || !f.courseName.trim()} onClick={guardar} data-testid="button-save-cert">{corregir.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />} Guardar</button>
          </div>
        ) : (
          <div>
            <button type="button" className="ps-suave" onClick={() => setCorrigiendo(true)} data-testid="button-edit-cert"><Pencil aria-hidden="true" /> Corregir</button>
            <button type="button" className="ps-boton" disabled={bajando} onClick={() => void bajar()} data-testid="button-download-cert">{bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />} {bajando ? "Creando…" : "Descargar PDF"}</button>
          </div>
        ),
      })}
    </VentanaLado>
  );
}
