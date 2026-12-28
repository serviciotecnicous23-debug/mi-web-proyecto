// El editor de una nota del cuaderno: el título arriba, la fecha y el texto que se escribe de corrido (cada renglón es un bloque,
// pero no se ven cajas ni formularios). Enter sigue la lista, borrar en un renglón vacío lo quita y Tab da sangría. Las herramientas
// llevan su nombre (28-dic): «Formato» (el estilo del renglón, las marcas del texto, las listas, la sangría y la línea), una tarea,
// un versículo, una idea importante, deshacer y rehacer. En el teléfono van abajo, junto al teclado, y en la computadora arriba
// (cuaderno.css). Se guarda solo (escritorio.ts): una nota nueva se crea con lo primero que se escribe. Cómo va el guardado lo
// muestra quien arma la cabecera (`cabecera`).
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, Bold, BookOpen, Check, Cloud, CloudOff, Highlighter, Italic, Lightbulb, List, ListChecks, ListIndentDecrease, ListIndentIncrease, ListOrdered, Loader2, Minus, Redo2, Strikethrough, TextQuote, Underline, Undo2 } from "lucide-react";
import { LIMITES, bloque, citaEscrita, enPedazos, type BloqueCuaderno, type NotaCompleta, type TipoBloque } from "@shared/cuaderno";
import { citaVisible } from "@shared/citas";
import { contiene } from "@shared/buscar-texto";
import { useNotaEditable } from "./escritorio";
import type { EstadoGuardado, NotaEnCurso, Paso } from "./guardado";
import { Historia } from "./historia";
import { TextoCuaderno, TextoDeCita, type AlAbrirCita } from "./texto";
import "./cuaderno.css";

/** El nombre de cada tipo de renglón y su texto de ayuda (el menú «/» y los lectores de pantalla). */
const TIPOS: { t: TipoBloque; nombre: string; ayuda: string }[] = [
  { t: "texto", nombre: "Cuerpo", ayuda: "" },
  { t: "titulo", nombre: "Título", ayuda: "Título" },
  { t: "subtitulo", nombre: "Encabezado", ayuda: "Encabezado" },
  { t: "lista", nombre: "Lista con viñetas", ayuda: "Elemento" },
  { t: "numerada", nombre: "Lista numerada", ayuda: "Elemento" },
  { t: "tarea", nombre: "Lista de tareas", ayuda: "Tarea" },
  { t: "cita", nombre: "Cita", ayuda: "Una frase para recordar" },
  { t: "versiculo", nombre: "Versículo", ayuda: "Lo que te enseña este versículo (opcional)" },
  { t: "aviso", nombre: "Idea importante", ayuda: "Una idea importante" },
  { t: "resaltado", nombre: "Resaltado", ayuda: "Un texto resaltado" },
  { t: "separador", nombre: "Línea", ayuda: "" },
];
const POR_TIPO = Object.fromEntries(TIPOS.map((x) => [x.t, x])) as Partial<Record<TipoBloque, (typeof TIPOS)[number]>>;
/** Un tipo que el editor no conozca se muestra como texto: una nota nunca debe dejar de abrirse. */
const tipoDe = (t: TipoBloque) => POR_TIPO[t] ?? TIPOS[0];
const SIGUE_IGUAL = new Set<TipoBloque>(["lista", "numerada", "tarea"]);
const CON_SANGRIA = SIGUE_IGUAL;

/** Lo que hizo otro equipo con la nota mientras se escribía aquí, y dónde está lo de aquí. */
const EN_OTRO_EQUIPO: Record<Paso, string> = {
  copia: "Cambió en otro equipo: esta es tu copia",
  aparte: "Cambió en otro equipo: lo tuyo quedó en una copia",
  eliminada: "Se eliminó en otro equipo: lo tuyo sigue en una nota nueva",
};

/** Lo que se dice de cada estado del guardado, lo mismo en corto (el de la cabecera) y si es algo que la persona tiene que saber. */
function comoVa(estado: EstadoGuardado, paso: Paso | null, porque: string | null, anotada: boolean) {
  const textos: Record<EstadoGuardado, string> = {
    guardado: "Guardado",
    guardando: "Guardando…",
    pendiente: "Guardando…",
    "sin-conexion": anotada ? "Sin conexión: se guardará al volver" : "Sin señal ni espacio: no cierres esta página",
    conflicto: EN_OTRO_EQUIPO[paso ?? "copia"],
    error: porque ? `No se guardó. ${porque}` : anotada ? "No se pudo guardar: lo tuyo sigue en este equipo" : "No se pudo guardar: no cierres esta página",
  };
  const corto = { ...textos, "sin-conexion": "Sin conexión", error: "Sin guardar", conflicto: paso === "eliminada" ? "Se eliminó en otro equipo" : "Cambió en otro equipo" }[estado];
  return { texto: textos[estado], corto, avisa: estado === "sin-conexion" || estado === "conflicto" || estado === "error" };
}

