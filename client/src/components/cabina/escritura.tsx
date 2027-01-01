// Escribir el guion: un campo de texto de los de siempre (pegar, dictar y corregir funcionan como en cualquier parte) y, detrás,
// una capa que colorea las partes, las notas y lo subrayado.
import { memo, useImperativeHandle, useLayoutEffect, useMemo, useRef, type Ref } from "react";
import { BookOpen, FileUp, Heading, StickyNote, Undo2 } from "lucide-react";
import { conClase, conTexto, limpiarTexto, renglonEn, type ClaseAMano, type ContenidoDeGuion, type Renglon } from "@shared/cabina-guion";
import { armar, deHtml } from "./archivos";
import { pedazosDe, type Pedazo } from "./lectura";

const RenglonDeCapa = memo(function RenglonDeCapa({ r, crudo, pedazos }: { r: Renglon; crudo: string; pedazos: Pedazo[] }) {
  return (
    <div data-clase={r.clase}>
      {crudo.slice(0, r.desde - r.d)}
      {pedazos.map((p) => (p.c ? <mark key={p.d} data-c={p.c}>{p.t}</mark> : p.t))}
      {crudo.slice(r.hasta - r.d) || "\u200b"}
    </div>
  );
});

export type Campo = {
  /** Pone un texto donde está el cursor, en su propio renglón. */
  insertar: (texto: string) => void;
  viendo: () => number;
};
type Props = {
  ref?: Ref<Campo>;
  g: ContenidoDeGuion & { titulo: string; fecha: string | null };
  renglones: Renglon[];
  /** Desde dónde se abre: lo que se estaba viendo al leer. */
  desde: number;
  enfocar: boolean;
  puedeDeshacer: boolean;
  /** `tecleando`: letras seguidas, que se deshacen juntas. */
  alCambiar: (con: Partial<ContenidoDeGuion> & { titulo?: string; fecha?: string | null }, tecleando?: boolean) => void;
  alDeshacer: () => void;
  alRehacer: () => void;
  alPedirVersiculo: () => void;
  alAbrirArchivo: () => void;
};

