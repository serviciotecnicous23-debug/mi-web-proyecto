// El traductor de la página. Cambia los textos que se ven (y placeholder, title, aria-label, alt) por los del
// catálogo de la lengua elegida, sin tocar cómo funciona nada:
//   - cambia el valor de cada nodo de texto en su lugar (nunca lo saca ni pone otro), así React sigue con el
//     mismo nodo y puede actualizarlo o quitarlo cuando quiera (lo que rompía la página con Google Translate);
//   - guarda el original de cada texto que cambia; si React lo actualiza, ese valor nuevo pasa a ser el original;
//   - no entra en lo marcado con data-no-traducir o translate="no" (lecciones, Biblia, letras de los juegos de
//     palabras, lo que escribe la gente), ni en campos de texto.
// Las frases con huecos («Tienes {0} materias») se arman con los hijos de cada elemento (ver shared/idioma-texto).
import { expresionDe, normalizar, palabraClave, palabrasDe, patronDe, piezasDe, rellenar, tieneLetras, type ParteDePatron } from "@shared/idioma-texto";

export type Catalogo = Record<string, string>;

/** Zonas que no se tocan: ni sus textos ni sus atributos. */
export const NO_TRADUCIR =
  '[data-no-traducir],[translate="no"],.notranslate,script,style,noscript,code,pre,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]';
const ATRIBUTOS = ["placeholder", "title", "aria-label", "alt", "aria-placeholder", "aria-roledescription", "aria-valuetext"];

// Nombres de pila que también son palabras: escritos solos suelen ser el nombre de alguien y no se traducen.
const NOMBRES = new Set(
  "esperanza paz luz rosa dolores consuelo pilar mercedes victoria gloria angeles cruz rocio amparo milagros socorro fe caridad soledad asuncion estrella alegria belen nieves remedios trinidad natividad rosario carmen sol flor perla paloma azucena violeta jazmin margarita iris celeste aurora marina libertad angel salvador cielo dulce gracia lirio clemente concepcion encarnacion inmaculada purificacion reyes rey justo modesto fausto prudencio leal blanca clara".split(
    " ",
  ),
);
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esNombre = (s: string) => !/\s/.test(s) && NOMBRES.has(sinTildes(s));

type Patron = { re: RegExp; traduccion: string };

export class Traductor {
  private exactas = new Map<string, string>();
  private patrones: Patron[] = [];
  private indice = new Map<string, number[]>();
  private sinIndice: number[] = [];
  private fragmentos = new Set<string>();
  private original = new WeakMap<Text, string>();
  private puesto = new WeakMap<Text, string>();
  private atribOriginal = new WeakMap<Element, Map<string, string>>();
  private atribPuesto = new WeakMap<Element, Map<string, string>>();
  private observador: MutationObserver | null = null;
  private observaTitulo: MutationObserver | null = null;
  private tituloOriginal: string | null = null;
  private tituloPuesto: string | null = null;
  private raiz: HTMLElement | null = null;

  get activo(): boolean {
    return this.observador !== null;
  }

  /** Suma un catálogo (el de la web, el de la academia, el del juego…). */
  cargar(catalogo: Catalogo): void {
    for (const [es, otra] of Object.entries(catalogo)) {
      if (!otra || !es) continue;
      this.exactas.set(es, otra);
      if (!/\{\d+\}/.test(es)) continue;
      for (const p of piezasDe(es)) if ("texto" in p && tieneLetras(p.texto)) this.fragmentos.add(normalizar(p.texto));
      const id = this.patrones.push({ re: expresionDe(es), traduccion: otra }) - 1;
      const clave = palabraClave(es);
      if (clave) (this.indice.get(clave) ?? this.indice.set(clave, []).get(clave)!).push(id);
      else this.sinIndice.push(id);
    }
  }

  /**
   * Traduce un texto suelto (para lo que no está en la página: lienzos, títulos, avisos del navegador).
   * Con `soloLimpio`, una frase con huecos solo vale si lo que cae en cada hueco quedó traducido o no tiene letras.
   */
  traducir(texto: string, soloLimpio = false): string {
    const t = this.buscar(texto, soloLimpio);
    if (t === null) return texto;
    const ini = texto.match(/^\s*/)![0];
    const fin = texto.match(/\s*$/)![0];
    return ini + t + fin;
  }