/** En la cabecera. Lo que la persona tiene que saber se dice entero en la hoja, en el lugar de la fecha (así el texto no salta). */
function Estado({ estado, texto, corto, avisa }: { estado: EstadoGuardado; texto: string; corto: string; avisa: boolean }) {
  const Icono = { guardado: Cloud, guardando: Loader2, pendiente: Loader2, "sin-conexion": CloudOff, conflicto: AlertTriangle, error: AlertTriangle }[estado];
  return (
    <span className="cu-estado" data-avisa={avisa || undefined} role="status" title={texto} data-testid="cuaderno-estado">
      <Icono className={estado === "guardando" ? "animate-spin" : ""} aria-hidden />
      {corto === texto ? <span>{texto}</span> : <><span aria-hidden>{corto}</span><span className="sr-only">{texto}</span></>}
    </span>
  );
}

/** El cursor está en otra casilla del mismo renglón (la cita de un versículo): no se lleva al texto. */
const enOtraCasilla = (texto: HTMLElement) => document.activeElement !== texto && !!texto.closest("[data-tipo]")?.contains(document.activeElement);

/** La fecha de arriba, como en Notas: «23 de noviembre de 2026, 10:42». */
const fechaDeNota = (iso: string) =>
  new Date(iso).toLocaleString("es", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });

type Props = {
  nota: NotaCompleta;
  /** La franja de arriba, con cómo va el guardado (null si es solo para leer). */
  cabecera?: (estado: React.ReactNode) => React.ReactNode;
  /** Lo que va debajo de la nota (sus etiquetas). */
  alPie?: React.ReactNode;
  /** En el panel de la lección: sin la línea que dice de qué lección es. */
  compacto?: boolean;
  alAbrirCita?: AlAbrirCita;
  alGuardar?: (n: NotaCompleta) => void;
  /** Dice en cuál se está escribiendo (puede pasar a ser una copia, o una nueva); null al cerrarse. */
  alAbrir?: (n: NotaEnCurso | null) => void;
  /** Solo para leer (la papelera). */
  soloLeer?: boolean;
  /** Recién empezada: el cursor va a su título. */
  empezar?: boolean;
  /** Mientras se elimina no se escribe en ella: se perdería. Salir sí se puede. */
  quieta?: boolean;
};

/** Para deshacer: el texto y dónde estaba el cursor. */
type Punto = { bloques: BloqueCuaderno[]; cursor: { id: string; en: number } | null };

