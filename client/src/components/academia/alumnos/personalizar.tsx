import { Check } from "lucide-react";
import { aspectoInicial, COLORES_PELO_3D, COLORES_OJOS_3D, PIELES_3D, type Aspecto } from "@shared/academia-personaje";
import { RETRATOS_ALUMNO } from "@shared/academia-retratos";
import { RetratoTaller } from "./retrato-taller";

type Props = { a: Aspecto; cambiar: (p: Partial<Aspecto>) => void; rasgos?: boolean };

export function Personalizar({ a, cambiar, rasgos = false }: Props) {
  const b = a.base;
  const caras = RETRATOS_ALUMNO.filter(r => r.base === b);
  const n = Math.max(0, caras.findIndex(r => r.id === (a.rostro ?? a.ilustracion)));

  function figura(i: number): Partial<Aspecto> {
    const base = i ? "h" : "m";
    if (base === b) return {};
    const id = RETRATOS_ALUMNO.filter(r => r.base === base)[n].id;
    return { base, rostro: id, ilustracion: id, barba: false, bigote: false, pelo: aspectoInicial(base).pelo };
  }

  // Cada muestra aplica el mismo cambio que su botón, sin equipar premios en el borrador.
  function grupo(
    titulo: string,
    nombres: string[],
    actual: number,
    opcion: (i: number) => Partial<Aspecto>,
    muestra: "cara" | "busto" | readonly string[] = "cara",
  ) {
    const colores = typeof muestra !== "string";
    return <div role="group" aria-label={titulo}>
      <h3>{titulo}<span>{nombres[actual]}</span></h3>
      <div className={colores ? "ed-colores" : "taller-cartas"}
        style={colores ? undefined : { gridTemplateColumns: "repeat(" + nombres.length + ",minmax(0,1fr))" }}>
        {nombres.map((nombre, i) => {
          const cambio = opcion(i);
          return <button key={nombre} type="button" aria-label={nombre} title={nombre} aria-pressed={i === actual}
            onClick={() => { if (Object.keys(cambio).length) cambiar(cambio); }}>
            {typeof muestra === "string"
              ? <RetratoTaller a={{ ...a, ...cambio, accesorio: "nada" }} vista={muestra} />
              : <span style={{ backgroundColor: muestra[i] }} />}
            {!colores && actual === i && <Check aria-hidden />}
          </button>;
        })}
      </div>
    </div>;
  }

  return <div className="ed-rasgos">{rasgos ? <>
    {grupo("Peinado", ["Ondas", "Rizos", b === "m" ? "Moño" : "Alto", "Corto"], (a.peinado ?? 0) % 4, i => ({
      pelo: b === "h" ? (i === 3 ? "rapado" : "raya") : (i === 2 ? "monos" : "largo"), peinado: i,
    }))}
    {grupo("Cabello", COLORES_PELO_3D.map(c => c.nombre), a.colorPelo, i => ({ colorPelo: i }), COLORES_PELO_3D.map(c => c.color))}
    {b === "h" && grupo("Barba y bigote", ["Afeitado", "Barba", "Bigote", "Barba y bigote"],
      Number(!!a.barba) + 2 * Number(!!a.bigote), i => ({ barba: !!(i & 1), bigote: !!(i & 2) }))}
    {grupo("Ojos", COLORES_OJOS_3D.map(c => c.nombre), a.ojos ?? 0, i => ({ ojos: i }), COLORES_OJOS_3D.map(c => c.color ?? "#79422c"))}
    {grupo("Lentes", ["Sin lentes", "Con lentes"], Number(!!a.lentes), i => ({ lentes: !!i }))}
  </> : <>
    {grupo("Figura", ["Femenina", "Masculina"], b === "m" ? 0 : 1, figura, "busto")}
    {grupo("Edad", ["Joven", b === "m" ? "Adulta" : "Adulto", "Mayor"], a.edadVisual ?? 0, i => ({ edadVisual: i as 0 | 1 | 2 }))}
    {grupo("Estilo", ["Aventura", "Mini", "Clásico"], a.estilo3d ?? 0, i => ({ estilo3d: i as 0 | 1 | 2 }), "busto")}
    {grupo("Piel", PIELES_3D.map((_, i) => "Tono " + (i + 1)), a.piel, i => ({ piel: i }), PIELES_3D)}
    {grupo("Rostro", ["Ovalado", "Redondo", "Angular", "Alargado", "Ancho", "Fino"], n, i => ({ rostro: caras[i].id }))}
  </>}</div>;
}
