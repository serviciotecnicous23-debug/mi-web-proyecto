// El guion del programa (Cabina → Guion, pedido de Luis del 31-dic): escribirlo, pegarlo o abrirlo de un archivo; leerlo al aire sin
// perder el lugar aunque se vaya a la música o al micrófono; subrayar, notas, versículos y teleprónter. La lógica del texto está en
// shared/cabina-guion.ts y el guardado, en components/cabina/guion-guardado.ts.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AArrowUp, CalendarDays, ClipboardPaste, Copy, FilePlus2, FileText, FileUp, Highlighter, ListOrdered, Menu, Minus, PencilLine, Play, Plus, Trash2, Undo2 } from "lucide-react";
import { DEFAULT_BIBLE_VERSION, type BibleChapterPayload } from "@shared/bible";
import {
  PASO, PLANTILLAS_GUION, TINTES, citaEnLetras, citasEn, conTexto, enReloj, enTiempo, leerCitaSuelta, nombreDe, partesDe, pintar, renglonEn, renglonesDe, type CitaDelGuion, type Marca, type Parte, type Tinte,
} from "@shared/cabina-guion";
import { Cabina, Regreso, Ventana, useAviso, useRecordado } from "@/components/cabina/piezas";
import { NoSePuede, leerArchivo } from "@/components/cabina/archivos";
import { Escritura, type Campo } from "@/components/cabina/escritura";
import { Guardado, pedir, useGuardado, type GuionDeLista } from "@/components/cabina/guion-guardado";
import { Lectura, type Hoja, type Seleccion } from "@/components/cabina/lectura";
import { useEnVivo, useLoQueLlegaAlGuion, usePuente } from "@/components/cabina/puente";
import { Telepronter, type AjustesTp } from "@/components/cabina/telepronter";
import { Historia } from "@/components/cuaderno/historia";

type Ajustes = AjustesTp & { letra: number; fondo: "noche" | "papel" | "contraste"; abierto: string };
const DE_FABRICA: Ajustes = { letra: 21, fondo: "noche", abierto: "", paso: PASO.normal, letraTp: 38, parar: true, voz: true };
const NOMBRE_DE_TINTE: Record<Tinte, string> = { amarillo: "Amarillo", verde: "Verde", rosa: "Rosa" };
type Abierta = "lista" | "nuevo" | "partes" | "letra" | "versiculo" | null;

export default function CabinaGuion() {
  const [fondo, setFondo] = useState<string>();
  return <Cabina nombre="Guion del programa" fondo={fondo}>{(cuenta) => <ElGuion key={cuenta} cuenta={cuenta} alFondo={setFondo} />}</Cabina>;
}

