// Volver atrás sin perder el lugar, en toda la web (9-dic-2026). Luis: «Cuando vuelves atrás no precisamente retomas
// donde estabas, sino que a veces te manda al inicio». Antes cada cambio de página subía al principio, también al volver.
//
// - Cada entrada del historial lleva una clave (`__k` en `history.state`) y la altura a la que se dejó su página.
// - Volver (el botón del teléfono, el del navegador o el botón «Volver») deja la página donde estaba; una página nueva
//   abre arriba; al recargar, la página vuelve a donde estaba.
// - La pila de esta pestaña sabe cuál es la página anterior de verdad: el botón «Volver» la nombra y vuelve a ella.
// - Lo que tapa la página entera (la práctica) se cierra con el botón atrás del teléfono, sin salir de la página.
// Como el enrutador (wouter), solo cuenta como página nueva el cambio de ruta: cambiar solo la búsqueda (?tab=…) no la
// mueve. Se importa en main.tsx antes que nada: envuelve `history` antes de la primera navegación.
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "wouter";
import { MARCA, TITULO_GENERAL } from "@shared/titulos";

type Modo = "push" | "pop" | "volver";
export type EntradaHistorial = { k: string; url: string; titulo: string };

const CLAVE = "aaf-navegacion";
/** Cuánto espera a que la página tenga su contenido para dejarla a la altura de antes. */
const ESPERA_MS = 4000;
/** Menos que las 50 entradas que guardan los navegadores: la pila nunca cree que hay más atrás de lo que hay. */
const MAX_ENTRADAS = 40;
const MAX_DIRECCIONES = 60;

let pila: EntradaHistorial[] = [];
let idx = 0;
/** La altura de cada entrada (por su clave) y la última de cada dirección (para «Volver» sin historial). */
let pos: Record<string, number> = {};
let posDir: Record<string, number> = {};
/** Lo que tiene que hacer la página que llega (la toma `useMemoriaDeScroll`); `otra`: la entrada por la que se pasa. */
let pendiente: { modo: Modo; k: string; otra?: string; y: number } | null = null;
/** Mientras se deja una página a su altura, el desplazamiento no se guarda (son alturas de paso). */
let restaurando = false;
let soltar: number | undefined;
/** Cómo se llegó a la página de ahora: nueva, o volviendo a ella (con atrás o adelante, con «Volver» o al recargar). */
let ultimo: Modo | null = null;
/** ¿La página a la que se volvió ya quedó donde estaba? No, si tardó tanto en cargar que ninguna la dejó a su altura. */
let enSuLugar = false;
/**
 * ¿El último cambio de dirección fue con el botón atrás o adelante, también dentro de una misma ruta? Lo pone el aviso de
 * `popstate` de aquí, que corre antes que los del enrutador (y antes del redibujo que ellos provocan); lo quitan pushState
 * y replaceState. Lo leen las páginas que recuerdan su propia altura por vista dentro de una misma ruta, donde
 * `useMemoriaDeScroll` no hace nada (la Biblioteca: del club al lector y de vuelta).
 */
let porHistorial = false;
/** Las capas abiertas ahora (por la clave de su entrada). A la entrada de una capa que ya se cerró no se vuelve. */
const capasVivas = new Set<string>();
/** Solo `useCerrarConAtras` marca una entrada como capa (quien copie `history.state` no se lleva la marca). */
let marcandoCapa = false;
/** Mientras una capa quita su entrada (se cerró con su botón), la siguiente que se abra espera. */
let quitando: Promise<void> | null = null;

const dir = () => location.pathname + location.search;
const rutaDe = (u: string) => u.split("?")[0];
const nuevaClave = () => Math.random().toString(36).slice(2, 10);
const objeto = (s: unknown): Record<string, unknown> => (s && typeof s === "object" ? (s as Record<string, unknown>) : {});
const claveDe = (s: unknown): string | null => {
  const k = objeto(s).__k;
  return typeof k === "string" ? k : null;
};
const esCapa = (s: unknown) => objeto(s).capa === true;
const sinCapa = (s: unknown): Record<string, unknown> => {
  const o = { ...objeto(s) };
  if (!marcandoCapa) delete o.capa;
  return o;
};
const urlDe = (url: string | URL | null | undefined): URL | null => {
  try {
    return new URL(url != null ? String(url) : location.href, location.href);
  } catch {
    return null;
  }
};

