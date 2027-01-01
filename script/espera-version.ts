// El cargador de Vite es lo que corre en la página cada vez que se baja una parte aparte (un juego, el PDF, una ventana). Cuando un
// archivo no llega, avisa con «vite:preloadError» y solo sabe hacer dos cosas: fallar, o entregar «nada» a quien lo pidió, que
// entonces tropieza a su manera. Aquí se le enseña una tercera: entregar la espera que le pone client/src/lib/version-nueva.ts
// mientras la página se recarga con la versión nueva.
import type { Plugin } from "vite";

const CAMBIOS: [RegExp, string][] = [
  [/if\s*\(!e\.defaultPrevented\)\s*throw err;/g, "if (!e.defaultPrevented) throw err; return e.espera;"],
  // la hoja de estilo que falta: tampoco se sigue sin ella
  [/\bhandlePreloadError\(item\.reason\);/g, "const espera = handlePreloadError(item.reason); if (espera) return espera;"],
];

export function esperaLaVersionNueva(): Plugin {
  return {
    name: "espera-la-version-nueva",
    apply: "build",
    transform: {
      filter: { id: /vite\/preload-helper/ },
      handler(codigo) {
        for (const [busca, pone] of CAMBIOS) {
          const veces = codigo.match(busca)?.length ?? 0;
          if (veces !== 1) this.error(`script/espera-version.ts: el cargador de Vite cambió (${busca} sale ${veces} veces). Hay que volver a mirarlo.`);
          codigo = codigo.replace(busca, pone);
        }
        return { code: codigo, map: null };
      },
    },
  };
}
