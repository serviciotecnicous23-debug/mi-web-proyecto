// El versículo de memoria (rediseñado el 25-dic-2026): primero se lee en grande, después se arma tocando las fichas en
// orden. Lo comprueba el servidor; si se equivoca, quedan puestas las fichas que iban bien.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, RotateCcw, ScrollText } from "lucide-react";
import type { MateriaDetalle } from "@shared/academia-base";
import { responderVersiculo, versiculoEstudio, versiculoPractica, type VersiculoEstudio, type VersiculoPractica } from "@/components/academia/api";
import { CabezaParte } from "@/components/academia/materia/partes";

export function VersiculoMateria({ materiaId, estado, toca }: { materiaId: string; estado: NonNullable<MateriaDetalle["versiculo"]>; toca: boolean }) {
  const qc = useQueryClient();
  const [fase, setFase] = useState<"inicio" | "estudio" | "practica" | "bien">(estado.aprendido ? "bien" : "inicio");
  const [estudio, setEstudio] = useState<VersiculoEstudio | null>(null);
  const [practica, setPractica] = useState<VersiculoPractica | null>(null);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [puntaje, setPuntaje] = useState<number | null>(estado.puntaje);
  const [ocupado, setOcupado] = useState(false);

  const hacer = async (que: () => Promise<void>) => {
    setOcupado(true);
    setAviso(null);
    try {
      await que();
    } catch (e: any) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const estudiar = () =>
    void hacer(async () => {
      setEstudio(await versiculoEstudio(materiaId));
      setFase("estudio");
    });
  const practicar = () =>
    void hacer(async () => {
      setPractica(await versiculoPractica(materiaId));
      setElegidas([]);
      setFase("practica");
    });
  const comprobar = () =>
    void hacer(async () => {
      const r = await responderVersiculo(materiaId, elegidas);
      if (r.bien) {
        setPuntaje(r.puntaje);
        setFase("bien");
        void qc.invalidateQueries({ queryKey: ["academia"] });
      } else {
        setAviso(r.hasta > 0 ? `Vas bien hasta la ficha ${r.hasta}. Revisa el orden desde ahí.` : "Revisa el orden desde el principio.");
        setElegidas(elegidas.slice(0, r.hasta));
      }
    });
  const fichas = practica?.fichas ?? [];
  const texto = (id: string) => fichas.find((f) => f.id === id)?.t ?? "";
  const libres = fichas.filter((f) => !elegidas.includes(f.id));

  return (
    <section id="versiculo" className="mt-parte" data-testid="versiculo-memoria">
      <CabezaParte
        icono={ScrollText}
        titulo="El versículo de memoria"
        detalle={fase === "bien" ? `Ya aprendiste ${estado.ref}.` : `${estado.ref}: apréndelo para poder dar el examen final.`}
        estado={fase === "bien" ? "hecho" : "abierto"}
        toca={toca && fase === "inicio"}
      />
      <div className="sa-tarjeta mt-cuerpo">
        {fase === "inicio" && (
          <>
            <p className="mt-dice">Primero lo lees varias veces en voz alta; después lo armas en orden, sin mirarlo.</p>
            <button type="button" onClick={estudiar} disabled={ocupado} className="sa-boton" data-testid="versiculo-estudiar"><span>Estudiar el versículo</span></button>
          </>
        )}
        {fase === "estudio" && estudio && (
          <>
            <blockquote className="mt-versiculo-t">{estudio.texto}</blockquote>
            <p className="mt-dice">Léelo tres veces en voz alta. Cuando estés listo, ármalo sin mirar.</p>
            <button type="button" onClick={practicar} disabled={ocupado} className="sa-boton" data-testid="versiculo-practicar"><span>Ya lo leí: armarlo</span></button>
          </>
        )}
        {fase === "practica" && (
          <>
            <p className="mt-dice">Toca las fichas en el orden correcto. Toca una ficha de arriba para quitarla.</p>
            <div className="mt-armado" data-testid="versiculo-armado">
              {elegidas.map((id) => (
                <button key={id} type="button" className="mt-ficha" onClick={() => setElegidas(elegidas.filter((x) => x !== id))}>{texto(id)}</button>
              ))}
              {!elegidas.length && <span>Tu versículo aparecerá aquí.</span>}
            </div>
            <div className="mt-fichas" data-testid="versiculo-fichas">
              {libres.map((f) => (
                <button key={f.id} type="button" className="mt-ficha" onClick={() => setElegidas([...elegidas, f.id])} data-ficha={f.id}>{f.t}</button>
              ))}
            </div>
            <div className="mt-botones">
              <button type="button" onClick={comprobar} disabled={ocupado || elegidas.length !== fichas.length} className="sa-boton" data-testid="versiculo-comprobar"><span>Comprobar</span></button>
              <button type="button" onClick={estudiar} disabled={ocupado} className="sa-boton" data-tono="suave"><span>Volver a leerlo</span></button>
            </div>
          </>
        )}
        {fase === "bien" && (
          <>
            <p className="mt-bien">
              <CheckCircle2 aria-hidden />
              <span>
                <span>¡Lo aprendiste!</span>{puntaje != null && <> <span>{`Puntaje: ${puntaje}.`}</span></>}
                <small>Repásalo cuando quieras: tu puntaje ya no cambia.</small>
              </span>
            </p>
            <button type="button" className="sa-boton" data-tono="suave" onClick={estudiar} disabled={ocupado}><RotateCcw aria-hidden /> <span>Repasarlo</span></button>
          </>
        )}
        {aviso && <p className="text-[14px] font-semibold text-ac-pri-texto" role="status">{aviso}</p>}
      </div>
    </section>
  );
}
