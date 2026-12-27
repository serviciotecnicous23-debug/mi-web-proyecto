/**
 * La casa de la sabiduría: las siete columnas en 3D (casa3d.ts), la tarjeta de la columna de enfrente con sus tres lámparas y la
 * hoja de cada lámpara, donde el sabio cuenta su historia y se eligen los implementos. Sin 3D, se ve la pintura de cada sabio.
 */
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as Ventana from "@radix-ui/react-dialog";
import { Check, ChevronLeft, ChevronRight, Lock, Star, X } from "lucide-react";
import { abierto } from "@shared/mesa/avance";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { CAMINO_SABIO, CASA, COLUMNAS, FINAL, IMPLEMENTOS, LLEVAR, REINA, capituloDe, deCapitulo, implementosDe, reglasDe, sigueEn, type Implemento } from "@shared/sabio-columnas";
import { t, tf } from "@/idioma/contexto";
import { useAvance } from "@/games/camino/avance-red";
import { Estrellas } from "@/games/camino/camino";
import { hay3D } from "@/games/mesa3d/escena";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { sonido } from "@/games/templo/sabio-sonido";
import { AIRE_CASA, Casa3D, PARADAS } from "./casa3d";
import { ARTE_SABIO, Candil, Sabio, capitulo, deQuien, estrellasDeLampara } from "./piezas";

/** En qué parada está una lámpara: su columna, o el centro. */
export const paradaDe = (k: number) => (k < 0 ? 0 : (deCapitulo(k)?.columna ?? COLUMNAS.length));

class SiFalla extends Component<{ si: ReactNode; children: ReactNode }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError = () => ({ mal: true });
  render = () => (this.state.mal ? this.props.si : this.props.children);
}