export function Escritura({ ref, g, renglones, desde, enfocar, puedeDeshacer, alCambiar, alDeshacer, alRehacer, alPedirVersiculo, alAbrirArchivo }: Props) {
  const caja = useRef<HTMLDivElement>(null), campo = useRef<HTMLTextAreaElement>(null), capa = useRef<HTMLDivElement>(null);
  const pendiente = useRef<[number, number] | null>(null);
  const cursor = useRef<[number, number]>([desde, desde]);
  const pedazos = useMemo(() => pedazosDe(g.texto, g.marcas, renglones), [g.texto, g.marcas, renglones]);

  useLayoutEffect(() => {
    const c = campo.current!;
    const r = renglonEn(renglones, desde), e = r && (capa.current!.children[r.n] as HTMLElement | undefined);
    if (e && desde > 0) caja.current!.scrollTop = e.offsetTop - 60;
    c.setSelectionRange(desde, desde);
    if (enfocar) c.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (después de un cambio hecho por un botón, el cursor queda donde toca)
  useLayoutEffect(() => {
    if (!pendiente.current) return;
    campo.current!.setSelectionRange(...pendiente.current);
    cursor.current = pendiente.current;
    pendiente.current = null;
  });

  const poner = (con: ContenidoDeGuion, en: number) => {
    const antes = g.texto.slice(0, en), despues = g.texto.slice(en);
    const base = conTexto({ texto: g.texto, marcas: g.marcas }, antes + con.texto + despues);
    const marcas = [...base.marcas, ...con.marcas.map((m) => ({ ...m, d: m.d + en, h: m.h + en }))].sort((a, b) => a.d - b.d || a.h - b.h);
    pendiente.current = [en + con.texto.length, en + con.texto.length];
    alCambiar({ texto: base.texto, marcas });
  };
  useImperativeHandle(ref, () => ({
    insertar: (texto) => {
      // en su propio renglón: después del renglón donde está el cursor
      const r = renglonEn(renglones, cursor.current[1]), en = r ? r.h : g.texto.length;
      const vacio = !r || r.clase === "vacio";
      poner({ texto: `${vacio ? "" : "\n"}${texto}${g.texto[en] === "\n" ? "" : "\n"}`, marcas: [] }, en);
      campo.current?.focus();
    },
    viendo: () => {
      const tope = caja.current!.scrollTop, hijos = capa.current!.children;
      for (let i = 0; i < hijos.length; i++) if ((hijos[i] as HTMLElement).offsetTop + (hijos[i] as HTMLElement).offsetHeight > tope) return renglones[i]?.d ?? 0;
      return 0;
    },
  }));

  const tocados = () => {
    const [a, b] = [campo.current!.selectionStart, campo.current!.selectionEnd];
    return renglones.filter((r) => r.d <= b && r.h >= a && (r.clase !== "vacio" || a === b));
  };
  const clase = (c: ClaseAMano) => {
    const t = tocados().filter((r) => r.clase !== "vacio");
    if (!t.length) return;
    const quitar = t.every((r) => r.clase === c);
    const marcas = t.reduce((m, r) => conClase({ texto: g.texto, marcas: m }, r, quitar ? "texto" : c), g.marcas);
    pendiente.current = [campo.current!.selectionStart, campo.current!.selectionEnd];
    alCambiar({ marcas });
    campo.current!.focus({ preventScroll: true });
  };
  // (mantener el cursor en el texto al tocar un botón: si no, el teléfono guarda el teclado)
  const quieto = { onPointerDown: (e: React.PointerEvent) => e.preventDefault() };

  return (
    <>
      <div className="cab-abajo" style={{ borderTop: 0, paddingBottom: 7 }} role="toolbar" aria-label="Para escribir">
        <button type="button" className="cab-accion" {...quieto} onClick={() => clase("parte")} data-testid="guion-parte"><Heading aria-hidden="true" />Título</button>
        <button type="button" className="cab-accion" {...quieto} onClick={() => clase("nota")} data-testid="guion-nota"><StickyNote aria-hidden="true" />Nota</button>
        <button type="button" className="cab-accion" onClick={alPedirVersiculo} data-testid="guion-versiculo"><BookOpen aria-hidden="true" />Versículo</button>
        <button type="button" className="cab-accion" onClick={alAbrirArchivo} data-testid="guion-archivo"><FileUp aria-hidden="true" />Archivo</button>
        <button type="button" className="cab-accion" {...quieto} disabled={!puedeDeshacer} onClick={alDeshacer} data-testid="guion-deshacer"><Undo2 aria-hidden="true" />Deshacer</button>
      </div>
      <div className="cab-escribir" ref={caja}>
        <div className="cab-fila">
          <input className="cab-campo" value={g.titulo} maxLength={120} placeholder="Nombre del programa" aria-label="Nombre del programa" onChange={(e) => alCambiar({ titulo: e.target.value }, true)} data-testid="guion-titulo" />
          <input className="cab-campo" type="date" value={g.fecha ?? ""} aria-label="Para qué día" onChange={(e) => alCambiar({ fecha: e.target.value || null })} />
        </div>
        <div className="cab-papel">
          <div className="cab-capa" ref={capa} aria-hidden="true">
            {renglones.map((r, i) => <RenglonDeCapa key={i} r={r} crudo={g.texto.slice(r.d, r.h)} pedazos={pedazos[i]} />)}
          </div>
          <textarea
            ref={campo}
            value={g.texto}
            aria-label="El guion"
            placeholder={"Escribe o pega aquí tu guion.\n\nLos títulos van EN MAYÚSCULAS y las notas (entre paréntesis)."}
            spellCheck
            lang="es"
            onSelect={(e) => (cursor.current = [e.currentTarget.selectionStart, e.currentTarget.selectionEnd])}
            onChange={(e) => {
              const queda = conTexto({ texto: g.texto, marcas: g.marcas }, e.target.value);
              alCambiar({ texto: queda.texto, marcas: queda.marcas }, true);
            }}
            onKeyDown={(e) => {
              if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
              const k = e.key.toLowerCase();
              if (k !== "z" && k !== "y") return;
              e.preventDefault();
              if (k === "y" || e.shiftKey) alRehacer();
              else alDeshacer();
            }}
            onPaste={(e) => {
              const html = e.clipboardData.getData("text/html"), plano = e.clipboardData.getData("text/plain");
              if (!html && !/[\r\t\u00a0]/.test(plano)) return;
              const con = html ? armar(deHtml(html)) : { texto: limpiarTexto(plano), marcas: [] };
              if (!con.texto.trim()) return;
              e.preventDefault();
              const { selectionStart: a, selectionEnd: b } = e.currentTarget;
              if (a === b) return poner(con, a);
              const sin = conTexto({ texto: g.texto, marcas: g.marcas }, g.texto.slice(0, a) + g.texto.slice(b));
              const queda = conTexto(sin, sin.texto.slice(0, a) + con.texto + sin.texto.slice(a));
              pendiente.current = [a + con.texto.length, a + con.texto.length];
              alCambiar({ texto: queda.texto, marcas: [...queda.marcas, ...con.marcas.map((m) => ({ ...m, d: m.d + a, h: m.h + a }))].sort((x, y) => x.d - y.d) });
            }}
            data-testid="guion-texto"
          />
        </div>
      </div>
    </>
  );
}