export function EditorNota({ nota: inicial, cabecera, alPie, compacto, alAbrirCita, alGuardar, alAbrir, soloLeer, empezar, quieta }: Props) {
  const { nota, estado, paso, porque, anotada, deAfuera, cambiar, enCurso } = useNotaEditable(inicial, alGuardar, soloLeer);
  useEffect(() => {
    alAbrir?.(enCurso);
    return () => alAbrir?.(null);
  }, [alAbrir, enCurso]);
  const [enfocado, setEnfocado] = useState<string | null>(null);
  const [cursorAlFinal, setCursorAlFinal] = useState(true);
  const [formato, setFormato] = useState(false);
  // (si el texto cambió desde otro equipo, o ahora es otra nota, deshacer no lo puede quitar: se empieza otra vez)
  const historia = useRef({ de: deAfuera, pasos: new Historia<Punto>() });
  if (historia.current.de !== deAfuera) historia.current = { de: deAfuera, pasos: new Historia() };
  const { pasos } = historia.current;
  const areas = useRef(new Map<string, HTMLTextAreaElement>());
  const titulo = useRef<HTMLTextAreaElement | null>(null);
  // si el título cambia desde afuera (pasó a ser una copia) con el cursor en él, el navegador lo manda al final: sigue donde estaba
  const enTitulo = useRef({ texto: nota.titulo, desde: 0, hasta: 0 });
  useLayoutEffect(() => {
    const { texto, desde, hasta } = enTitulo.current;
    enTitulo.current.texto = nota.titulo;
    if (texto !== nota.titulo && document.activeElement === titulo.current) titulo.current?.setSelectionRange(desde, hasta);
  }, [nota.titulo]);

  useEffect(() => {
    if (empezar) titulo.current?.focus();
  }, []);

  const { bloques } = nota;
  const va = comoVa(estado, paso, porque, anotada);
  /** Dónde estaba el cursor antes de este cambio (al teclear, el navegador ya puso la letra). */
  const cursor = (): Punto["cursor"] => {
    const a = enfocado ? areas.current.get(enfocado) : undefined;
    const b = bloques.find((x) => x.id === enfocado);
    return a && b ? { id: b.id, en: Math.max(0, a.selectionStart - (a.value.length - b.texto.length)) } : null;
  };
  /** `tecleando`: la casilla en la que se está escribiendo (lo que se teclea seguido se deshace junto). */
  const setBloques = (f: (b: BloqueCuaderno[]) => BloqueCuaderno[], tecleando: string | null = null) => {
    const antes = cursor();
    cambiar((n) => {
      pasos.anotar({ bloques: n.bloques, cursor: antes }, tecleando);
      return { ...n, bloques: f(n.bloques) };
    });
  };

  // al enfocar un renglón, el cursor va al final (o al principio, al unir dos renglones); si se tocó la cita de un versículo, queda en ella
  useEffect(() => {
    if (!enfocado) return;
    const a = areas.current.get(enfocado);
    if (!a || enOtraCasilla(a)) return;
    a.focus();
    const p = cursorAlFinal ? a.value.length : 0;
    a.setSelectionRange(p, p);
  }, [enfocado, cursorAlFinal]);
  // (al volverlo un versículo, o al revés, la casilla es otra: el cursor va a la nueva y el teclado sigue abierto)
  const tipoEnfocado = enfocado ? bloques.find((b) => b.id === enfocado)?.t : undefined;
  useEffect(() => {
    const a = enfocado ? areas.current.get(enfocado) : undefined;
    if (!a || document.activeElement === a || enOtraCasilla(a)) return;
    a.focus();
    a.setSelectionRange(a.value.length, a.value.length);
  }, [tipoEnfocado]);
  // (el panel del formato le quita alto a la hoja: el renglón donde se escribe sigue a la vista)
  useEffect(() => {
    if (enfocado) areas.current.get(enfocado)?.scrollIntoView({ block: "nearest" });
  }, [formato]);

  const indice = (id: string) => bloques.findIndex((b) => b.id === id);
  const enfocar = (id: string | null, alFinal = true) => {
    setCursorAlFinal(alFinal);
    setEnfocado(id);
  };
  const cambiarBloque = (id: string, f: (b: BloqueCuaderno) => BloqueCuaderno, casilla?: string) =>
    setBloques((bs) => bs.map((b) => (b.id === id ? f(b) : b)), casilla && `${id}:${casilla}`);
  const insertarDespues = (id: string | null, ...nuevos: BloqueCuaderno[]) => {
    setBloques((bs) => {
      const i = id ? bs.findIndex((b) => b.id === id) : bs.length - 1;
      const out = [...bs];
      out.splice(i + 1, 0, ...nuevos);
      return out;
    });
    enfocar(nuevos[nuevos.length - 1].id, true);
  };
  /** Pone algo nuevo debajo de donde se escribe, y el cursor va a ello (de una línea, al renglón que le sigue). */
  const poner = (nuevo: BloqueCuaderno) =>
    insertarDespues(enfocado ?? (bloques.length ? bloques[bloques.length - 1].id : null), nuevo, ...(nuevo.t === "separador" ? [bloque("texto")] : []));
  const quitar = (id: string) => {
    const i = indice(id);
    setBloques((bs) => bs.filter((b) => b.id !== id));
    const anterior = bloques[i - 1];
    enfocar(anterior && anterior.t !== "separador" ? anterior.id : null, true);
  };
  /** Cambia el estilo del renglón (tocar otra vez el mismo estilo de lista lo vuelve texto, como en Notas). */
  const convertir = (id: string, t: TipoBloque) => {
    const b = bloques.find((x) => x.id === id);
    const nuevoTipo: TipoBloque = b && b.t === t && t !== "texto" && t !== "separador" ? "texto" : t;
    const sigue = nuevoTipo === "separador" ? bloque("texto") : null;
    setBloques((bs) =>
      bs.flatMap((x) => {
        if (x.id !== id) return [x];
        const nuevo: BloqueCuaderno = {
          ...x,
          t: nuevoTipo,
          texto: x.texto.replace(/^\/\S*$/, ""),
          ref: nuevoTipo === "versiculo" ? x.ref ?? "" : x.ref,
          hecho: nuevoTipo === "tarea" ? !!x.hecho : undefined,
          color: nuevoTipo === "aviso" ? x.color ?? "naranja" : x.color,
          nivel: CON_SANGRIA.has(nuevoTipo) ? x.nivel : undefined,
        };
        return sigue ? [nuevo, sigue] : [nuevo];
      }),
    );
    // (en el mismo renglón, el cursor se queda donde está)
    if (sigue || id !== enfocado) enfocar(sigue?.id ?? id, true);
  };
  const sangria = (d: -1 | 1) => {
    if (!enfocado) return;
    cambiarBloque(enfocado, (x) => (CON_SANGRIA.has(x.t) ? { ...x, nivel: Math.max(0, Math.min(2, (x.nivel ?? 0) + d)) || undefined } : x));
    enfocar(enfocado, true);
  };
  /** Deshace o rehace lo último, y el cursor vuelve a donde estaba (si no se está escribiendo, no se abre el teclado). */
  const volverA = (mover: "deshacer" | "rehacer") => {
    const va = pasos[mover]({ bloques, cursor: cursor() });
    if (!va) return;
    cambiar((n) => ({ ...n, bloques: va.bloques }));
    if (!enfocado || !va.cursor) return;
    const { id, en } = va.cursor;
    enfocar(id, true);
    requestAnimationFrame(() => {
      const a = areas.current.get(id);
      if (!a || enOtraCasilla(a)) return;
      a.focus();
      a.setSelectionRange(en, en);
    });
  };
  const listo = () => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    setEnfocado(null);
  };
  /** Tocar debajo del texto sigue escribiendo: en el último renglón vacío o en uno nuevo. */
  const seguir = () => {
    if (soloLeer) return;
    const ultimo = bloques[bloques.length - 1];
    if (ultimo && ultimo.t === "texto" && !ultimo.texto.trim()) enfocar(ultimo.id, true);
    else insertarDespues(ultimo ? ultimo.id : null, bloque("texto"));
  };

  /** Pone o quita una marca en lo seleccionado del renglón (**negrita**, _cursiva_, ++subrayado++, ~~tachado~~, ==resaltado==). */
  const marcar = (m: string) => {
    if (!enfocado) return;
    const a = areas.current.get(enfocado);
    if (!a) return;
    const { selectionStart: s, selectionEnd: e, value } = a;
    const yaMarcado = s >= m.length && value.slice(s - m.length, s) === m && value.slice(e, e + m.length) === m;
    let nuevo: string;
    let desde: number;
    let hasta: number;
    if (yaMarcado) {
      nuevo = value.slice(0, s - m.length) + value.slice(s, e) + value.slice(e + m.length);
      desde = s - m.length;
      hasta = e - m.length;
    } else {
      const sel = value.slice(s, e) || "texto";
      nuevo = value.slice(0, s) + m + sel + m + value.slice(e);
      desde = s + m.length;
      hasta = s + m.length + sel.length;
    }
    if (nuevo.length > LIMITES.textoBloque) return;
    cambiarBloque(enfocado, (b) => ({ ...b, texto: nuevo }));
    requestAnimationFrame(() => {
      a.focus();
      a.setSelectionRange(desde, hasta);
    });
  };

  /** Al pegar algo muy largo, el navegador corta sin decir nada lo que no cabe en el renglón: se reparte en varios. */
  const alPegar = (e: React.ClipboardEvent<HTMLTextAreaElement>, b: BloqueCuaderno) => {
    const { selectionStart: s, selectionEnd: f, value } = e.currentTarget;
    const todo = value.slice(0, s) + e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n") + value.slice(f);
    if (todo.length <= LIMITES.textoBloque) return;
    e.preventDefault();
    const [primero, ...resto] = enPedazos(todo);
    const nuevos = resto.map((x) => bloque("texto", x));
    setBloques((bs) => bs.flatMap((x) => (x.id === b.id ? [{ ...x, texto: primero }, ...nuevos] : [x])));
    enfocar(nuevos[nuevos.length - 1].id);
  };

  const alTeclear = (e: React.KeyboardEvent<HTMLTextAreaElement>, b: BloqueCuaderno) => {
    const a = e.currentTarget;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && ["z", "y"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      volverA(e.key.toLowerCase() === "y" || e.shiftKey ? "rehacer" : "deshacer");
      return;
    }
    if (mod && ["b", "i", "u"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      marcar(e.key.toLowerCase() === "b" ? "**" : e.key.toLowerCase() === "i" ? "_" : "++");
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && b.t !== "versiculo") {
      e.preventDefault();
      if (SIGUE_IGUAL.has(b.t) && !b.texto.trim()) {
        convertir(b.id, b.t);
        return;
      }
      const corte = a.selectionStart;
      const nuevo = bloque(SIGUE_IGUAL.has(b.t) ? b.t : "texto", b.texto.slice(corte), b.nivel ? { nivel: b.nivel } : {});
      setBloques((bs) => bs.flatMap((x) => (x.id === b.id ? [{ ...x, texto: x.texto.slice(0, corte) }, nuevo] : [x])));
      enfocar(nuevo.id, false);
      return;
    }
    if (e.key === "Backspace" && a.selectionStart === 0 && a.selectionEnd === 0) {
      const i = indice(b.id);
      // un renglón de lista vacío primero vuelve a ser texto; un renglón de texto vacío se quita
      if (!b.texto && b.t !== "texto" && b.t !== "separador") {
        e.preventDefault();
        convertir(b.id, "texto");
        return;
      }
      if (!b.texto && bloques.length > 1) {
        e.preventDefault();
        quitar(b.id);
        return;
      }
      const prev = bloques[i - 1];
      if (b.texto && prev && !["separador", "versiculo"].includes(prev.t)) {
        e.preventDefault();
        const largo = prev.texto.length;
        // (los dos juntos no caben en un renglón: solo se pasa al de arriba)
        if (largo + b.texto.length > LIMITES.textoBloque) return enfocar(prev.id);
        setBloques((bs) => bs.filter((x) => x.id !== b.id).map((x) => (x.id === prev.id ? { ...x, texto: x.texto + b.texto } : x)));
        setEnfocado(prev.id);
        setCursorAlFinal(true);
        requestAnimationFrame(() => areas.current.get(prev.id)?.setSelectionRange(largo, largo));
        return;
      }
      if (i === 0 && !b.texto) {
        e.preventDefault();
        titulo.current?.focus();
        return;
      }
    }
    if (e.key === "Tab" && CON_SANGRIA.has(b.t)) {
      e.preventDefault();
      cambiarBloque(b.id, (x) => ({ ...x, nivel: Math.max(0, Math.min(2, (x.nivel ?? 0) + (e.shiftKey ? -1 : 1))) || undefined }));
      return;
    }
    if (e.key === "ArrowUp" && a.selectionStart === 0) {
      const prev = bloques[indice(b.id) - 1];
      if (prev && prev.t !== "separador") {
        e.preventDefault();
        enfocar(prev.id, true);
      } else if (!prev) {
        e.preventDefault();
        titulo.current?.focus();
      }
    }
    if (e.key === "ArrowDown" && a.selectionStart === a.value.length) {
      const sig = bloques[indice(b.id) + 1];
      if (sig && sig.t !== "separador") {
        e.preventDefault();
        enfocar(sig.id, false);
      }
    }
  };

  // el número de cada renglón de lista numerada (se reinicia al cortarse la lista)
  const numeros = new Map<string, number>();
  let n = 0;
  for (const b of bloques) {
    if (b.t === "numerada") numeros.set(b.id, ++n);
    else n = 0;
  }
  const actual = enfocado ? bloques.find((b) => b.id === enfocado) : undefined;
  const vacia = bloques.every((b) => !b.texto.trim() && !b.ref);
  const primerTexto = bloques.find((b) => b.t === "texto")?.id;
  const idFormato = useId();

  return (
    <div className="cu-editor" data-testid="cuaderno-editor">
      {cabecera?.(soloLeer ? null : <Estado estado={estado} {...va} />)}
      {!soloLeer && (
        <div className="cu-barra" inert={quieta}>
          {formato && (
            <div className="cu-formato" id={idFormato} role="group" aria-label="Formato del texto" data-testid="cuaderno-panel-formato">
              {!actual && <p>Toca un renglón de la nota</p>}
              <div role="group" aria-label="Estilo del renglón">
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "titulo"} alTocar={() => actual && convertir(actual.id, "titulo")} etiqueta="Título"><b>Título</b></BotonFormato>
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "subtitulo"} alTocar={() => actual && convertir(actual.id, "subtitulo")} etiqueta="Encabezado"><b>Encab.</b></BotonFormato>
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "texto"} alTocar={() => actual && convertir(actual.id, "texto")} etiqueta="Cuerpo">Cuerpo</BotonFormato>
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "cita"} alTocar={() => actual && convertir(actual.id, "cita")} etiqueta="Cita"><TextQuote /></BotonFormato>
              </div>
              <div role="group" aria-label="Marcas del texto">
                <BotonFormato sinRenglon={!actual} alTocar={() => marcar("**")} etiqueta="Negrita"><Bold /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => marcar("_")} etiqueta="Cursiva"><Italic /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => marcar("++")} etiqueta="Subrayado"><Underline /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => marcar("~~")} etiqueta="Tachado"><Strikethrough /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => marcar("==")} etiqueta="Resaltar"><Highlighter /></BotonFormato>
              </div>
              <div role="group" aria-label="Listas">
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "lista"} alTocar={() => actual && convertir(actual.id, "lista")} etiqueta="Lista con viñetas"><List /></BotonFormato>
                <BotonFormato sinRenglon={!actual} activo={actual?.t === "numerada"} alTocar={() => actual && convertir(actual.id, "numerada")} etiqueta="Lista numerada"><ListOrdered /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => sangria(-1)} etiqueta="Menos sangría"><ListIndentDecrease /></BotonFormato>
                <BotonFormato sinRenglon={!actual} alTocar={() => sangria(1)} etiqueta="Más sangría"><ListIndentIncrease /></BotonFormato>
                <BotonFormato sinRenglon={false} alTocar={() => poner(bloque("separador"))} etiqueta="Una línea"><Minus /></BotonFormato>
              </div>
            </div>
          )}
          <div className="cu-herramientas" role="toolbar" aria-label="Herramientas de la nota">
           <div>
            <Herramienta alTocar={() => setFormato((x) => !x)} nombre="Formato" abre={idFormato} abierta={formato} testId="cuaderno-formato"><b aria-hidden>Aa</b></Herramienta>
            <Herramienta
              alTocar={() => (actual ? convertir(actual.id, "tarea") : insertarDespues(bloques.length ? bloques[bloques.length - 1].id : null, bloque("tarea")))}
              nombre="Tarea" ayuda="Lista de tareas" testId="cuaderno-tareas"
            ><ListChecks aria-hidden /></Herramienta>
            <Herramienta alTocar={() => poner(bloque("versiculo", "", { ref: "" }))} nombre="Versículo" ayuda="Un versículo" testId="cuaderno-versiculo"><BookOpen aria-hidden /></Herramienta>
            <Herramienta alTocar={() => poner(bloque("aviso", "", { color: "naranja" }))} nombre="Idea" ayuda="Una idea importante" testId="cuaderno-idea"><Lightbulb aria-hidden /></Herramienta>
            <Herramienta alTocar={() => volverA("deshacer")} nombre="Deshacer" ayuda="Deshacer (Ctrl+Z)" apagada={!pasos.puedeDeshacer} testId="cuaderno-deshacer"><Undo2 aria-hidden /></Herramienta>
            {pasos.puedeRehacer && <Herramienta alTocar={() => volverA("rehacer")} nombre="Rehacer" ayuda="Rehacer (Ctrl+Y)" testId="cuaderno-rehacer"><Redo2 aria-hidden /></Herramienta>}
           </div>
           {enfocado && <button type="button" onClick={listo} className="cu-listo" data-testid="cuaderno-listo-editar"><Check aria-hidden strokeWidth={2.75} /> <span>Listo</span></button>}
          </div>
        </div>
      )}

      <div className="cu-papel" inert={quieta}>
        {va.avisa && !soloLeer
          ? <p className="cu-fecha" data-avisa aria-hidden data-testid="cuaderno-aviso">{va.texto}</p>
          : <p className="cu-fecha" data-testid="cuaderno-fecha">{nota.id ? fechaDeNota(nota.actualizada) : "Nota nueva"}</p>}
        {/* crece con el título (cuaderno.css): el de una lección no cabe en un renglón del teléfono */}
        <div className="cu-titulo" data-texto={nota.titulo}>
          <textarea
            ref={titulo}
            rows={1}
            value={nota.titulo}
            readOnly={soloLeer}
            onChange={(e) => {
              const texto = e.target.value.replace(/\s*\n\s*/g, " ").slice(0, 160); // (un título pegado en varios renglones)
              const en = e.target.selectionStart ?? texto.length;
              enTitulo.current = { texto, desde: en, hasta: en };
              cambiar((x) => ({ ...x, titulo: texto }));
            }}
            onSelect={(e) => Object.assign(enTitulo.current, { desde: e.currentTarget.selectionStart ?? 0, hasta: e.currentTarget.selectionEnd ?? 0 })}
            onFocus={() => setEnfocado(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || (e.key === "ArrowDown" && e.currentTarget.selectionStart === e.currentTarget.value.length)) {
                e.preventDefault();
                if (bloques.length) enfocar(bloques[0].id, false);
                else seguir();
              }
            }}
            placeholder="Título"
            enterKeyHint="next"
            className="notas-campo cu-campo"
            aria-label="Título de la nota"
            data-testid="cuaderno-titulo"
          />
        </div>
        {(nota.leccionId || nota.materiaId) && !compacto && (
          // de dónde es la nota: se toca y lleva a su lección (o a su materia)
          <Link href={nota.leccionId ? `/academia/leccion/${nota.leccionId}` : `/academia/materia/${nota.materiaId}`} className="cu-de" data-testid="cuaderno-ir-leccion">
            <BookOpen aria-hidden />
            <span>{nota.leccionId ? `Lección: ${nota.leccionTitulo ?? nota.leccionId}` : nota.materiaTitulo ?? nota.materiaId}</span>
          </Link>
        )}

        <div className="mt-3" data-testid="cuaderno-bloques">
          {bloques.map((b) => (
            <BloqueEditable
              key={b.id}
              b={b}
              numero={numeros.get(b.id)}
              enfocado={enfocado === b.id}
              ayuda={b.id === primerTexto && vacia ? "Escribe o pega aquí tu nota…" : undefined}
              soloLeer={soloLeer}
              alEnfocar={() => enfocar(b.id, true)}
              alCambiar={(f, casilla) => cambiarBloque(b.id, f, casilla)}
              alTeclear={(e) => alTeclear(e, b)}
              alPegar={(e) => alPegar(e, b)}
              alElegirTipo={(t) => convertir(b.id, t)}
              registrar={(el) => {
                if (el) areas.current.set(b.id, el);
                else areas.current.delete(b.id);
              }}
              alAbrirCita={alAbrirCita}
            />
          ))}
        </div>
        {alPie}
        {/* tocar debajo del texto sigue escribiendo, como en una hoja */}
        {!soloLeer && <div className="cu-seguir" onClick={seguir} aria-hidden="true" data-testid="cuaderno-seguir" />}
      </div>
    </div>
  );
}

