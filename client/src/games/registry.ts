import type { ComponentType } from "react";

export type GameDef = {
  slug: string;
  title: string;
  /** Su pintura en la tabla de la comunidad (client/public/arte-juegos/v1). */
  arte?: string;
  /** Lo que se lee al entrar. */
  tagline?: string;
  description?: string;
  /** La pantalla del juego: se descarga solo al abrirlo. Sin ella, el juego ya no se abre desde aquí. */
  component?: () => Promise<{ default: ComponentType<{ game: GameDef }> }>;
};

/** Los juegos que tienen su propia tabla en el servidor (shared/games.ts). Los demás están en `catalogo.ts`. */
export const GAMES_LIST: GameDef[] = [
  {
    slug: "aprendiz-del-templo",
    title: "El aprendiz del templo",
    tagline: "Del atrio al Lugar Santísimo",
    description:
      "Sirve en el templo en los días del rey Ezequías: recibe las ofrendas del pueblo, mantén vivo el fuego del altar, restaura la casa de Jehová, llama a los levitas y aprende con el sumo sacerdote Azarías hasta vestir las vestiduras santas.",
    component: () => import("./templo/TemploGame"),
  },
  // el primero que hubo: su dirección ya abre el nuevo (/juegos/accion/fuego), pero aquí siguen su nombre y su pintura para la tabla que dejó
  { slug: "atrapa-el-fuego", title: "Atrapa el fuego (el de antes)", arte: "fuego" },
];

export function findGame(slug: string | undefined | null): GameDef | undefined {
  return GAMES_LIST.find((g) => g.slug === slug && g.component);
}
