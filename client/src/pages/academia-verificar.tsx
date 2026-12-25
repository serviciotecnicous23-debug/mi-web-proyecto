// La verificación pública de un documento de la academia: la abre el QR del certificado o del carné. No pide cuenta ni
// muestra notas (server/academia-documentos.ts; rediseñada el 25-dic-2026).
import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useParams } from "wouter";
import { format } from "date-fns";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas as es } from "@/idioma/fechas";
import { Check, CircleAlert, X } from "lucide-react";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useTituloAcademia } from "@/components/academia/titulo";
import { normalizarCodigo, type VerificacionAcademia } from "@shared/academia-base";
import { verificarDocumento } from "@/components/academia/api";
import "@/components/academia/salon/salon.css";
import "@/components/academia/carne/carne.css";

const enLetras = (iso: string) => format(new Date(iso), "dd 'de' MMMM 'de' yyyy", { locale: es });

function Resultado({ r }: { r: VerificacionAcademia }) {
  const carne = r.tipo === "carne";
  return (
    <section className="sa-tarjeta mt-4" data-testid="verificar-resultado" data-valido={r.valido} aria-live="polite">
      {r.valido ? (
        <div className="ve-sello"><i aria-hidden><Check /></i><span><span>Documento válido</span><small>{r.academia}</small></span></div>
      ) : (
        <div className="ve-sello" data-mal><i aria-hidden><X /></i><span><span>Documento revocado</span>{r.revocado && <small>{enLetras(r.revocado)}</small>}</span></div>
      )}
      <dl className="ve-datos">
        <div><dt>Alumno</dt><dd>{r.nombre}</dd></div>
        <div><dt>Documento</dt><dd>{r.documento}{r.honores && !carne ? ", con honores" : ""}</dd></div>
        {r.matricula && <div><dt>Matrícula</dt><dd data-testid="verificar-matricula">{r.matricula}</dd></div>}
        {r.estatus ? (
          <div><dt>Estatus</dt><dd data-testid="verificar-estatus">{r.estatus}{r.honores ? " · Cuadro de honor" : ""}</dd></div>
        ) : (
          r.nivel && <div><dt>Nivel</dt><dd>{r.nivel}</dd></div>
        )}
        {!carne && r.especialidad && <div><dt>Especialidad</dt><dd>{r.especialidad}</dd></div>}
        <div><dt>{carne ? "Inscrito desde" : "Emitido"}</dt><dd>{enLetras(r.emitido)}</dd></div>
        <div><dt>Código</dt><dd>{r.codigo}</dd></div>
      </dl>
      <p className="px-4 pb-4 text-xs text-muted-foreground">{r.aclaracion}</p>
    </section>
  );
}

export default function AcademiaVerificar() {
  const { codigo } = useParams<{ codigo?: string }>();
  useTituloAcademia("Verificar un documento");
  const [, navegar] = useLocation();
  const [texto, setTexto] = useState(codigo ?? "");
  const [resultado, setResultado] = useState<VerificacionAcademia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    if (!codigo) return;
    setTexto(codigo);
    setBuscando(true);
    setResultado(null);
    setError(null);
    verificarDocumento(codigo)
      .then(setResultado)
      .catch((e) => setError(e.message))
      .finally(() => setBuscando(false));
  }, [codigo]);

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    const c = normalizarCodigo(texto);
    if (c) navegar(`/academia/verificar/${encodeURIComponent(c)}`);
  };

  return (
    <Layout>
      <div className="sa max-w-2xl mx-auto px-4 pt-6 pb-14">
        {/* (13-dic) también aquí se puede volver (quien llega por el código QR vuelve a la academia) */}
        <div className="mb-3"><Volver a="/academia" texto="Academia" /></div>
        <header className="sa-hero ve-hero" data-nivel={5}>
          <h1 tabIndex={-1}>Verificar un documento</h1>
          <p>Escribe el código que aparece en el certificado o en el carné, o escanea su código QR.</p>
          <form className="ve-buscar" onSubmit={buscar}>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="AAF-XXXX-XXXX" aria-label="Código del documento" autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="search" data-testid="verificar-codigo" />
            <button type="submit" className="sa-boton" data-tono="oro" disabled={!texto.trim() || buscando}><span>Verificar</span></button>
          </form>
        </header>
        {buscando && <p className="py-10 text-center text-muted-foreground" role="status">Verificando…</p>}
        {error && (
          <div className="sa-aviso mt-4" role="alert" data-testid="verificar-error">
            <i className="!bg-ac-mal-f !text-ac-mal-t" aria-hidden><CircleAlert /></i>
            <span>{error}</span>
          </div>
        )}
        {resultado && <Resultado r={resultado} />}
      </div>
    </Layout>
  );
}
