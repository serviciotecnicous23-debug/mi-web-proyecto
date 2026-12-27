/** Los sabios que cuidan la casa, cuánto alumbra la columna de cada uno, y los implementos que prestan. */
import { Check, Lock } from "lucide-react";
import { abierto, cuantasEstrellas } from "@shared/mesa/avance";
import { CAMINO_SABIO, COLUMNAS, FINAL, IMPLEMENTOS, REINA, capituloDe, columnaLista, implementosDe, type Implemento } from "@shared/sabio-columnas";
import { t, tf } from "@/idioma/contexto";
import { useAvance } from "@/games/camino/avance-red";
import { ARTE_SABIO } from "./piezas";

export function Sabios({ visitar }: { visitar: (parada: number) => void }) {
  const h = useAvance("sabio").historia, mios = implementosDe(h);
  const todos = [
    ...COLUMNAS.map((c, i) => ({ ...c, parada: i, abre: abierto({ historia: h }, capituloDe(i, 0), CAMINO_SABIO), lista: columnaLista(h, i), estrellas: [0, 1, 2].reduce((s, l) => s + cuantasEstrellas(h[capituloDe(i, l)] ?? 0), 0), de: 9 })),
    { ...REINA, parada: COLUMNAS.length, abre: abierto({ historia: h }, FINAL, CAMINO_SABIO), lista: !!((h[FINAL] ?? 0) & 1), estrellas: cuantasEstrellas(h[FINAL] ?? 0), de: 3 },
  ];
  return (
    <div className="sj-sabios">
      <h2 className="font-serif">Los sabios de la casa</h2>
      <p>Cada uno cuida una parte de la Biblia. Su retrato se vuelve de oro cuando su columna alumbra entera.</p>
      <ul className="sj-galeria">
        {todos.map((s) => (
          <li key={s.quien}>
            <button type="button" onClick={() => visitar(s.parada)} data-lista={s.lista || undefined} data-cerrada={!s.abre || undefined} data-testid={`sabio-de-${s.quien}`}>
              <img src={`${ARTE_SABIO}sg-${s.quien}.webp`} alt="" width={720} height={720} loading="lazy" />
              <span><b className="font-serif">{s.nombre}</b><small>{s.libros}</small>{s.abre ? <i>{tf("{0} de {1} estrellas", s.estrellas, s.de)}</i> : <i><Lock aria-hidden="true" /> {t("Todavía no llega")}</i>}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="font-serif">Los implementos</h2>
      <p>Se ganan al encender la primera lámpara de cada columna y se llevan de dos en dos.</p>
      <ul className="sj-implementos">
        {(Object.keys(IMPLEMENTOS) as Implemento[]).map((id) => {
          const mio = mios.includes(id), x = IMPLEMENTOS[id], de = COLUMNAS.find((c) => c.implemento === id);
          return (
            <li key={id} data-mio={mio || undefined}>
              <img src={`${ARTE_SABIO}im-${id}.webp`} alt="" width={92} height={92} loading="lazy" />
              <p><b>{x.nombre}</b><span>{x.texto}</span><small>{mio ? <><Check aria-hidden="true" /> {t("Es tuyo")}</> : <><Lock aria-hidden="true" /> {tf("Enciende la primera lámpara de {0}", t(de!.nombre))}</>} · {t(x.ref)}</small></p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
