// La voz del teléfono o la computadora para leer en voz alta (la API de voz del navegador, sin costo ni servidor). La usan las
// lecciones de la academia que no tienen grabación y la Biblia.
import { useCallback, useEffect, useRef, useState } from "react";
import { announcePlay } from "@/components/media/player-store";
import { trozosDeLectura } from "@shared/lectura-voz";

/** La voz en español que mejor suena: primero las naturales (en línea), después las de América. */
export function vozEspanol(): SpeechSynthesisVoice | null {
  const es = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("es"));
  const puntos = (v: SpeechSynthesisVoice) => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 0 : 2) + (/es[-_](us|mx|419|co|ar|cl|pe|ve)/i.test(v.lang) ? 0 : 1);
  return es.sort((a, b) => puntos(a) - puntos(b))[0] ?? null;
}

export const VELOCIDADES_VOZ = [0.85, 1, 1.15, 1.3] as const;
export type EstadoVoz = "parada" | "leyendo" | "pausa";

/**
 * Lee una lista de textos, uno tras otro. `alIr` avisa cuál va leyendo (null al parar) y `alTerminar`, que llegó al final.
 * Pausar corta la voz y seguir vuelve a empezar el texto en que iba: pausar de verdad no funciona en todos los teléfonos.
 */
export function useVozDelAparato(textos: readonly string[], { alIr, alTerminar }: { alIr: (i: number | null) => void; alTerminar?: () => void }) {
  const [estado, setEstado] = useState<EstadoVoz>("parada");
  const [velocidad, setVelocidad] = useState<number>(1);
  const vuelta = useRef(0);
  const indice = useRef(0);
  const ref = useRef({ textos, alIr, alTerminar, velocidad });
  ref.current = { textos, alIr, alTerminar, velocidad };
  const hay = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  useEffect(() => {
    if (!hay) return;
    window.speechSynthesis.getVoices(); // algunas voces llegan tarde: se piden ya
    return () => {
      vuelta.current++;
      window.speechSynthesis.cancel();
    };
  }, [hay]);

  const leerDesde = useCallback((i: number) => {
    const mia = ++vuelta.current;
    window.speechSynthesis.cancel();
    const { textos: t, velocidad: v } = ref.current;
    if (i >= t.length) {
      indice.current = 0;
      setEstado("parada");
      ref.current.alIr(null);
      ref.current.alTerminar?.();
      return;
    }
    indice.current = i;
    setEstado("leyendo");
    ref.current.alIr(i);
    const voz = vozEspanol();
    const partes = trozosDeLectura(t[i]);
    if (!partes.length) return leerDesde(i + 1);
    partes.forEach((texto, j) => {
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = voz?.lang ?? "es-US";
      if (voz) u.voice = voz;
      u.rate = v;
      if (j === partes.length - 1) u.onend = () => { if (vuelta.current === mia) leerDesde(i + 1); };
      u.onerror = (e) => {
        if (vuelta.current !== mia || e.error === "interrupted" || e.error === "canceled") return;
        setEstado("parada");
        ref.current.alIr(null);
      };
      window.speechSynthesis.speak(u);
    });
  }, []);

  const cortar = (en: EstadoVoz) => {
    vuelta.current++;
    window.speechSynthesis.cancel();
    setEstado(en);
    if (en === "parada") {
      indice.current = 0;
      ref.current.alIr(null);
    }
  };
  return {
    hay, estado, velocidad,
    leer: () => { announcePlay("lectura"); leerDesde(estado === "pausa" ? indice.current : 0); },
    pausar: () => cortar("pausa"),
    detener: () => cortar("parada"),
    cambiarVelocidad: () => {
      const v = VELOCIDADES_VOZ[(VELOCIDADES_VOZ.indexOf(velocidad as 1) + 1) % VELOCIDADES_VOZ.length];
      setVelocidad(v);
      ref.current.velocidad = v;
      if (estado === "leyendo") leerDesde(indice.current);
    },
  };
}