/** «La salvación · Academia Avivando el Fuego» → «La salvación» (para nombrar adónde lleva «Volver»). */
export function tituloCorto(t: string): string {
  const s = (t || "").trim();
  if (!s) return "";
  if (s === TITULO_GENERAL) return "Inicio";
  if (s === `Academia ${MARCA}`) return "Academia";
  for (const sep of [" · ", " — ", " | "]) {
    const i = s.indexOf(sep);
    if (i > 0 && s.slice(i).includes(MARCA)) return s.slice(0, i).trim();
  }
  return s;
}

function leer(): void {
  try {
    const g = JSON.parse(sessionStorage.getItem(CLAVE) || "null");
    if (!g || !Array.isArray(g.pila)) return;
    pila = g.pila.filter((e: any) => e && typeof e.k === "string" && typeof e.url === "string").slice(-MAX_ENTRADAS);
    idx = Math.min(Math.max(0, Number(g.idx) || 0), Math.max(0, pila.length - 1));
    pos = objeto(g.pos) as Record<string, number>;
    posDir = objeto(g.posDir) as Record<string, number>;
  } catch {
    // sin almacenamiento de la pestaña: queda solo en la memoria
  }
}

function escribir(): void {
  try {
    const vivas = new Set(pila.map((e) => e.k));
    for (const k of Object.keys(pos)) if (!vivas.has(k)) delete pos[k];
    const dirs = Object.keys(posDir);
    for (const d of dirs.slice(0, Math.max(0, dirs.length - MAX_DIRECCIONES))) delete posDir[d];
    sessionStorage.setItem(CLAVE, JSON.stringify({ pila, idx, pos, posDir }));
  } catch {
    // lleno o bloqueado: no pasa nada, sigue en la memoria
  }
}

function guardarAltura(): void {
  const e = pila[idx];
  if (!e) return;
  const y = Math.max(0, Math.round(window.scrollY));
  pos[e.k] = y;
  delete posDir[e.url];
  posDir[e.url] = y; // al final: las direcciones más recientes son las que quedan
}

function programar(modo: Modo, k: string, y: number, otra?: string): void {
  pendiente = { modo, k, otra, y: Math.max(0, Math.round(y || 0)) };
  restaurando = modo !== "push";
  window.clearTimeout(soltar);
  // si ninguna página la toma (una página sin Layout, o una que tardó mucho en cargar), se suelta sola. Igual queda dicho
  // cómo se llegó (`llegoVolviendo`: la página no cree que se llegó como a la anterior, y la práctica final no se abre sola
  // al volver a ella); pero nadie la dejó a su altura (`volvioASuLugar`: la lección recargada despacio sigue ofreciendo
  // «Seguir donde ibas», y el ancla baja)
  soltar = window.setTimeout(() => {
    if (pendiente) {
      ultimo = pendiente.modo;
      enSuLugar = false;
    }
    restaurando = false;
    pendiente = null;
  }, ESPERA_MS + 1500);
}