function ElGuion({ cuenta, alFondo }: { cuenta: number; alFondo: (f: string) => void }) {
  const [guardado] = useState(() => new Guardado(cuenta));
  const { g, estado } = useGuardado(guardado);
  const [ajustes, ajustar] = useRecordado<Ajustes>(`cabina:ajustes:${cuenta}`, DE_FABRICA);
  const [modo, setModo] = useState<"leer" | "escribir">("leer");
  const [ventana, setVentana] = useState<Abierta>(null);
  const [cita, setCita] = useState<CitaDelGuion | null>(null);
  const [marcador, setMarcador] = useState<Tinte | "borrar" | null>(null);
  const [marcando, setMarcando] = useState(false);
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [tp, setTp] = useState<number | null>(null);
  const [enfocar, setEnfocar] = useState(false);
  const [aviso, avisar] = useAviso();
  const puente = usePuente("guion");
  const qc = useQueryClient();
  const hoja = useRef<Hoja>(null), campo = useRef<Campo>(null), archivo = useRef<HTMLInputElement>(null), vista = useRef(0);
  const historia = useRef(new Historia<{ texto: string; marcas: Marca[] }>());
  const [, pintarOtraVez] = useState(0);

  const lista = useQuery<GuionDeLista[]>({ queryKey: ["/api/radio/cabina/guiones"], staleTime: 0 });
  const recargarLista = useCallback(() => void qc.invalidateQueries({ queryKey: ["/api/radio/cabina/guiones"] }), [qc]);
  // los del servidor y los que solo están en este aparato (sin señal, o recién empezados)
  const guiones = useMemo(() => {
    const deAqui = guardado.enElEquipo(), vistos = new Set((lista.data ?? []).map((x) => x.clave));
    return [...deAqui.filter((x) => !vistos.has(x.clave) && (x.falta || !lista.data)), ...(lista.data ?? [])];
  }, [lista.data, guardado, estado, g?.clave]);

  useEffect(() => alFondo(ajustes.fondo), [ajustes.fondo, alFondo]);
  guardado.avisar = avisar;
  guardado.alCambiarPorFuera = (antes, despues) => {
    vista.current = conTexto({ texto: antes, marcas: [], lugar: vista.current }, despues).lugar;
    historia.current = new Historia();
  };

  const lugarVisto = (clave: string) => `cabina:vista:${cuenta}:${clave}`;
  const abrir = useCallback(async (clave: string) => {
    const guardada = Number(localStorage.getItem(lugarVisto(clave)) ?? NaN);
    vista.current = Number.isFinite(guardada) ? guardada : -1;
    historia.current = new Historia();
    setVentana(null);
    setMarcando(false);
    setMarcador(null);
    setModo("leer");
    ajustar({ abierto: clave });
    const si = await guardado.abrir(clave);
    if (!si) ajustar({ abierto: "" });
    // (en un aparato nuevo, se abre por donde iba la lectura)
    const abierto = guardado.ver().g;
    if (vista.current < 0) vista.current = 0;
    if (abierto && !Number.isFinite(guardada) && abierto.lugar > 0) requestAnimationFrame(() => hoja.current?.ir(abierto.lugar, false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardado, ajustar, cuenta]);
  useEffect(() => {
    if (ajustes.abierto) void abrir(ajustes.abierto);
    void guardado.mandarPendientes();
    const apurar = () => guardado.apurar();
    window.addEventListener("online", apurar);
    window.addEventListener("pagehide", apurar);
    document.addEventListener("visibilitychange", apurar);
    return () => {
      window.removeEventListener("online", apurar);
      window.removeEventListener("pagehide", apurar);
      document.removeEventListener("visibilitychange", apurar);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardado]);
  const volver = useCallback((primera: boolean) => {
    if (primera) return;
    void guardado.traer();
    recargarLista();
  }, [guardado, recargarLista]);
  useEnVivo({ guion: (d) => (guardado.cambioEnOtro(d.clave, d.version), recargarLista()), guiones: recargarLista }, volver);

  const texto = g?.texto ?? "", marcas = g?.marcas ?? [];
  const renglones = useMemo(() => renglonesDe({ texto, marcas }), [texto, marcas]);
  const partes = useMemo(() => partesDe(texto, renglones, ajustes.paso), [texto, renglones, ajustes.paso]);
  // los versículos que cita el guion se traen antes, para que abran al momento (y sin señal)
  const citados = useMemo(() => [...new Set(citasEn(texto).map(({ cita: c }) => `${c.libro}|${c.capitulo}`))].slice(0, 30), [texto]);
  useEffect(() => {
    const t = setTimeout(() => citados.forEach((c) => void qc.prefetchQuery({ queryKey: [rutaDe(c)], staleTime: Infinity, gcTime: Infinity })), 1500);
    return () => clearTimeout(t);
  }, [citados, qc]);

  const cambiar = useCallback((con: Parameters<Guardado["cambiar"]>[0], tecleando = false) => {
    const ahora = guardado.ver().g;
    if (ahora && (con.texto != null || con.marcas)) {
      const habia = historia.current.puedeDeshacer;
      historia.current.anotar({ texto: ahora.texto, marcas: ahora.marcas }, tecleando ? "texto" : null);
      if (!habia) pintarOtraVez((n) => n + 1);
    }
    guardado.cambiar(con);
  }, [guardado]);
  const pasar = (hacia: "deshacer" | "rehacer") => {
    const ahora = guardado.ver().g, otro = ahora && historia.current[hacia]({ texto: ahora.texto, marcas: ahora.marcas });
    if (otro) guardado.cambiar(otro);
    pintarOtraVez((n) => n + 1);
  };

  const empezar = (con: Parameters<Guardado["crear"]>[0], escribiendo: boolean) => {
    historia.current = new Historia();
    vista.current = 0;
    const clave = guardado.crear(con);
    ajustar({ abierto: clave });
    setVentana(null);
    setEnfocar(escribiendo);
    setModo(escribiendo ? "escribir" : "leer");
    return clave;
  };
  const abrirArchivo = async (f: File | undefined) => {
    if (!f) return;
    avisar("Abriendo el archivo…");
    try {
      const leido = await leerArchivo(f);
      if (modo === "escribir" && g && !g.texto.trim()) cambiar({ texto: leido.texto, marcas: leido.marcas, titulo: g.titulo || leido.titulo });
      else empezar(leido, false);
      setModo("leer");
      avisar("Listo. Quedó guardado en tus guiones.");
    } catch (err) {
      if (!(err instanceof NoSePuede)) console.error("[guion] abrir un archivo:", err);
      avisar(err instanceof NoSePuede ? err.message : "No pude abrir ese archivo. Copia el texto y pégalo.");
    }
  };
  const pegar = async () => {
    const t = await navigator.clipboard?.readText?.().catch(() => "");
    empezar({ texto: t ?? "" }, !t?.trim());
    avisar(t?.trim() ? "Listo. Quedó guardado en tus guiones." : "Mantén el dedo sobre la hoja y toca «Pegar».");
  };
  const borrar = async (clave: string, nombre: string) => {
    if (guardado.ver().g?.clave === clave) ajustar({ abierto: "" });
    guardado.olvidar(clave);
    await pedir(`/api/radio/cabina/guiones/${clave}`, "DELETE").catch(() => {});
    recargarLista();
    avisar({ texto: `Borraste «${nombre}».`, boton: "Deshacer", alTocar: () => void pedir(`/api/radio/cabina/guiones/${clave}/recuperar`, "POST").then(() => abrir(clave)).then(recargarLista).catch(() => avisar("No se pudo recuperar. Prueba otra vez.")) });
  };

  // Un mensaje de un oyente que se manda al guion: a la parte de los mensajes, o a una nueva al final
  useLoQueLlegaAlGuion((t) => {
    if (!guardado.ver().g) empezar({ titulo: "Mensajes de los oyentes", texto: "" }, false);
    const ahora = guardado.ver().g!, ps = partesDe(ahora.texto, renglonesDe(ahora));
    const suya = ps.find((p) => /mensaje|oyente|petici/i.test(p.titulo));
    const en = suya ? suya.h : ahora.texto.length, antes = ahora.texto.slice(0, en).trimEnd(), despues = ahora.texto.slice(en).trimStart();
    cambiar({ texto: `${antes}${antes ? "\n\n" : ""}${suya ? "" : "MENSAJES DE LOS OYENTES\n"}${t}${despues ? `\n\n${despues}` : ""}` });
    avisar("Un mensaje quedó en tu guion.");
  }, true);

  const aqui = g && g.lugar > 0 ? renglonEn(renglones, g.lugar) : undefined;
  const vaEn = aqui ? partes.findLastIndex((p) => p.d <= aqui.d) : -1;
  const faltan = partes.slice(Math.max(0, vaEn)).reduce((s, p) => s + p.segundos, 0);
  const deberia = vaEn > 0 ? partes.slice(0, vaEn).reduce((s, p) => s + p.segundos, 0) : 0;
  const { estado: cabina } = puente;
  const [minuto, setMinuto] = useState(Date.now);
  useEffect(() => {
    if (!cabina?.alAire) return;
    const t = setInterval(() => setMinuto(Date.now()), 10_000);
    return () => clearInterval(t);
  }, [cabina?.alAire]);
  const tarde = cabina?.alAire && cabina.desde && vaEn >= 0 && partes.some((p) => p.minutos) ? (Math.max(minuto, Date.now()) - cabina.desde) / 1000 - deberia : null;
  const conPartes = partes.filter((p) => p.titulo).length;
  const comoVa = estado === "aqui" ? "Sin señal: está guardado en este aparato" : estado === "error" ? "No se pudo guardar"
    : modo === "escribir" ? (estado === "guardando" ? "Guardando…" : "Guardado")
    : vaEn >= 0 && conPartes > 1 ? (tarde != null && Math.abs(tarde) >= 90 ? [`${enTiempo(Math.abs(tarde))} ${tarde > 0 ? "tarde" : "antes"}`, `parte ${vaEn + 1} de ${partes.length}`] : [`Parte ${vaEn + 1} de ${partes.length}`, `faltan ${enTiempo(faltan)}`]).join(" · ")
    : partes.length && texto.trim() ? `${conPartes > 1 ? `${conPartes} partes · ` : ""}${enTiempo(partes.reduce((s, p) => s + p.segundos, 0))}` : "";

  const cambiarModo = (m: "leer" | "escribir") => {
    if (m === modo) return;
    vista.current = (modo === "leer" ? hoja.current?.viendo() : campo.current?.viendo()) ?? vista.current;
    setEnfocar(false);
    setMarcando(false);
    setMarcador(null);
    setModo(m);
  };
  const alVer = useCallback((lugar: number) => {
    vista.current = lugar;
    const clave = guardado.ver().g?.clave;
    if (clave) try { localStorage.setItem(lugarVisto(clave), String(lugar)); } catch { /* sin almacenamiento */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardado, cuenta]);
  const alPintar = useCallback((d: number, h: number, c: Tinte | null) => cambiar({ marcas: pintar(guardado.ver().g?.marcas ?? [], d, h, c) }), [cambiar, guardado]);
  const irA = (p: Parte) => {
    setVentana(null);
    guardado.vaPor(Math.max(1, p.d));
    if (modo === "escribir") cambiarModo("leer");
    requestAnimationFrame(() => hoja.current?.ir(p.d));
  };
  const abrirTp = () => {
    setTp(g!.lugar > 0 ? g!.lugar : (hoja.current?.viendo() ?? 0));
    puente.mandar("pantalla", { completa: true });
  };
  const pedirVoz = useCallback((quiero: boolean) => puente.mandar("voz", { quiero }), [puente.mandar]);

  const colores = (marcando || !!seleccion) && modo === "leer";
  const pintarCon = (c: Tinte | "borrar") => {
    if (!seleccion) return setMarcador((m) => (m === c ? null : c));
    alPintar(seleccion.d, seleccion.h, c === "borrar" ? null : c);
    document.getSelection()?.removeAllRanges();
    setSeleccion(null);
  };

  return (
    <>
      <header className="cab-alto">
        <Regreso />
        <button type="button" className="cab-redondo" onClick={() => (recargarLista(), setVentana("lista"))} aria-label="Mis guiones" data-testid="guion-lista"><Menu aria-hidden="true" /></button>
        <button type="button" className="cab-titulo" onClick={() => (recargarLista(), setVentana("lista"))}>
          <b data-testid="guion-nombre">{g ? nombreDe(g) : "Tu guion"}</b>
          {g && comoVa && <small data-tono={estado === "aqui" || estado === "error" || (tarde ?? 0) >= 90 ? "ojo" : undefined} data-testid="guion-estado">{comoVa}</small>}
        </button>
        {g && (
          <div className="cab-dos" role="group" aria-label="Leer o escribir">
            <button type="button" aria-pressed={modo === "leer"} onClick={() => cambiarModo("leer")} data-testid="guion-leer">Leer</button>
            <button type="button" aria-pressed={modo === "escribir"} onClick={() => cambiarModo("escribir")} data-testid="guion-escribir">Escribir</button>
          </div>
        )}
      </header>

      {!g ? (
        <Empezar titulo="¿Qué vas a decir hoy?" alEscribir={() => empezar({}, true)} alPegar={pegar} alArchivo={() => archivo.current?.click()} alPlantilla={(p) => empezar({ titulo: p.nombre, texto: p.texto }, true)}>
          {guiones.length > 0 && (
            <>
              <p className="cab-rotulo">Tus guiones</p>
              <ul className="cab-lista">{guiones.slice(0, 4).map((x) => <li key={x.clave}><TarjetaDeGuion x={x} alAbrir={() => void abrir(x.clave)} /></li>)}</ul>
              {guiones.length > 4 && <button type="button" className="cab-enlace" onClick={() => setVentana("lista")}>Verlos todos</button>}
            </>
          )}
        </Empezar>
      ) : modo === "escribir" ? (
        <Escritura
          key={g.clave}
          ref={campo}
          g={g}
          renglones={renglones}
          desde={Math.max(0, vista.current)}
          enfocar={enfocar}
          puedeDeshacer={historia.current.puedeDeshacer}
          alCambiar={cambiar}
          alDeshacer={() => pasar("deshacer")}
          alRehacer={() => pasar("rehacer")}
          alPedirVersiculo={() => setVentana("versiculo")}
          alAbrirArchivo={() => archivo.current?.click()}
        />
      ) : !texto.trim() ? (
        <Empezar titulo="Esta hoja está en blanco" alEscribir={() => (setEnfocar(true), setModo("escribir"))} alArchivo={() => archivo.current?.click()} alPlantilla={(p) => (cambiar({ texto: p.texto, marcas: [], titulo: g.titulo || p.nombre }), setModo("escribir"))} />
      ) : (
        <>
          <div className="cab-medio">
            {conPartes > 1 && <nav className="cab-lado" aria-label="Partes del programa"><p className="cab-rotulo">Partes · {enTiempo(partes.reduce((s, p) => s + p.segundos, 0))}</p><Partes partes={partes} va={vaEn} alIr={irA} /></nav>}
            <Lectura key={g.clave} ref={hoja} texto={texto} marcas={marcas} renglones={renglones} partes={partes} lugar={g.lugar} letra={ajustes.letra} marcador={marcando ? marcador : null} vista={vista} alVer={alVer} alTocar={(l) => guardado.vaPor(l)} alPintar={alPintar} alElegir={setSeleccion} alAbrirCita={setCita} />
          </div>
          {colores ? (
            <div className="cab-abajo" role="toolbar" aria-label="Subrayar" onPointerDown={(e) => seleccion && e.preventDefault()}>
              {TINTES.map((c) => <button key={c} type="button" className="cab-color" data-c={c} aria-pressed={!seleccion && marcador === c} aria-label={NOMBRE_DE_TINTE[c]} onClick={() => pintarCon(c)} data-testid={`guion-${c}`}><i /></button>)}
              <button type="button" className="cab-accion" aria-pressed={!seleccion && marcador === "borrar"} onClick={() => pintarCon("borrar")}><Trash2 aria-hidden="true" />Borrar</button>
              <button type="button" className="cab-accion" disabled={!historia.current.puedeDeshacer} onClick={() => pasar("deshacer")}><Undo2 aria-hidden="true" />Deshacer</button>
              <button type="button" className="cab-accion" data-principal style={{ flex: 1.2 }} onClick={() => (setMarcando(false), setMarcador(null), document.getSelection()?.removeAllRanges())} data-testid="guion-listo">Listo</button>
            </div>
          ) : (
            <div className="cab-abajo" role="toolbar" aria-label="Para leer">
              <button type="button" className="cab-accion cab-solo-angosto" onClick={() => setVentana("partes")} data-testid="guion-partes"><ListOrdered aria-hidden="true" />Partes</button>
              <button type="button" className="cab-accion" onClick={() => (setMarcando(true), setMarcador("amarillo"), avisar("Toca una frase para subrayarla. Otro toque la deja como estaba."))} data-testid="guion-subrayar"><Highlighter aria-hidden="true" />Subrayar</button>
              <button type="button" className="cab-accion" onClick={() => setVentana("letra")} data-testid="guion-letra"><AArrowUp aria-hidden="true" />Letra</button>
              <button type="button" className="cab-accion" data-principal onClick={abrirTp} data-testid="guion-tp"><Play aria-hidden="true" />Teleprónter</button>
            </div>
          )}
        </>
      )}

      <input ref={archivo} type="file" hidden onChange={(e) => { void abrirArchivo(e.target.files?.[0]); e.target.value = ""; }} data-testid="guion-elegir-archivo" />

      {ventana === "lista" && (
        <Ventana titulo="Mis guiones" alCerrar={() => setVentana(null)} testId="ventana-guiones">
          <button type="button" className="cab-boton" data-principal style={{ width: "100%", marginBottom: 14 }} onClick={() => setVentana("nuevo")} data-testid="guion-nuevo"><FilePlus2 aria-hidden="true" />Nuevo guion</button>
          {guiones.length === 0 && <p className="cab-texto-suave">{lista.isLoading ? "Buscando tus guiones…" : "Todavía no tienes ninguno guardado."}</p>}
          <ul className="cab-lista">
            {guiones.map((x) => (
              <li key={x.clave} className="cab-doble">
                <TarjetaDeGuion x={x} abierto={x.clave === g?.clave} alAbrir={() => void abrir(x.clave)} />
                <button type="button" className="cab-redondo" aria-label={`Hacer una copia de ${nombreDe({ titulo: x.titulo, texto: x.empieza })}`} onClick={() => void copiaDe(x.clave)} data-testid="guion-copiar"><Copy aria-hidden="true" /></button>
                <button type="button" className="cab-redondo" aria-label={`Borrar ${nombreDe({ titulo: x.titulo, texto: x.empieza })}`} onClick={() => void borrar(x.clave, nombreDe({ titulo: x.titulo, texto: x.empieza }))} data-testid="guion-borrar"><Trash2 aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </Ventana>
      )}
      {ventana === "nuevo" && (
        <Ventana titulo="Nuevo guion" alCerrar={() => setVentana(null)} testId="ventana-nuevo">
          <Opciones alEscribir={() => empezar({}, true)} alPegar={pegar} alArchivo={() => archivo.current?.click()} alPlantilla={(p) => empezar({ titulo: p.nombre, texto: p.texto }, true)} />
        </Ventana>
      )}
      {ventana === "partes" && (
        <Ventana titulo="Partes del programa" alCerrar={() => setVentana(null)} testId="ventana-partes">
          {conPartes ? <Partes partes={partes} va={vaEn} alIr={irA} desde={cabina?.alAire ? cabina.desde : null} /> : <p className="cab-texto-suave">Este guion no tiene partes. Al escribir, pon un título EN MAYÚSCULAS o toca «Título».</p>}
          {!!g?.lugar && <button type="button" className="cab-enlace" onClick={() => (guardado.vaPor(0), setVentana(null), hoja.current?.ir(0))}>Empezar otra vez desde arriba</button>}
        </Ventana>
      )}
      {ventana === "letra" && (
        <Ventana titulo="Letra y fondo" alCerrar={() => setVentana(null)} testId="ventana-letra">
          <p className="cab-rotulo">Tamaño de la letra</p>
          <div className="cab-mas">
            <button type="button" className="cab-redondo" onClick={() => ajustar({ letra: Math.max(16, ajustes.letra - 2) })} aria-label="Más chica"><Minus aria-hidden="true" /></button>
            <output style={{ fontSize: ajustes.letra }}>Así se lee</output>
            <button type="button" className="cab-redondo" onClick={() => ajustar({ letra: Math.min(52, ajustes.letra + 2) })} aria-label="Más grande" data-testid="letra-mas"><Plus aria-hidden="true" /></button>
          </div>
          <p className="cab-rotulo">Fondo</p>
          <div className="cab-opciones">
            {([["noche", "Noche"], ["papel", "Papel"], ["contraste", "Negro"]] as const).map(([f, n]) => <button key={f} type="button" className="cab-opcion" data-f={f} aria-pressed={ajustes.fondo === f} onClick={() => ajustar({ fondo: f })}>{n}</button>)}
          </div>
        </Ventana>
      )}
      {(ventana === "versiculo" || cita) && (
        <Ventana key={cita ? citaEnLetras(cita) : "buscar"} titulo={cita ? citaEnLetras(cita) : "Poner un versículo"} alCerrar={() => (setCita(null), setVentana(null))} testId="ventana-versiculo">
          <Versiculo
            cita={cita}
            alPoner={(t) => {
              if (modo === "escribir") campo.current?.insertar(t);
              else if (g && cita) {
                // debajo del renglón donde está la cita
                const donde = citasEn(g.texto).find((x) => citaEnLetras(x.cita) === citaEnLetras(cita)), r = donde && renglonEn(renglones, donde.d);
                const en = r ? r.h : g.texto.length;
                cambiar({ texto: `${g.texto.slice(0, en)}\n${t.slice(t.indexOf("\n") + 1)}${g.texto.slice(en)}` });
                avisar("El versículo quedó en tu guion.");
              }
              setCita(null);
              setVentana(null);
            }}
          />
        </Ventana>
      )}
      {tp !== null && g && (
        <Telepronter
          texto={texto}
          marcas={marcas}
          renglones={renglones}
          desde={tp}
          ajustes={ajustes}
          alAjustar={ajustar}
          cabina={{ estado: cabina, conectada: puente.conectada, hablando: puente.hablando, pedirVoz }}
          alVaPor={(l) => guardado.vaPor(l)}
          alSalir={(l) => {
            setTp(null);
            guardado.vaPor(l);
            puente.mandar("pantalla", { completa: false });
            requestAnimationFrame(() => hoja.current?.ir(l, false));
          }}
        />
      )}
      {aviso}
    </>
  );

  async function copiaDe(clave: string) {
    const r = await pedir(`/api/radio/cabina/guiones/${clave}`).catch(() => null);
    if (r?.estado !== 200) return avisar("No se pudo copiar. Prueba otra vez.");
    empezar({ titulo: `${nombreDe(r.datos)} (copia)`.slice(0, 120), texto: r.datos.texto, marcas: r.datos.marcas }, true);
    avisar("Hiciste una copia. Cámbiale lo que quieras.");
  }
}

// ---------------------------------------------------------------- las piezas de la página

const DIA = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });
function cuando({ fecha, actualizado }: Pick<GuionDeLista, "fecha" | "actualizado">): string {
  if (fecha) {
    const d = new Date(`${fecha}T12:00:00`), hoy = new Date().setHours(12, 0, 0, 0), dias = Math.round((d.getTime() - hoy) / 86_400_000);
    return dias === 0 ? "Para hoy" : dias === 1 ? "Para mañana" : dias === -1 ? "De ayer" : `${dias > 0 ? "Para el" : "Del"} ${DIA.format(d)}`;
  }
  return actualizado ? `Cambiado el ${DIA.format(new Date(actualizado))}` : "Guardado en este aparato";
}
function TarjetaDeGuion({ x, abierto, alAbrir }: { x: GuionDeLista; abierto?: boolean; alAbrir: () => void }) {
  return (
    <button type="button" className="cab-tarjeta" aria-current={abierto} onClick={alAbrir} data-testid="guion-de-lista">
      {x.fecha ? <CalendarDays aria-hidden="true" /> : <FileText aria-hidden="true" />}
      <span>
        <b>{nombreDe({ titulo: x.titulo, texto: x.empieza })}</b>
        <small>{cuando(x)}</small>
      </span>
    </button>
  );
}

type DeEmpezar = { alEscribir: () => void; alPegar?: () => void; alArchivo: () => void; alPlantilla: (p: (typeof PLANTILLAS_GUION)[number]) => void };
function Opciones({ alEscribir, alPegar, alArchivo, alPlantilla }: DeEmpezar) {
  return (
    <>
      <ul className="cab-lista">
        {alPegar && <li><button type="button" className="cab-tarjeta" onClick={alPegar} data-testid="empezar-pegar"><ClipboardPaste aria-hidden="true" /><span><b>Pegar el texto</b><small>Si ya lo copiaste de otra parte</small></span></button></li>}
        <li><button type="button" className="cab-tarjeta" onClick={alArchivo} data-testid="empezar-archivo"><FileUp aria-hidden="true" /><span><b>Abrir un archivo</b><small>Word, PDF o texto</small></span></button></li>
        <li><button type="button" className="cab-tarjeta" onClick={alEscribir} data-testid="empezar-escribir"><PencilLine aria-hidden="true" /><span><b>Escribirlo aquí</b><small>También puedes dictarlo con el teclado</small></span></button></li>
      </ul>
      <p className="cab-rotulo">O empieza con uno armado</p>
      <ul className="cab-lista">
        {PLANTILLAS_GUION.map((p) => <li key={p.id}><button type="button" className="cab-tarjeta" onClick={() => alPlantilla(p)} data-testid={`plantilla-${p.id}`}><span><b>{p.nombre}</b><small>{p.ayuda}</small></span></button></li>)}
      </ul>
    </>
  );
}
function Empezar({ titulo, children, ...opciones }: DeEmpezar & { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="cab-vacio">
      <h2>{titulo}</h2>
      <p>Pon aquí tu guion, tus versículos y tus apuntes. Se guardan solos y se abren por donde ibas.</p>
      {children}
      {children && <p className="cab-rotulo">Empezar otro</p>}
      <Opciones {...opciones} />
    </div>
  );
}

function Partes({ partes, va, alIr, desde }: { partes: Parte[]; va: number; alIr: (p: Parte) => void; desde?: number | null }) {
  let suma = 0;
  return (
    <>
      {desde && <p className="cab-texto-suave" style={{ marginBottom: 8 }}>Llevas {enReloj((Date.now() - desde) / 1000)} al aire. A la derecha, el minuto en que empieza cada parte.</p>}
      <ol>
        {partes.map((p, i) => {
          const empieza = suma;
          suma += p.segundos;
          return (
            <li key={p.d}>
              <button type="button" className="cab-parte" data-paso={i < va ? "antes" : i === va ? "aqui" : undefined} aria-current={i === va || undefined} onClick={() => alIr(p)} data-testid="guion-una-parte">
                <span>{p.titulo || "Al empezar"}</span>
                <small>{desde ? enReloj(empieza) : enTiempo(p.segundos)}</small>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

const rutaDe = (libroYCapitulo: string) => `/api/bible/chapter/${DEFAULT_BIBLE_VERSION}/${libroYCapitulo.split("|").map(encodeURIComponent).join("/")}`;
function Versiculo({ cita: fija, alPoner }: { cita: CitaDelGuion | null; alPoner: (texto: string) => void }) {
  const [escrito, setEscrito] = useState("");
  const cita = fija ?? leerCitaSuelta(escrito);
  const q = useQuery<BibleChapterPayload>({ queryKey: [cita ? rutaDe(`${cita.libro}|${cita.capitulo}`) : ""], enabled: !!cita, staleTime: Infinity });
  const versos = (q.data?.verses ?? []).filter((v) => !cita?.desde || (v.verse >= cita.desde && v.verse <= (cita.hasta ?? cita.desde)));
  const capitulo = !cita?.desde;
  return (
    <>
      {!fija && <input className="cab-campo" autoFocus value={escrito} onChange={(e) => setEscrito(e.target.value)} placeholder="Juan 3:16" aria-label="Qué versículo" autoComplete="off" style={{ marginBottom: 14 }} data-testid="versiculo-cita" />}
      {cita && q.isLoading && <p className="cab-texto-suave">Buscándolo…</p>}
      {cita && (q.isError || (q.data && !versos.length)) && <p className="cab-texto-suave">{q.isError ? "No hay señal para traerlo. Prueba otra vez." : "Ese versículo no existe. Revisa el número."}</p>}
      {!fija && !cita && escrito.trim().length > 4 && <p className="cab-texto-suave">Escríbelo así: Juan 3:16, Salmo 23 o 1 Corintios 13:4-7.</p>}
      {cita && versos.length > 0 && (
        <>
          <p className="cab-pasaje" data-testid="versiculo-texto">{versos.map((v) => <span key={v.verse}>{versos.length > 1 && <sup>{v.verse}</sup>}{v.text} </span>)}</p>
          <p className="cab-texto-suave" style={{ marginTop: 8 }}>{citaEnLetras(cita)} · {q.data!.version === "rv1909" ? "Reina-Valera 1909" : "Reina-Valera 1960"}</p>
          <div className="cab-botones">
            <button type="button" className="cab-boton" data-principal onClick={() => alPoner(`${citaEnLetras(cita)}\n${versos.map((v) => (capitulo ? `${v.verse}. ${v.text}` : v.text)).join(capitulo ? "\n" : " ")}`)} data-testid="versiculo-poner">Ponerlo en el guion</button>
          </div>
        </>
      )}
    </>
  );
}