export function Casa({ en, ponEn, recien, abrir }: { en: number; ponEn: (i: number) => void; /** La lámpara que se acaba de encender: se prende a la vista. */ recien: number | null; abrir: (k: number) => void }) {
  const h = useAvance("sabio").historia, clave = h.join();
  const abiertas = useMemo(() => Array.from({ length: FINAL + 1 }, (_, k) => abierto({ historia: h }, k, CAMINO_SABIO)), [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  const sigue = sigueEn(h), cuantas = h.filter((x) => x & 1).length;
  const [casa, setCasa] = useState<Casa3D | null>(null);
  const [lista, setLista] = useState(false);
  // una lámpara cerrada dice con cuál se abre y lleva a la que sigue
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(""), 4500);
    return () => clearTimeout(id);
  }, [aviso]);
  const tocar = (k: number) => {
    if (abiertas[k]) return abrir(k);
    const faltan = (capitulo(k).pide ?? []).filter((x) => !((h[x] ?? 0) & 1));
    setAviso(faltan.length === 1 ? tf("Se abre al encender «{0}»", t(deQuien(faltan[0]).lampara.titulo)) : tf("Se abre al encender {0} lámparas más", faltan.length));
    if (sigue >= 0) ponEn(paradaDe(sigue));
  };
  const mando = useRef({ ponEn, tocar });
  mando.current = { ponEn, tocar };
  const nueva = useRef(recien);
  useEffect(() => {
    if (!casa) return;
    let viva = true;
    casa.muestra({ historia: h.map((x, k) => (k === nueva.current ? 0 : x)), abiertas, sigue: nueva.current === null ? sigue : -1 });
    casa.ir(en, 0);
    void casa.listas().then(() => viva && setLista(true));
    return () => {
      viva = false;
    };
  }, [casa]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!casa || !lista) return;
    const una = nueva.current;
    nueva.current = null;
    const tiempo = setTimeout(() => {
      casa.muestra({ historia: h, abiertas, sigue });
      if (una !== null) sonido.segura();
    }, una === null ? 0 : 500);
    return () => clearTimeout(tiempo);
  }, [casa, lista, clave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (casa && casa.donde !== en) casa.ir(en);
  }, [casa, en]);

  const col = COLUMNAS[en], x = col ?? REINA;
  const lamparas = col ? col.lamparas.map((l, i) => ({ ...l, k: capituloDe(en, i) })) : [{ ...REINA.lampara, k: FINAL }];
  const arriba = (
    <div className="sj-titulo" data-orilla="arriba">
      <h2 className="font-serif">{CASA.titulo}</h2>
      <p>{tf("{0} de {1} lámparas encendidas", cuantas, FINAL + 1)}</p>
    </div>
  );
  const abajo = (
    <section className="sj-columna" data-orilla="abajo" aria-label={t(x.nombre)}>
      <div className="sj-quien">
        <button type="button" onClick={() => ponEn(en - 1)} disabled={en === 0} aria-label="Columna anterior"><ChevronLeft aria-hidden="true" /></button>
        <p aria-live="polite"><small>{col ? tf("Columna {0} de {1}", en + 1, COLUMNAS.length) : "La última noche"}</small><b className="font-serif">{x.nombre}</b><i>{x.libros}</i></p>
        <button type="button" onClick={() => ponEn(en + 1)} disabled={en === PARADAS - 1} aria-label="Columna siguiente"><ChevronRight aria-hidden="true" /></button>
      </div>
      <ol data-una={!col || undefined}>
        {lamparas.map(({ k, titulo }) => (
          <li key={k}>
            <button type="button" data-cerrada={!abiertas[k] || undefined} data-luz={!!((h[k] ?? 0) & 1) || undefined} data-sigue={k === sigue || undefined} onClick={() => tocar(k)} data-testid={`sabio-lampara-${k}`}>
              <Candil luz={!!((h[k] ?? 0) & 1)} />
              <b>{titulo}</b>
              {abiertas[k] ? <Estrellas bits={h[k] ?? 0} /> : <Lock aria-label="Todavía no se abre" />}
            </button>
          </li>
        ))}
      </ol>
      {aviso && <p className="sj-aviso" role="status">{aviso}</p>}
      {sigue >= 0 && (
        <button type="button" className="sb-boton" onClick={() => (paradaDe(sigue) === en ? abrir(sigue) : ponEn(paradaDe(sigue)))} data-testid="sabio-lampara-sigue">
          {paradaDe(sigue) === en ? (cuantas ? "Encender la que sigue" : "Encender la primera lámpara") : "Ir a la lámpara que sigue"}
        </button>
      )}
    </section>
  );
  const sin3D = (
    <div className="sj-sin3d">
      <Sabio quien={x.quien} />
      {arriba}
      {abajo}
    </div>
  );
  if (!hay3D()) return sin3D;
  return (
    <SiFalla si={sin3D}>
      <Lienzo<Casa3D>
        juego="casa"
        aire={AIRE_CASA}
        crea={(e) => new Casa3D(e, (i) => mando.current.ponEn(i), (k) => mando.current.tocar(k))}
        alCrear={setCasa}
        lista={lista}
        espera="Abriendo la casa de la sabiduría…"
        arriba={arriba}
        abajo={abajo}
      />
    </SiFalla>
  );
}

/** Una hoja que sube desde abajo, colgada de la pantalla del juego. */
export function Hoja({ quien, sobre, titulo, cerrar, testid, pie, children }: { quien: string; sobre: string; titulo: string; cerrar: () => void; testid: string; pie: ReactNode; children: ReactNode }) {
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal container={document.querySelector<HTMLElement>(".sj")}>
        <Ventana.Overlay className="sj-fondo" />
        <Ventana.Content className="sj-hoja" aria-describedby={undefined} data-testid={testid}>
          <div className="sj-desliza">
            <div className="sj-pinta">
              <Sabio quien={quien} />
              <div><small>{sobre}</small><Ventana.Title className="font-serif italic">{titulo}</Ventana.Title></div>
            </div>
            <div className="sj-cuerpo">{children}</div>
          </div>
          <div className="sj-pega">{pie}</div>
          <Ventana.Close className="sb-ico sj-cierra" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}