function iniciar(): void {
  if (typeof window === "undefined" || typeof history === "undefined") return;
  const w = window as unknown as { __aafNavegacion?: boolean };
  if (w.__aafNavegacion) return;
  w.__aafNavegacion = true;
  try {
    history.scrollRestoration = "manual";
  } catch {
    // navegador viejo: sigue con el suyo
  }
  leer();
  // (wouter ya envolvió estos dos para enterarse de cada cambio: se llama a los suyos)
  const push0 = history.pushState;
  const replace0 = history.replaceState;

  let k = claveDe(history.state);
  if (!k) {
    k = nuevaClave();
    replace0.call(history, { ...objeto(history.state), __k: k }, "", location.href);
  }
  const i = pila.findIndex((e) => e.k === k);
  if (i >= 0) {
    idx = i;
    pila[i].url = dir();
  } else {
    pila = [{ k, url: dir(), titulo: "" }];
    idx = 0;
  }
  if (esCapa(history.state) && idx > 0 && pila[idx - 1].url === pila[idx].url) {
    // se recargó con la práctica abierta: ya no está abierta, así que se quita su entrada (queda la página, donde estaba)
    const base = pila[idx - 1];
    programar("pop", base.k, pos[k] ?? pos[base.k] ?? 0, k);
    history.back();
  } else if ((pos[k] ?? 0) > 0) {
    programar("pop", k, pos[k]); // al recargar, a donde estaba
  }
  escribir();

  history.pushState = function (this: History, state: any, unused: string, url?: string | URL | null) {
    porHistorial = false;
    const destino = urlDe(url);
    if ((state != null && typeof state !== "object") || !destino) return push0.call(this, state, unused, url);
    const nueva = destino.pathname + destino.search;
    guardarAltura();
    if (pila[idx]) pila[idx].titulo = tituloCorto(document.title);
    const nk = nuevaClave();
    const volver = !!(state && state.volver);
    const antes = { pila, idx };
    // la pila y lo que hará la página nueva quedan listos antes: el enrutador puede dibujarla apenas cambie la dirección
    pila = pila.slice(0, idx + 1).concat({ k: nk, url: nueva, titulo: "" });
    if (pila.length > MAX_ENTRADAS) pila = pila.slice(-MAX_ENTRADAS);
    idx = pila.length - 1;
    if (destino.pathname !== location.pathname) programar(volver ? "volver" : "push", nk, volver ? posDir[nueva] ?? 0 : 0);
    try {
      push0.call(this, { ...sinCapa(state), __k: nk }, unused, url);
    } catch (e) {
      pila = antes.pila;
      idx = antes.idx;
      throw e;
    }
    escribir();
  } as History["pushState"];

  history.replaceState = function (this: History, state: any, unused: string, url?: string | URL | null) {
    porHistorial = false;
    const destino = urlDe(url);
    if ((state != null && typeof state !== "object") || !destino) return replace0.call(this, state, unused, url);
    if (destino.pathname !== location.pathname) {
      // otra página en el lugar de esta (una redirección): abre arriba y es otra entrada para la pila
      guardarAltura();
      const nk = nuevaClave();
      const e = { k: nk, url: destino.pathname + destino.search, titulo: "" };
      if (pila[idx]) pila[idx] = e;
      else {
        pila = [e];
        idx = 0;
      }
      programar("push", nk, 0);
      replace0.call(this, { ...sinCapa(state), __k: nk }, unused, url);
    } else {
      const k0 = claveDe(state) ?? claveDe(history.state) ?? pila[idx]?.k ?? nuevaClave();
      const capa = esCapa(history.state);
      replace0.call(this, { ...sinCapa(state), ...(capa ? { capa: true } : {}), __k: k0 }, unused, url);
      if (pila[idx]) pila[idx].url = dir();
    }
    escribir();
  } as History["replaceState"];

  // en captura: antes de que el enrutador dibuje la página a la que se vuelve
  window.addEventListener(
    "popstate",
    (e) => {
      const k0 = claveDe(e.state) ?? claveDe(history.state);
      // aviso hecho a mano para el enrutador justo después de pushState (main.tsx, al tocar un aviso): ya está en su entrada
      if (k0 && pila[idx]?.k === k0) return;
      porHistorial = true;
      const antes = pila[idx];
      if (antes) {
        antes.titulo = tituloCorto(document.title) || antes.titulo;
        if (!restaurando) guardarAltura(); // la página que se deja todavía no se movió
      }
      let nk = k0;
      if (!nk) {
        nk = nuevaClave();
        replace0.call(history, { ...objeto(history.state), __k: nk }, "", location.href);
      }
      const previo = idx;
      const j = pila.findIndex((x) => x.k === nk);
      if (j >= 0) {
        idx = j;
        pila[j].url = dir();
      } else {
        pila = pila.slice(0, idx + 1).concat({ k: nk, url: dir(), titulo: "" });
        idx = pila.length - 1;
      }
      const otraRuta = !antes || rutaDe(antes.url) !== location.pathname;
      // la entrada de una capa que ya se cerró (se salió de la práctica por un enlace): se pasa de largo
      if (esCapa(history.state) && !capasVivas.has(nk) && j >= 0 && j !== previo) {
        const d = pila[j < previo ? j - 1 : j + 1];
        if (d) {
          if (otraRuta) programar("pop", d.k, pos[d.k] ?? posDir[d.url] ?? 0, nk);
          escribir();
          history.go(j < previo ? -1 : 1);
          return;
        }
      }
      // la misma ruta (se cerró algo que tapaba la página, o cambió solo la búsqueda): la página no se mueve
      if (otraRuta) programar("pop", nk, pos[nk] ?? posDir[dir()] ?? 0);
      escribir();
    },
    true,
  );

  let marco = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (restaurando || marco) return;
      marco = requestAnimationFrame(() => {
        marco = 0;
        if (!restaurando) guardarAltura();
      });
    },
    { passive: true },
  );
  const persistir = () => {
    if (!restaurando) guardarAltura();
    escribir();
  };
  window.addEventListener("pagehide", persistir);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") persistir();
  });
}

