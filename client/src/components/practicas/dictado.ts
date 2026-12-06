// (6-dic) El dictado de «Explícalo con tus palabras»: en el teléfono, escribir 15 a 60 palabras cuesta; con el
// micrófono, el alumno lo dice y el navegador lo escribe (el reconocimiento de voz del navegador: sin costo y sin
// archivos). Siempre en español, porque la respuesta se compara con las ideas de la lección en español. Donde el
// navegador no lo tiene, el botón no aparece.
import { useCallback, useEffect, useRef, useState } from "react";

type Reconocedor = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

function claseReconocedor(): (new () => Reconocedor) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export type Dictado = {
  /** El navegador sabe reconocer la voz. */
  disponible: boolean;
  escuchando: boolean;
  /** Lo que va oyendo y todavía no quedó escrito. */
  provisorio: string;
  /** Un problema para mostrar (el permiso del micrófono, sin conexión…). */
  aviso: string | null;
  empezar: () => void;
  parar: () => void;
};

/** `alTexto` recibe cada frase que quedó firme (para sumarla a lo escrito). */
export function useDictado(alTexto: (frase: string) => void): Dictado {
  const [disponible] = useState(() => !!claseReconocedor());
  const [escuchando, setEscuchando] = useState(false);
  const [provisorio, setProvisorio] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const rec = useRef<Reconocedor | null>(null);
  const alTextoRef = useRef(alTexto);
  alTextoRef.current = alTexto;

  const parar = useCallback(() => {
    try {
      rec.current?.stop();
    } catch {
      /* ya estaba parado */
    }
  }, []);

  const empezar = useCallback(() => {
    const C = claseReconocedor();
    if (!C || rec.current) return;
    setAviso(null);
    const r = new C();
    r.lang = "es-US";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e: any) => {
      let prov = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const texto = String(e.results[i][0]?.transcript ?? "").trim();
        if (!texto) continue;
        if (e.results[i].isFinal) alTextoRef.current(texto);
        else prov += (prov ? " " : "") + texto;
      }
      setProvisorio(prov);
    };
    r.onerror = (e: any) => {
      const tipo = String(e?.error ?? "");
      if (tipo === "not-allowed" || tipo === "service-not-allowed") setAviso("Para dictar, permite que la página use el micrófono.");
      else if (tipo === "network") setAviso("El dictado necesita conexión a internet.");
      else if (tipo === "no-speech") setAviso("No se oyó nada. Toca el micrófono y vuelve a intentarlo.");
      else if (tipo !== "aborted") setAviso("No se pudo usar el micrófono. Puedes escribir tu respuesta.");
    };
    r.onend = () => {
      rec.current = null;
      setEscuchando(false);
      setProvisorio("");
    };
    try {
      r.start();
      rec.current = r;
      setEscuchando(true);
    } catch {
      setAviso("No se pudo usar el micrófono. Puedes escribir tu respuesta.");
    }
  }, []);

  // al salir de la actividad, el micrófono se apaga
  useEffect(
    () => () => {
      try {
        rec.current?.abort();
      } catch {
        /* nada */
      }
      rec.current = null;
    },
    [],
  );

  return { disponible, escuchando, provisorio, aviso, empezar, parar };
}
