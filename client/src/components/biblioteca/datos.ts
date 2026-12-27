// Lo que la Biblioteca recuerda en este aparato (dónde va la lectura, cómo le gusta la letra a cada quien) y lo que pide a la web
// (server/lectura.ts). Todo lo de un miembro va bajo la clave "lectura": al leer un capítulo se refresca junto.
import { useCallback, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import { userTimeZone } from "@/hooks/use-club";
import { useToast } from "@/hooks/use-toast";
import { BIBLE_BOOK_CHAPTERS, DEFAULT_BIBLE_VERSION, isBibleVersion, type BibleChapterPayload, type BibleVersion } from "@shared/bible";
import { localDate } from "@shared/club";
import { loQueQueda, tramos, type Busqueda, type Capitulo, type Marca, type PlanAbierto, type PlanEnLista, type PlanNuevo } from "@shared/lectura";
import { api } from "@shared/routes";

// ─── Lo que se recuerda en el aparato ───────────────────────────────────────────────────────────────────────────────
function leido<T>(clave: string, inicial: T, vale: (x: any) => boolean): T {
  try {
    const x = JSON.parse(localStorage.getItem(clave) ?? "null");
    return x != null && vale(x) ? x : inicial;
  } catch {
    return inicial;
  }
}
function guardar(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // (sin almacenamiento: vale para esta visita)
  }
}
export function useGuardado<T>(clave: string, inicial: T, vale: (x: any) => boolean): [T, (v: T) => void] {
  const [valor, setValor] = useState<T>(() => leido(clave, inicial, vale));
  return [valor, useCallback((v: T) => { setValor(v); guardar(clave, v); }, [clave])];
}

const VERSION = "avivando:version-biblia";
/** La versión de la Biblia que eligió (se guarda desde antes, sin comillas). */
export function useVersion(): [BibleVersion, (v: BibleVersion) => void] {
  const [v, setV] = useState<BibleVersion>(() => {
    try {
      const x = localStorage.getItem(VERSION);
      return x && isBibleVersion(x) ? x : DEFAULT_BIBLE_VERSION;
    } catch {
      return DEFAULT_BIBLE_VERSION;
    }
  });
  return [v, useCallback((x: BibleVersion) => {
    setV(x);
    try {
      localStorage.setItem(VERSION, x);
    } catch {
      // (vale para esta visita)
    }
  }, [])];
}

export type Letra = { talla: number; clasica: boolean; seguido: boolean };
export const TALLAS = [16, 18, 20, 23, 27] as const;
export const useLetra = () => useGuardado<Letra>("avivando:letra-biblia", { talla: 1, clasica: true, seguido: false }, (x) => TALLAS[x.talla] != null && typeof x.clasica === "boolean");

const LUGAR = "avivando:lectura-biblia";
const esCapitulo = (x: any) => typeof x?.libro === "string" && x.capitulo >= 1 && x.capitulo <= (BIBLE_BOOK_CHAPTERS[x.libro] ?? 0);
/** El capítulo que quedó abierto (o el que sigue, si ese ya se terminó). */
export const lugarGuardado = () => leido<Capitulo | null>(LUGAR, null, esCapitulo);
export const guardarLugar = (c: Capitulo) => guardar(LUGAR, { libro: c.libro, capitulo: c.capitulo });

// ─── A dónde lleva cada cosa ────────────────────────────────────────────────────────────────────────────────────────
export type Abrir = Capitulo & { versos?: [number, number]; plan?: number };
export const enlaceCapitulo = ({ libro, capitulo, versos, plan }: Abrir) =>
  `/biblioteca?libro=${encodeURIComponent(libro)}&cap=${capitulo}${versos ? `&v=${versos[0]}${versos[1] > versos[0] ? `-${versos[1]}` : ""}` : ""}${plan ? `&plan=${plan}` : ""}`;
export const enlacePlan = (id: number) => `/biblioteca?tab=planes&plan=${id}`;

// ─── Consultas ──────────────────────────────────────────────────────────────────────────────────────────────────────
const K = "lectura";
export const hoyAqui = () => localDate(userTimeZone());

const consultaCapitulo = (version: BibleVersion, { libro, capitulo }: Capitulo) => ({
  queryKey: ["biblia", version, libro, capitulo],
  queryFn: () => leer<BibleChapterPayload>(`/api/bible/chapter/${version}/${encodeURIComponent(libro)}/${capitulo}`),
  staleTime: 60 * 60_000,
});
export const useCapitulo = (version: BibleVersion, c: Capitulo) => useQuery(consultaCapitulo(version, c));
/** El capítulo que sigue se pide antes, para que pasar de uno a otro no espere. */
export function useAdelantar() {
  const qc = useQueryClient();
  return useCallback((version: BibleVersion, c: Capitulo) => void qc.prefetchQuery(consultaCapitulo(version, c)), [qc]);
}

export const useBuscar = (q: string, libro: string | null) =>
  useInfiniteQuery({
    queryKey: ["biblia", "buscar", q, libro],
    queryFn: ({ pageParam }) => leer<Busqueda>(`/api/bible/buscar?q=${encodeURIComponent(q)}&desde=${pageParam}${libro ? `&libro=${encodeURIComponent(libro)}` : ""}`),
    initialPageParam: 0,
    getNextPageParam: (ultima, todas) => { const n = todas.reduce((s, p) => s + p.hallazgos.length, 0); return ultima.hallazgos.length && n < ultima.total ? n : undefined; },
    enabled: q.length > 1,
    staleTime: 60 * 60_000,
  });