  private buscar(texto: string, soloLimpio = false): string | null {
    const n = normalizar(texto);
    if (!n || !tieneLetras(n) || esNombre(n)) return null;
    const e = this.exactas.get(n);
    if (e !== undefined && !/\{\d+\}/.test(n)) return e;
    return this.porPatron(n, soloLimpio);
  }

  /** Lo que cae en un hueco: se traduce si está en el catálogo (o si calza limpio con otra frase). */
  private valor(v: string, hondo: boolean): string {
    const n = normalizar(v);
    if (!n || !tieneLetras(n) || esNombre(n)) return v;
    const e = this.exactas.get(n);
    if (e !== undefined && !/\{\d+\}/.test(n)) return e;
    return hondo ? (this.porPatron(n, true, false) ?? v) : v;
  }

  /**
   * La frase con huecos que calza con el texto. Se prefiere una «limpia», donde cada hueco quedó traducido o es un
   * número o un nombre («Página {0}» con «3»); si solo hay sucias («Página {0}» con «no encontrada — …»), se usa la
   * primera, salvo con `soloLimpio`.
   */
  private porPatron(n: string, soloLimpio = false, hondo = true): string | null {
    if (!this.patrones.length) return null;
    const vistos = new Set<number>();
    let sucia: string | null = null;
    const probar = (id: number): string | null => {
      if (vistos.has(id)) return null;
      vistos.add(id);
      const p = this.patrones[id];
      const m = n.match(p.re);
      if (!m) return null;
      const crudos = m.slice(1);
      const puestos = crudos.map((v) => this.valor(v, hondo));
      const frase = rellenar(p.traduccion, puestos);
      const limpia = crudos.every((v, k) => puestos[k] !== v || !tieneLetras(v) || esNombre(normalizar(v)));
      if (limpia) return frase;
      sucia ??= frase;
      return null;
    };
    for (const w of palabrasDe(n)) {
      for (const id of this.indice.get(w) ?? []) {
        const r = probar(id);
        if (r !== null) return r;
      }
    }
    for (const id of this.sinIndice) {
      const r = probar(id);
      if (r !== null) return r;
    }
    return soloLimpio ? null : sucia;
  }

  // ───────────────────────────── la página ─────────────────────────────