iniciar();

/** Deja la página a la altura `y` cuando ya tenga contenido para eso; se detiene si la persona toca o desplaza. */
function restaurarA(y: number): void {
  if (!(y > 0)) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    restaurando = false;
    return;
  }
  restaurando = true;
  const fin = performance.now() + ESPERA_MS;
  let estable = 0;
  let cancelado = false;
  const cancelar = () => {
    cancelado = true;
  };
  const opciones: AddEventListenerOptions = { passive: true, capture: true };
  const eventos = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  for (const ev of eventos) window.addEventListener(ev, cancelar, opciones);
  const terminar = () => {
    for (const ev of eventos) window.removeEventListener(ev, cancelar, opciones);
    restaurando = false;
    guardarAltura();
  };
  const paso = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (cancelado) return terminar();
    if (performance.now() > fin) {
      // la página quedó más corta que antes: lo más abajo que se pueda
      if (max > 0 && window.scrollY < Math.min(y, max) - 1) window.scrollTo({ top: Math.min(y, max), left: 0, behavior: "instant" as ScrollBehavior });
      return terminar();
    }
    if (max >= y - 2) {
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, left: 0, behavior: "instant" as ScrollBehavior });
      // unos cuadros más, por si algo de la página termina de cargar y la empuja
      if (++estable >= 12) return terminar();
    } else {
      estable = 0;
    }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/** En cada página (va en el Layout): si es nueva, arriba; si se volvió a ella, donde estaba. */