/** Una herramienta con su nombre debajo. No le quita el cursor al renglón: el teclado sigue abierto. */
function Herramienta({ alTocar, nombre, ayuda, abre, abierta, apagada, testId, children }: {
  alTocar: () => void; nombre: string; ayuda?: string; /** El panel que abre y si está abierto. */ abre?: string; abierta?: boolean; apagada?: boolean; testId: string; children: React.ReactNode;
}) {
  return (
    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={alTocar} disabled={apagada} aria-expanded={abre ? !!abierta : undefined} aria-controls={abre && abierta ? abre : undefined} title={ayuda ?? nombre} data-testid={testId}>
      {children}
      <span>{nombre}</span>
    </button>
  );
}

/** Un botón del panel «Aa»: aplica el estilo sin perder lo seleccionado. */
function BotonFormato({ activo, alTocar, etiqueta, children, sinRenglon }: { activo?: boolean; alTocar: () => void; etiqueta: string; children: React.ReactNode; sinRenglon: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={alTocar}
      disabled={sinRenglon}
      aria-pressed={activo}
      aria-label={etiqueta}
      title={etiqueta}
    >
      {children}
    </button>
  );
}

type PropsBloque = {
  b: BloqueCuaderno;
  numero?: number;
  enfocado: boolean;
  ayuda?: string;
  soloLeer?: boolean;
  alEnfocar: () => void;
  /** `casilla`: en cuál se está tecleando (sin ella, es un cambio aparte). */
  alCambiar: (f: (b: BloqueCuaderno) => BloqueCuaderno, casilla?: "texto" | "cita") => void;
  alTeclear: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  alPegar: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  alElegirTipo: (t: TipoBloque) => void;
  registrar: (el: HTMLTextAreaElement | null) => void;
  alAbrirCita?: AlAbrirCita;
};

