// Mi expediente académico (kárdex): las materias en las que me inscribí con su avance y su nota, mis niveles y mis
// certificados (GET /api/academia/expediente). El PDF se hace en el servidor (GET /api/academia/expediente/pdf).
import { Link } from "wouter";
import { BookOpen, Download, FileText, IdCard } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { loginUrl } from "@/lib/login-redirect";
import { ACLARACION_DOCUMENTOS } from "@shared/academia-base";
import { useExpediente } from "@/components/academia/api";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { ChipEstatus, NivelesYCertificados, TablaAvance, fecha } from "@/components/academia/seguimiento";
import { atributosDeDescarga } from "@/components/academia/descargas";
import { VitrinaInsignias, insigniasDe } from "@/components/academia/insignias";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";

export default function AcademiaExpediente() {
  const q = useExpediente();
  useTituloAcademia("Mis notas");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    const sinInscripcion = q.error?.status === 409;
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <FileText className="w-12 h-12 mx-auto text-ac-fuego" />
          <p className="text-lg mt-4 mb-6">{sinInscripcion ? "Tu expediente empieza al inscribirte en la academia." : q.error?.message ?? "No se pudo cargar tu expediente."}</p>
          {sinInscripcion && <Link href={enlaceInscripcion("/academia/expediente")}><Button className="fire-btn-primary h-12 px-7">Inscribirme en la academia</Button></Link>}
          {q.error?.status === 401 && <a href={loginUrl("/academia/expediente")}><Button className="fire-btn-primary h-12 px-7">Entrar</Button></a>}
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const a = d.fila;
  const aprobadas = d.materias.filter((m) => m.estado === "aprobada");
  const enCurso = d.materias.filter((m) => m.estado === "en-curso");
  const conNota = aprobadas.filter((m) => m.nota != null);
  const promedio = conNota.length ? Math.round(conNota.reduce((s, m) => s + (m.nota ?? 0), 0) / conNota.length) : null;
  const resumen = [
    { valor: promedio == null ? "—" : String(promedio), texto: "Promedio", id: "promedio" },
    { valor: String(aprobadas.length), texto: aprobadas.length === 1 ? "Aprobada" : "Aprobadas", id: "aprobadas" },
    { valor: String(enCurso.length), texto: "En curso", id: "en-curso" },
  ];
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 pt-6 pb-16 space-y-6" id="expediente-academia">
        <div className="print:hidden">
          <Volver a="/academia/salon" texto="Mi salón" />
          <MenuAcademia actual="notas" className="mt-3" />
        </div>
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="data-label text-ac-pri-texto">Expediente académico</p>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">Mis notas</h1>
            <p className="text-lg font-semibold mt-2" data-testid="expediente-nombre">{a.nombre}</p>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-sm">
              <span className="tracking-wider">Matrícula {a.matricula}</span>
              {/* (en el teléfono va en su propia línea, sin un punto suelto al principio) */}
              <span className="text-muted-foreground basis-full md:basis-auto">Promoción {a.promocion} · desde el {fecha(a.desde)}</span>
              <ChipEstatus e={a.estatus} />
            </div>
            {d.mentor && <p className="text-sm text-muted-foreground mt-1" data-testid="expediente-mentor">Tu mentor en la academia: <strong className="text-foreground">{d.mentor.nombre}</strong></p>}
          </div>
          <div className="flex flex-wrap gap-2 md:shrink-0 print:hidden">
            <Link href="/academia/carne"><Button variant="outline" size="sm"><IdCard className="w-4 h-4 mr-1.5" /> Mi carné</Button></Link>
            <Button asChild size="sm" className="fire-btn-primary">
              <a href="/api/academia/expediente/pdf" download={`expediente-${a.matricula}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-") + ".pdf"} {...atributosDeDescarga()} data-testid="expediente-pdf">
                <Download className="w-4 h-4 mr-1.5" /> Descargar PDF
              </a>
            </Button>
          </div>
        </header>

        {/* (13-dic) lo principal de un vistazo */}
        {d.materias.length > 0 && (
          <ul className="grid grid-cols-3 gap-2" data-testid="expediente-resumen">
            {resumen.map((r) => (
              <li key={r.id} className="glass-card p-3 text-center">
                <span className="block font-display text-2xl font-bold leading-tight tabular-nums">{r.valor}</span>
                <span className="text-xs text-muted-foreground">{r.texto}</span>
              </li>
            ))}
          </ul>
        )}

        <section className="glass-card p-4 md:p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-1"><BookOpen className="w-4 h-4 text-ac-pri-texto" /> Materias</h2>
          <p className="text-sm text-muted-foreground mb-3">
            {d.materias.length
              ? `${aprobadas.length} ${aprobadas.length === 1 ? "aprobada" : "aprobadas"} de ${d.materias.length} ${d.materias.length === 1 ? "inscrita" : "inscritas"}.`
              : "Todavía no te inscribiste en ninguna materia."}
          </p>
          <TablaAvance materias={d.materias} propio />
        </section>

        <VitrinaInsignias insignias={insigniasDe(d.materias)} />
        <NivelesYCertificados d={d} propio />

        <p className="text-xs text-muted-foreground">Expediente al {fecha(new Date().toISOString())}. {ACLARACION_DOCUMENTOS}</p>
      </div>
    </Layout>
  );
}
