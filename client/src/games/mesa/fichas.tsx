/** Una fila de valores para escoger uno: la dificultad, los rivales, las reglas de un juego… */
export function Fichas<T extends string>({ titulo, valores, elegido, elegir }: { titulo: string; valores: { id: T; nombre: string }[]; elegido: T; elegir: (v: T) => void }) {
  return (
    <div className="jm-fichas" role="radiogroup" aria-label={titulo}>
      <b>{titulo}</b>
      {valores.map((v) => (
        <button key={v.id} type="button" role="radio" aria-checked={v.id === elegido} onClick={() => elegir(v.id)}>{v.nombre}</button>
      ))}
    </div>
  );
}