/** La caja de cada estilo de renglón (cuaderno.css). */
const CAJA: Partial<Record<TipoBloque, string>> = { lista: "cu-fila", numerada: "cu-fila", tarea: "cu-fila", cita: "cu-cita", aviso: "cu-idea", resaltado: "cu-resaltado" };

function BloqueEditable({ b, numero, enfocado, ayuda, soloLeer, alEnfocar, alCambiar, alTeclear, alPegar, alElegirTipo, registrar, alAbrirCita }: PropsBloque) {
  const area = useRef<HTMLTextAreaElement | null>(null);
  const ajustar = () => {
    const a = area.current;
    if (!a) return;
    a.style.height = "auto";
    a.style.height = `${a.scrollHeight}px`;
  };
  useEffect(ajustar, [enfocado, b.texto]);
  const sangria = b.nivel ? { paddingLeft: `${b.nivel * 1.5}rem` } : undefined;
  const menuBarra = enfocado && /^\/\S*$/.test(b.texto);
  const filtro = b.texto.slice(1).toLowerCase();
  const textoAyuda = ayuda ?? tipoDe(b.t).ayuda;

  if (b.t === "separador") return <hr className="my-4 border-ac-borde" data-tipo="separador" />;

  const cajaTexto = (
    <textarea
      ref={(el) => {
        area.current = el;
        registrar(el);
      }}
      value={b.texto}
      rows={1}
      maxLength={LIMITES.textoBloque}
      onChange={(e) => alCambiar((x) => ({ ...x, texto: e.target.value }), "texto")}
      onKeyDown={alTeclear}
      onPaste={alPegar}
      onInput={ajustar}
      placeholder={textoAyuda}
      className="notas-campo cu-campo cu-cuerpo"
      data-t={b.t}
      aria-label={tipoDe(b.t).nombre}
      data-testid="cuaderno-bloque-texto"
    />
  );
  const vista = (
    <div
      role={soloLeer ? undefined : "button"}
      tabIndex={soloLeer ? undefined : 0}
      onClick={soloLeer ? undefined : alEnfocar}
      onKeyDown={(e) => {
        if (!soloLeer && e.key === "Enter") alEnfocar();
      }}
      className="cu-vista cu-cuerpo"
      data-t={b.t}
      data-no-traducir={b.texto.trim() ? "" : undefined}
    >
      {b.texto.trim() ? <TextoCuaderno texto={b.texto} alAbrirCita={alAbrirCita} /> : <span className="cu-ayuda">{textoAyuda || " "}</span>}
    </div>
  );
  const contenido = enfocado && !soloLeer ? cajaTexto : vista;

  /** Lo que va antes del texto en cada estilo. */
  const marca =
    b.t === "lista" ? <span className="cu-punto cu-cuerpo" aria-hidden="true">{b.nivel === 1 ? "◦" : b.nivel === 2 ? "▪" : "•"}</span>
    : b.t === "numerada" ? <span className="cu-numero cu-cuerpo" aria-hidden="true">{numero}.</span>
    : b.t === "aviso" ? <Lightbulb aria-hidden="true" />
    : b.t === "tarea" ? (
      // el círculo de Notas: se llena al hacerla
      <button
        type="button"
        role="checkbox"
        aria-checked={!!b.hecho}
        disabled={soloLeer}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => alCambiar((x) => ({ ...x, hecho: !x.hecho }))}
        className="cu-tarea"
        aria-label={b.hecho ? "Hecha" : "Por hacer"}
        data-testid="cuaderno-tarea-circulo"
      >
        {b.hecho && <Check aria-hidden strokeWidth={3} />}
      </button>
    ) : null;
  const cuerpo = b.t === "versiculo" ? (
    <BloqueVersiculo b={b} enfocado={enfocado} soloLeer={soloLeer} alCambiar={alCambiar} alEnfocar={alEnfocar} contenido={contenido} alAbrirCita={alAbrirCita} />
  ) : (
    // la misma caja en todos los estilos: al cambiarlo, la casilla donde se escribe es la misma, y no se pierden ni el cursor ni el teclado
    <div
      role={b.t === "cita" ? "blockquote" : undefined}
      className={CAJA[b.t]}
      style={CON_SANGRIA.has(b.t) ? sangria : undefined}
      data-color={b.t === "resaltado" ? b.color ?? "amarillo" : undefined}
    >
      {marca}
      <div key="texto" className={b.t === "tarea" && b.hecho && !enfocado ? "cu-hecha" : undefined}>{contenido}</div>
      {(b.t === "cita" || b.t === "resaltado") && b.fuente && <FuenteDe b={b} />}
    </div>
  );

  return (
    <div className="cu-renglon" data-tipo={b.t}>
      {cuerpo}
      {menuBarra && (
        <div className="cu-menu" role="listbox" aria-label="Elegir el estilo del renglón">
          {TIPOS.filter((x) => contiene(filtro, x.nombre)).map((x) => (
            <button
              key={x.t}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => alElegirTipo(x.t)}
              role="option"
              aria-selected={x.t === b.t}
            >
              {x.nombre}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FuenteDe({ b }: { b: BloqueCuaderno }) {
  if (!b.fuente) return null;
  if (b.fuente.tipo === "leccion")
    return (
      <p className="cu-fuente">
        de la lección <Link href={`/academia/leccion/${b.fuente.id}`}>{b.fuente.titulo}</Link>
      </p>
    );
  return <p className="cu-fuente">{b.fuente.ref}</p>;
}

function BloqueVersiculo({
  b, enfocado, soloLeer, alCambiar, alEnfocar, contenido, alAbrirCita,
}: { b: BloqueCuaderno; enfocado: boolean; soloLeer?: boolean; alCambiar: PropsBloque["alCambiar"]; alEnfocar: () => void; contenido: React.ReactNode; alAbrirCita?: AlAbrirCita }) {
  const cita = b.ref ? citaEscrita(b.ref) : null;
  const casilla = useRef<HTMLInputElement | null>(null);
  // (recién puesto, lo primero que se escribe es la cita)
  useEffect(() => {
    if (enfocado && !b.ref && !b.texto) casilla.current?.focus();
  }, []);
  return (
    <div className="cu-verso">
      <div className="cu-verso-cita">
        <BookOpen aria-hidden="true" />
        <input
          ref={casilla}
          value={b.ref ?? ""}
          readOnly={soloLeer}
          onChange={(e) => alCambiar((x) => ({ ...x, ref: e.target.value.slice(0, 40) }), "cita")}
          onFocus={alEnfocar}
          placeholder="Escribe la cita: Juan 3:16"
          className="notas-campo cu-campo"
          aria-label="La cita del versículo"
          data-testid="cuaderno-versiculo-ref"
        />
        {cita &&
          (alAbrirCita ? (
            <button type="button" onClick={() => alAbrirCita(cita)}>Abrir</button>
          ) : (
            <Link href={`/biblioteca?libro=${encodeURIComponent(cita.libro)}&cap=${cita.capitulo}`}>Abrir</Link>
          ))}
      </div>
      {cita ? (
        <div data-testid="cuaderno-versiculo-texto">
          <span className="sr-only">{citaVisible(cita)}</span>
          <TextoDeCita cita={cita} />
        </div>
      ) : b.ref ? (
        <p className="cu-dice">Escribe la cita así: Juan 3:16 o Romanos 5:1-5.</p>
      ) : null}
      {(enfocado || b.texto) && <div className="cu-verso-mio">{contenido}</div>}
    </div>
  );
}