export function useMemoriaDeScroll(): void {
  const [location] = useLocation();
  useLayoutEffect(() => {
    const p = pendiente;
    const k = claveDe(history.state);
    if (!p || (p.k !== k && p.otra !== k)) return;
    pendiente = null;
    ultimo = p.modo;
    enSuLugar = p.modo !== "push";
    window.clearTimeout(soltar);
    if (p.modo === "push") {
      restaurando = false;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    restaurarA(p.y);
  }, [location]);
}

/**
 * ¿Se llegó a esta página volviendo a ella (con atrás o adelante, con «Volver» o al recargar), aunque haya tardado en
 * cargar? La práctica final y el repaso con el tutor lo preguntan para no abrir solos otra práctica.
 */
export const llegoVolviendo = (): boolean => ultimo === "pop" || ultimo === "volver";

/** ¿Se volvió a esta página y ya quedó donde estaba? (entonces la lección no ofrece «Seguir donde ibas» y el ancla no baja) */
export const volvioASuLugar = (): boolean => llegoVolviendo() && enSuLugar;

/** ¿Se llegó a la dirección de ahora con el botón atrás o adelante, aunque la ruta no haya cambiado? (ver `porHistorial`) */
export const llegoPorHistorial = (): boolean => porHistorial;

/** La posición de la entrada de ahora en la pila. */
function aqui(): number {
  const k = claveDe(history.state);
  const i = k ? pila.findIndex((e) => e.k === k) : -1;
  return i >= 0 ? i : idx;
}

/**
 * La página anterior de esta pestaña, si se llegó navegando dentro de la web (para el botón «Volver»). No cuenta las
 * entradas de esta misma página (la de la práctica abierta): `pasos` dice cuántas hay que retroceder.
 */
/**
 * La página anterior de verdad (sin contar las entradas de esta misma dirección). `porRuta`: tampoco cuenta las de esta
 * misma ruta con otra búsqueda (los pasos de una página que van en la dirección, como crear el personaje).
 */
export function anteriorDistinta(porRuta = false): { entrada: EntradaHistorial; pasos: number } | null {
  const i = aqui();
  const actual = pila[i]?.url ?? dir();
  const igual = (u: string) => (porRuta ? rutaDe(u) === rutaDe(actual) : u === actual);
  for (let j = i - 1; j >= 0; j--) if (!igual(pila[j].url)) return { entrada: pila[j], pasos: i - j };
  return null;
}

export const paginaAnterior = (): EntradaHistorial | null => anteriorDistinta()?.entrada ?? null;

/** Vuelve a la página anterior de verdad (donde estaba). Si se llegó directo y no hay a cuál, devuelve false. */
export function volverAtras(porRuta = false): boolean {
  const a = anteriorDistinta(porRuta);
  if (!a || a.pasos >= history.length) return false;
  history.go(-a.pasos);
  return true;
}

/**
 * Sale de una página de paso (la práctica final de una materia, el repaso con el tutor): si se llegó desde `href`, vuelve a esa
 * página (donde estaba); si no, `href` toma el lugar de esta, para que volver atrás no abra otra práctica.
 */
export function salirA(href: string): void {
  const destino = urlDe(href);
  if (!destino) return;
  const i = aqui();
  const actual = pila[i];
  if (!actual) {
    history.replaceState(null, "", href);
    return;
  }
  let b = i;
  while (b > 0 && pila[b - 1].url === actual.url) b--;
  const previa = b > 0 ? pila[b - 1] : null;
  if (previa && rutaDe(previa.url) === destino.pathname && i - b + 1 < history.length) {
    history.go(-(i - b + 1));
    return;
  }
  if (b === i) {
    history.replaceState(null, "", href);
    return;
  }
  // primero a la entrada de esta página que no es de la práctica; esa se cambia por `href`
  let hecho = false;
  const cambiar = () => {
    if (hecho) return;
    hecho = true;
    window.removeEventListener("popstate", cambiar);
    window.clearTimeout(t);
    history.replaceState(null, "", href);
  };
  window.addEventListener("popstate", cambiar);
  const t = window.setTimeout(cambiar, 800);
  history.go(-(i - b));
}

/** Ir a otra página desde lo que tapa la página (la práctica): la página nueva toma el lugar de la entrada de la capa. */
export function irDesdeCapa(href: string): void {
  if (esCapa(history.state)) history.replaceState(null, "", href);
  else history.pushState(null, "", href);
}

/**
 * Hace algo en la misma página cuando la capa ya se cerró y su entrada salió del historial (pasar a otra sección, que
 * cambia la dirección): antes de eso, el cambio caería en la entrada de la capa y se perdería con ella.
 */
export function trasCerrarCapa(accion: () => void): void {
  window.setTimeout(() => void (quitando ?? Promise.resolve()).then(accion), 50);
}

function empujarCapa(): string | null {
  marcandoCapa = true;
  try {
    history.pushState({ ...objeto(history.state), capa: true }, "");
  } finally {
    marcandoCapa = false;
  }
  return claveDe(history.state);
}

/**
 * Lo que tapa toda la página (la práctica) se cierra con el botón atrás del teléfono en vez de sacar de la página: al
 * abrirse suma una entrada al historial con la misma dirección; al cerrarse con su botón, la quita.
 * - `alAtras` (opcional) decide al tocar atrás: si devuelve false (preguntó antes de salir), sigue abierta.
 * - Devuelve `cerrarYa(accion?)`: lo que la capa llama al cerrarse por su cuenta (una sola vez; sin `accion`, `cerrar`).
 */
export function useCerrarConAtras(cerrar: () => void, alAtras?: () => boolean): (accion?: () => void) => void {
  const ref = useRef({ cerrar, alAtras });
  ref.current = { cerrar, alAtras };
  const cerrando = useRef(false);
  useEffect(() => {
    let vivo = true;
    let mia: string | null = null;
    let ruta = "";
    let porAtras = false;
    const armar = () => {
      ruta = location.pathname;
      mia = empujarCapa();
      if (mia) capasVivas.add(mia);
    };
    const alVolver = () => {
      if (!mia || cerrando.current || claveDe(history.state) === mia) return;
      capasVivas.delete(mia);
      if (location.pathname !== ruta) {
        // se fue a otra página (varios pasos atrás de una vez): la página se va con la capa, no hay nada que cerrar
        porAtras = true;
        cerrando.current = true;
        return;
      }
      if (ref.current.alAtras?.() === false) return armar(); // preguntó antes de salir: sigue abierta
      porAtras = true;
      cerrando.current = true;
      ref.current.cerrar();
    };
    const abrir = () => {
      if (!vivo) return;
      armar();
      window.addEventListener("popstate", alVolver);
    };
    if (quitando) void quitando.then(abrir);
    else abrir();
    return () => {
      vivo = false;
      window.removeEventListener("popstate", alVolver);
      if (!mia) return;
      capasVivas.delete(mia);
      // se cerró con su botón (y nadie navegó a otra página): se quita la entrada que sumó
      if (!porAtras && claveDe(history.state) === mia) {
        quitando = new Promise<void>((listo) => {
          const fin = () => {
            window.removeEventListener("popstate", fin);
            window.clearTimeout(t);
            quitando = null;
            listo();
          };
          const t = window.setTimeout(fin, 1000);
          window.addEventListener("popstate", fin);
        });
        history.back();
      }
    };
  }, []);
  return useCallback((accion?: () => void) => {
    if (cerrando.current) return;
    cerrando.current = true;
    (accion ?? ref.current.cerrar)();
  }, []);
}

/** Las anclas a las que ya se bajó, por entrada del historial («clave#parte»). */
const anclasHechas = new Set<string>();

/**
 * Al llegar a una página con `#parte` (la materia desde el salón o una práctica, el muro de oración o las reflexiones
 * del club desde el Inicio), baja hasta esa parte cuando `listo` (cuando ya llegaron los datos que la dibujan).
 * Una sola vez por entrada del historial: al volver a ella con el botón atrás (también desde el lector de la misma
 * Biblioteca, que deja la dirección con su ancla) o al recargarla más abajo, manda la altura que se guardó. Si no, la
 * página subiría otra vez al ancla y la persona perdería su lugar. El ancla se queda en la dirección: la leen otras
 * piezas (components/academia/documento/plegables.tsx).
 */
export function useBajarAlAncla(listo: boolean) {
  useEffect(() => {
    if (!listo) return;
    const parte = window.location.hash.slice(1);
    if (!parte) return;
    const marca = `${claveDe(history.state) ?? ""}#${parte}`;
    if (anclasHechas.has(marca) || volvioASuLugar()) return;
    // (después de pintar: las partes de abajo aparecen cuando llegan sus datos)
    const t = window.setTimeout(() => {
      anclasHechas.add(marca);
      document.getElementById(parte)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
    return () => window.clearTimeout(t);
  }, [listo]);
}