export const useAvance = (activo: boolean) => useQuery({ queryKey: [K, "avance"], queryFn: () => leer<Record<string, number[]>>("/api/bible/avance"), enabled: activo });
export const useMarcas = (activo: boolean) => useQuery({ queryKey: [K, "marcas"], queryFn: () => leer<Marca[]>("/api/bible/marcas"), enabled: activo });
export const useMisPlanes = (activo: boolean) => useQuery({ queryKey: [K, "planes", hoyAqui()], queryFn: () => leer<PlanEnLista[]>(`/api/lectura/planes?hoy=${hoyAqui()}`), enabled: activo });
export const useCompartidos = () => useQuery({ queryKey: [K, "compartidos"], queryFn: () => leer<PlanEnLista[]>("/api/lectura/compartidos") });
export const usePlan = (id: number | null) => useQuery({ queryKey: [K, "plan", id], queryFn: () => leer<PlanAbierto>(`/api/lectura/planes/${id}`), enabled: !!id, retry: false });

/** Lo que se hace con un plan. Cada cosa refresca la lista, el plan abierto y lo que sugiere el club. */
export function usePlanes() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const refrescar = () => Promise.all([qc.invalidateQueries({ queryKey: [K] }), qc.invalidateQueries({ queryKey: ["/api/club/summary"] })]);
  const con = { onSuccess: refrescar, onError: (e: Error) => { toast({ title: "No se pudo", description: e.message, variant: "destructive" as const }); } };
  return {
    empezar: useMutation({ mutationFn: async (x: PlanNuevo) => (await (await pedir("POST", "/api/lectura/planes", x)).json()) as { id: number }, ...con }),
    cambiar: useMutation({ mutationFn: ({ id, ...x }: { id: number } & Partial<Omit<PlanNuevo, "libros" | "copiarDe">> & { alDia?: true; deNuevo?: true }) => pedir("PATCH", `/api/lectura/planes/${id}`, { ...x, hoy: hoyAqui() }), ...con }),
    marcar: useMutation({ mutationFn: ({ id, ids, hecho }: { id: number; ids: number[]; hecho: boolean }) => pedir("POST", `/api/lectura/planes/${id}/marcar`, { ids, hecho }), ...con }),
    borrar: useMutation({ mutationFn: (id: number) => pedir("DELETE", `/api/lectura/planes/${id}`), ...con }),
  };
}

export type Resaltado = { id: number; verseStart: number; verseEnd: number; color: string };
export type NotaDeVerso = { id: number; verse: number; content: string };
export const claveResaltados = ({ libro, capitulo }: Capitulo) => [api.bibleHighlights.list.path, libro, capitulo];
export const useResaltados = (c: Capitulo, activo: boolean) =>
  useQuery({ queryKey: claveResaltados(c), queryFn: () => leer<Resaltado[]>(`${api.bibleHighlights.list.path}?book=${encodeURIComponent(c.libro)}&chapter=${c.capitulo}`), enabled: activo });
export const useNotas = (c: Capitulo, activo: boolean) =>
  useQuery({ queryKey: [api.bibleNotes.list.path, c.libro, c.capitulo], queryFn: () => leer<NotaDeVerso[]>(`${api.bibleNotes.list.path}?book=${encodeURIComponent(c.libro)}&chapter=${c.capitulo}`), enabled: activo });

/** Pinta unos versículos (o les quita el color): se ve al tocar, y si la web no lo guarda vuelve a como estaba. */
export function useResaltar(c: Capitulo) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const clave = claveResaltados(c);
  return useMutation({
    mutationFn: ({ versos, color }: { versos: number[]; color: string | null }) => pedir("PUT", "/api/bible/resaltado", { ...c, versos, color }),
    onMutate: async ({ versos, color }) => {
      await qc.cancelQueries({ queryKey: clave });
      const antes = qc.getQueryData<Resaltado[]>(clave) ?? [];
      const quitar = new Set(versos);
      const quedan = antes.flatMap((r) => loQueQueda(r.verseStart, r.verseEnd, quitar).map(([a, b]) => ({ ...r, verseStart: a, verseEnd: b })));
      qc.setQueryData(clave, [...quedan, ...(color ? tramos(versos).map(([a, b]) => ({ id: -a, verseStart: a, verseEnd: b, color })) : [])]);
      return { antes };
    },
    onError: (e: Error, _x, ctx) => {
      if (ctx) qc.setQueryData(clave, ctx.antes);
      toast({ title: "No se pudo guardar el color", description: e.message, variant: "destructive" });
    },
    onSettled: () => { void qc.invalidateQueries({ queryKey: clave }); void qc.invalidateQueries({ queryKey: [K, "marcas"] }); },
  });
}
/** La nota de un versículo: solo la ve quien la escribe. Al guardarla se dice dónde quedó (antes se cerraba sin decir nada). */
export function useNota(c: Capitulo) {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: ({ id, verso, texto }: { id?: number; verso: number; /** Vacío: la borra. */ texto: string }) =>
      !texto ? pedir("DELETE", `/api/bible/notes/${id}`) : id ? pedir("PATCH", `/api/bible/notes/${id}`, { content: texto }) : pedir("POST", "/api/bible/notes", { book: c.libro, chapter: c.capitulo, verse: verso, content: texto }),
    onSuccess: (_r, { texto }) => {
      void qc.invalidateQueries({ queryKey: [api.bibleNotes.list.path] });
      void qc.invalidateQueries({ queryKey: [K, "marcas"] });
      if (texto) toast({ title: "Nota guardada", description: "Solo tú la ves. Está al pie de este capítulo y en «Lo que marqué»." });
    },
    onError: (e: Error) => { toast({ title: "No se pudo guardar la nota", description: e.message, variant: "destructive" }); },
  });
}
