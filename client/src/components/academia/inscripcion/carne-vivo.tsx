// El carné que se llena solo (25-dic-2026): mientras el alumno escribe su ficha ve su nombre y su país en su carné, y al
// confirmar aparece su número. Es un dibujo de la página, con los colores del carné de verdad (ese lo hace el servidor:
// server/academia-carne.ts). También sale, con un certificado de muestra, en la bienvenida y en la portada.
import { EmblemaAcademia } from "@/components/academia/emblema";
import { NOMBRE_ACADEMIA } from "@shared/academia-base";
import "./inscripcion.css";

const iniciales = (nombre: string) =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

/** Un QR de mentira: las tres esquinas y unos cuadritos (el de verdad lleva a la verificación). */
const PUNTOS = "0110101001101110100101101001011101001010110100110101011010";
function DibujoQr() {
  const esquina = (x: number, y: number) => <path key={`${x}-${y}`} d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`} fillRule="evenodd" />;
  const libres: [number, number][] = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (!((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12))) libres.push([x, y]);
  return (
    <svg viewBox="0 0 21 21" aria-hidden shapeRendering="crispEdges">
      {esquina(0, 0)}{esquina(14, 0)}{esquina(0, 14)}
      <path d={libres.filter((_, i) => PUNTOS[(i * 7 + (i >> 4)) % PUNTOS.length] === "1").map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("")} />
    </svg>
  );
}

/** Es un adorno: lo que dice está también escrito en la página (por eso los lectores de pantalla lo saltan). */
export function CarneVivo({ nombre, lugar, numero, foto, tira = false }: {
  nombre: string;
  /** País, ciudad o iglesia, debajo del nombre. */
  lugar?: string;
  /** Su matrícula, cuando ya la tiene. */
  numero?: string | null;
  foto?: string | null;
  /** En el teléfono, solo una tira con la foto y el nombre (mientras llena la ficha, para no empujar los campos). */
  tira?: boolean;
}) {
  return (
    <div className="fi-carne" data-tira={tira || undefined} data-listo={!!numero || undefined} aria-hidden data-testid="carne-vivo">
      <div className="fi-carne-arriba">
        <EmblemaAcademia className="fi-carne-logo" />
        <span><b translate="no">{NOMBRE_ACADEMIA}</b><small>Carné de estudiante</small></span>
      </div>
      <div className="fi-carne-cuerpo">
        <span className="fi-carne-foto" translate="no">{foto ? <img src={foto} alt="" /> : iniciales(nombre) || <EmblemaAcademia className="h-1/2 w-1/2" />}</span>
        <span className="fi-carne-datos">
          <strong translate={nombre ? "no" : undefined}>{nombre || "Tu nombre"}</strong>
          <em>{lugar || "Estudiante"}</em>
          <small>Matrícula</small>
          <b className="fi-carne-numero" translate="no">{numero ?? "AAF-····-·····"}</b>
        </span>
        <span className="fi-carne-qr"><DibujoQr /></span>
      </div>
    </div>
  );
}

/** Lo que se lleva: un certificado de muestra y, encima, su carné. */
export function MuestraDocumentos({ nombre, numero, certificado }: { nombre?: string; /** Su matrícula, si ya la tiene. */ numero?: string | null; /** De qué es el certificado de muestra. */ certificado: string }) {
  return (
    <div className="fi-muestra" aria-hidden>
      <div className="fi-cert">
        <span translate="no">{NOMBRE_ACADEMIA}</span>
        <b>Certificado</b>
        <strong translate={nombre ? "no" : undefined}>{nombre || "Tu nombre"}</strong>
        <small>{certificado}</small>
        <i><EmblemaAcademia className="h-full w-full" /></i>
      </div>
      <CarneVivo nombre={nombre ?? ""} numero={numero} />
    </div>
  );
}