const LLEVABA = "sabio-llevo-v1";
/** La lámpara abierta: lo que cuenta el sabio, sus tres estrellas y los implementos que se llevan. */
export function HojaDeLampara({ k, cerrar, jugar }: { k: number; cerrar: () => void; jugar: (llevo: Implemento[]) => void }) {
  const h = useAvance("sabio").historia, mios = implementosDe(h), x = deQuien(k), r = reglasDe(k), bits = h[k] ?? 0;
  const [llevo, setLlevo] = useState<Implemento[]>(() => {
    try {
      return (JSON.parse(localStorage.getItem(LLEVABA) || "[]") as Implemento[]).filter((i) => mios.includes(i)).slice(0, LLEVAR);
    } catch {
      return [];
    }
  });
  const pon = (i: Implemento) => {
    const l = llevo.includes(i) ? llevo.filter((y) => y !== i) : [...llevo, i].slice(-LLEVAR);
    setLlevo(l);
    try {
      localStorage.setItem(LLEVABA, JSON.stringify(l));
    } catch {
      /* sin espacio: se eligen otra vez */
    }
  };
  return (
    <Hoja quien={x.quien} sobre={`${t(x.nombre)} · ${t(x.libros)}`} titulo={x.lampara.titulo} cerrar={cerrar} testid="sabio-hoja" pie={<button type="button" className="sb-boton grande" onClick={() => jugar(llevo)} data-testid="sabio-encender">{bits & 1 ? "Jugar otra vez" : "Encender la lámpara"}</button>}>
      <p className="sj-cuenta">{x.lampara.texto}</p>
      <blockquote className="sb-verso font-serif" data-no-traducir>«{t(VERSOS_CAMINO[x.lampara.ref])}» <span>{t(x.lampara.ref)}</span></blockquote>
      <h3 className="sb-rotulo">Tus tres estrellas</h3>
      <ul className="sj-metas">{estrellasDeLampara(k).map((m, i) => <li key={i} data-si={!!(bits & (1 << i)) || undefined}><Star aria-hidden="true" />{m}</li>)}</ul>
      <p className="sj-reglas">{tf("{0} preguntas, {1} segundos para cada una. El aceite aguanta {2} faltas.", r.preguntas, r.segundos, r.faltas)}</p>
      <h3 className="sb-rotulo">Implementos</h3>
      <p className="sj-reglas">{mios.length > 1 ? tf("Lleva hasta {0}. Cada sabio te presta el suyo al encender su primera lámpara.", LLEVAR) : "Puedes llevar el rollo. Cada sabio te presta su implemento al encender su primera lámpara."}</p>
      <ul className="sj-llevar">
        {mios.map((i) => (
          <li key={i}>
            <button type="button" aria-pressed={llevo.includes(i)} onClick={() => pon(i)} data-testid={`sabio-llevar-${i}`}>
              <img src={`${ARTE_SABIO}im-${i}.webp`} alt="" width={72} height={72} />
              <span><b>{IMPLEMENTOS[i].nombre}</b><small>{IMPLEMENTOS[i].texto}</small></span>
              <i aria-hidden="true">{llevo.includes(i) && <Check />}</i>
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
/** La primera vez: Etán cuenta qué pasa en la casa. */
export function HojaDeEntrada({ cerrar, empezar }: { cerrar: () => void; empezar: () => void }) {
  return (
    <Hoja quien="etan" sobre="Etán, el ezraíta" titulo={CASA.titulo} cerrar={cerrar} testid="sabio-entrada" pie={<button type="button" className="sb-boton grande" onClick={empezar} data-testid="sabio-entrada-sigue">Conocer a los sabios</button>}>
      <p className="sj-cuenta">{CASA.texto}</p>
      <blockquote className="sb-verso font-serif" data-no-traducir>«{t("La sabiduría edificó su casa, Labró sus siete columnas.")}» <span>{t("Proverbios 9:1")}</span></blockquote>
    </Hoja>
  );
}