  /** Empieza a traducir la página y todo lo que aparezca después. */
  activar(raiz: HTMLElement = document.body): void {
    this.raiz = raiz;
    this.recorrer(raiz);
    this.observador = new MutationObserver((registros) => this.alCambiar(registros));
    this.observador.observe(raiz, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
    this.traducirTitulo();
    const titulo = document.querySelector("title");
    if (titulo) {
      this.observaTitulo = new MutationObserver(() => this.traducirTitulo());
      this.observaTitulo.observe(titulo, { childList: true, characterData: true, subtree: true });
    }
  }

  /** Vuelve a pasar por toda la página (por ejemplo, después de sumar un catálogo). */
  repasar(): void {
    if (!this.raiz) return;
    this.recorrer(this.raiz);
    this.observador?.takeRecords();
    this.traducirTitulo();
  }

  /** Deja la página como estaba (en español) y olvida los catálogos. */
  desactivar(): void {
    this.observador?.disconnect();
    this.observaTitulo?.disconnect();
    this.observador = null;
    this.observaTitulo = null;
    const raiz = this.raiz ?? document.body;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n: Node | null = w.currentNode; n; n = w.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) {
        const t = n as Text;
        const p = this.puesto.get(t);
        if (p !== undefined && t.nodeValue === p) t.nodeValue = this.original.get(t) ?? t.nodeValue;
      } else {
        const el = n as Element;
        const orig = this.atribOriginal.get(el);
        const puesto = this.atribPuesto.get(el);
        if (orig && puesto) for (const [a, v] of orig) if (el.getAttribute(a) === puesto.get(a)) el.setAttribute(a, v);
      }
    }
    if (this.tituloOriginal !== null && document.title === this.tituloPuesto) document.title = this.tituloOriginal;
    this.original = new WeakMap();
    this.puesto = new WeakMap();
    this.atribOriginal = new WeakMap();
    this.atribPuesto = new WeakMap();
    this.exactas.clear();
    this.patrones = [];
    this.indice.clear();
    this.sinIndice = [];
    this.fragmentos.clear();
    this.tituloOriginal = this.tituloPuesto = null;
  }

  private traducirTitulo(): void {
    const actual = document.title;
    if (actual === this.tituloPuesto) return;
    this.tituloOriginal = actual;
    const t = this.traducirPorPartes(actual);
    this.tituloPuesto = t;
    if (t !== actual) document.title = t;
  }

  /**
   * Un título entero o, si no está así en el catálogo, cada parte entre « — », « · », « | » o « - »
   * («Crear cuenta — Avivando el Fuego» → «Create account — Avivando el Fuego»).
   */
  traducirPorPartes(titulo: string): string {
    const entero = this.traducir(titulo, true);
    if (entero !== titulo) return entero;
    const partes = titulo.split(/(\s+[—–·|-]\s+)/);
    if (partes.length >= 3) {
      const porPartes = partes.map((p, k) => (k % 2 ? p : this.traducir(p))).join("");
      if (porPartes !== titulo) return porPartes;
    }
    return this.traducir(titulo);
  }

  private alCambiar(registros: MutationRecord[]): void {
    const padres = new Set<Element>();
    const conAtributos = new Set<Element>();
    for (const r of registros) {
      if (r.type === "characterData") {
        const t = r.target as Text;
        if (this.puesto.get(t) === t.nodeValue) continue;
        if (t.parentElement) padres.add(t.parentElement);
      } else if (r.type === "childList") {
        if (r.target.nodeType === Node.ELEMENT_NODE) padres.add(r.target as Element);
        r.addedNodes.forEach((n) => this.recoger(n, padres, conAtributos));
      } else if (r.type === "attributes") {
        const el = r.target as Element;
        const a = r.attributeName!;
        if (this.atribPuesto.get(el)?.get(a) !== el.getAttribute(a)) conAtributos.add(el);
      }
    }
    padres.forEach((p) => this.procesarPadre(p));
    conAtributos.forEach((e) => this.procesarAtributos(e));
    // Lo que acabamos de cambiar nosotros no hay que volver a mirarlo.
    this.observador?.takeRecords();
  }

  private recoger(n: Node, padres: Set<Element>, conAtributos: Set<Element>): void {
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.parentElement) padres.add(n.parentElement);
      return;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    const el = n as Element;
    if (el.closest(NO_TRADUCIR)) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (x) => {
        if (x.nodeType !== Node.ELEMENT_NODE) return NodeFilter.FILTER_ACCEPT;
        const e = x as Element;
        if (e.matches(NO_TRADUCIR)) return NodeFilter.FILTER_REJECT;
        // Lo de adentro de un textarea es lo que escribe la persona: solo su placeholder.
        if (e.tagName === "TEXTAREA") {
          conAtributos.add(e);
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let x: Node | null = w.currentNode; x; x = w.nextNode()) {
      if (x.nodeType === Node.TEXT_NODE) {
        if (x.parentElement) padres.add(x.parentElement);
      } else if (ATRIBUTOS.some((a) => (x as Element).hasAttribute(a))) conAtributos.add(x as Element);
    }
  }

  private recorrer(raiz: Element): void {
    const padres = new Set<Element>();
    const conAtributos = new Set<Element>();
    this.recoger(raiz, padres, conAtributos);
    padres.forEach((p) => this.procesarPadre(p));
    conAtributos.forEach((e) => this.procesarAtributos(e));
  }

  /** El texto en español de un nodo: el guardado si el que se ve es el nuestro; si no, el que se ve. */
  private originalDe(t: Text): string {
    const v = t.nodeValue ?? "";
    const p = this.puesto.get(t);
    if (p !== undefined && v === p) return this.original.get(t) ?? v;
    this.puesto.delete(t);
    this.original.delete(t);
    return v;
  }

  private poner(t: Text, orig: string, valor: string): void {
    if (t.nodeValue !== valor) t.nodeValue = valor;
    if (valor === orig) {
      this.puesto.delete(t);
      this.original.delete(t);
    } else {
      this.original.set(t, orig);
      this.puesto.set(t, valor);
    }
  }

  private procesarPadre(el: Element): void {
    if (!el.isConnected || el.tagName === "TEXTAREA" || el.closest(NO_TRADUCIR)) return;
    if (this.segmento(el)) return;
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) this.procesarNodo(n as Text);
    });
  }

  private procesarNodo(t: Text): void {
    const orig = this.originalDe(t);
    const tr = this.buscar(orig);
    if (tr === null) {
      if (t.nodeValue !== orig) this.poner(t, orig, orig);
      return;
    }
    this.poner(t, orig, orig.match(/^\s*/)![0] + tr + orig.match(/\s*$/)![0]);
  }

  /**
   * Una frase hecha de varios nodos: «Tienes » «3» « materias». Si su patrón está en el catálogo, reparte la
   * traducción entre los mismos nodos (los huecos no se mueven). Da false si no aplica.
   */
  private segmento(el: Element): boolean {
    if (el.childNodes.length < 2 || !this.fragmentos.size) return false;
    type Hijo = { n: ChildNode; parte: ParteDePatron; orig: string };
    const hijos: Hijo[] = [];
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE) {
        const orig = this.originalDe(n as Text);
        if (!orig.trim()) continue;
        hijos.push({ n, parte: this.fragmentos.has(normalizar(orig)) ? orig : null, orig });
      } else if (n.nodeType === Node.ELEMENT_NODE) hijos.push({ n, parte: false, orig: "" });
    }
    const clave = patronDe(hijos.map((h) => h.parte));
    if (!clave) return false;
    const trad = this.exactas.get(clave);
    if (trad === undefined) return false;

    let a = 0;
    let b = hijos.length - 1;
    while (hijos[a].parte === false) a++;
    while (hijos[b].parte === false) b--;
    const medio = hijos.slice(a, b + 1);
    const huecos = medio.filter((h) => typeof h.parte !== "string");
    const tramos: Hijo[][] = [[]];
    for (const h of medio) {
      if (typeof h.parte === "string") tramos[tramos.length - 1].push(h);
      else tramos.push([]);
    }
    const piezas = piezasDe(trad);
    const textos = piezas.flatMap((p) => ("texto" in p ? [p.texto] : []));
    const orden = piezas.flatMap((p) => ("hueco" in p ? [p.hueco] : []));
    const primero = medio[0].n;
    const ultimo = medio[medio.length - 1].n;
    const bordes = (h: Hijo, valor: string) => {
      let v = valor;
      if (h.n === primero) v = h.orig.match(/^\s*/)![0] + v.replace(/^\s+/, "");
      if (h.n === ultimo) v = v.replace(/\s+$/, "") + h.orig.match(/\s*$/)![0];
      return v;
    };

    const enOrden = orden.length === huecos.length && orden.every((x, k) => x === k);
    if (enOrden && textos.every((t, k) => !t.trim() || tramos[k].length > 0)) {
      tramos.forEach((tramo, k) => tramo.forEach((h, j) => this.poner(h.n as Text, h.orig, bordes(h, j === 0 ? textos[k] : ""))));
      for (const h of huecos) if (h.parte === null) this.procesarNodo(h.n as Text);
      return true;
    }
    // Otro orden (o un texto sin nodo donde ponerlo): si los huecos son textos, la frase entera va en el primero.
    if (huecos.every((h) => h.parte === null)) {
      const frase = rellenar(trad, huecos.map((h) => this.valor(h.orig, true)));
      medio.forEach((h, j) => this.poner(h.n as Text, h.orig, bordes(h, j === 0 ? frase : "")));
      return true;
    }
    return false;
  }

  private procesarAtributos(el: Element): void {
    if (!el.isConnected || el.closest(NO_TRADUCIR)) return;
    for (const a of ATRIBUTOS) {
      const v = el.getAttribute(a);
      if (v === null) continue;
      const puestos = this.atribPuesto.get(el);
      const orig = puestos?.get(a) === v ? this.atribOriginal.get(el)!.get(a)! : v;
      const t = this.buscar(orig);
      const nuevo = t === null ? orig : t;
      if (nuevo !== v) el.setAttribute(a, nuevo);
      if (nuevo === orig) {
        puestos?.delete(a);
        this.atribOriginal.get(el)?.delete(a);
      } else {
        (this.atribOriginal.get(el) ?? this.atribOriginal.set(el, new Map()).get(el)!).set(a, orig);
        (this.atribPuesto.get(el) ?? this.atribPuesto.set(el, new Map()).get(el)!).set(a, nuevo);
      }
    }
  }
}

export const traductor = new Traductor();
