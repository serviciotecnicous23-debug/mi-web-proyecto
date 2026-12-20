import { COLORES_OJOS_3D, type Aspecto } from "@shared/academia-personaje";

export type Tinta = { base: string; sombra: string; profundo: string; luz: string };
export type PropsCuerpo = { id: string; a: Aspecto; p: ReturnType<typeof tintasAlumno> };

function mezclar(a: string, b: string, k: number) {
  const rgb = (n: number) => Math.round(parseInt(a.slice(n,n+2),16)*(1-k) + parseInt(b.slice(n,n+2),16)*k);
  return "#" + [1,3,5].map(n => rgb(n).toString(16).padStart(2,"0")).join("");
}

export function tinta(base: string, contraste = .23): Tinta {
  return { base, sombra: mezclar(base,"#230e27",contraste), profundo: mezclar(base,"#160b1b",.56), luz: mezclar(base,"#ffdfb8",.23) };
}

// Paletas de cuatro tintas para luz de tarde. La cara, el cuello y las manos siempre comparten la misma.
function tonos(base: string, luz: string, sombra: string, profundo: string): Tinta {
  return { base, luz, sombra, profundo };
}

export const CUTIS = [
  tonos("#ffe0c8","#fff1db","#f5b399","#c1705a"), tonos("#ffcc9f","#ffe5bd","#ee966d","#bb5f4a"),
  tonos("#ffb984","#ffdbac","#e4815b","#af4934"), tonos("#f9ac70","#ffd399","#db754b","#9e432e"),
  tonos("#e59761","#ffbf84","#c26440","#91362b"), tonos("#dc8956","#ffb376","#b75334","#80312a"),
  tonos("#c97746","#f7a66b","#a44d32","#742926"), tonos("#b3623b","#e79259","#8e3d2b","#622124"),
  tonos("#91452a","#cc7341","#6d2b23","#481d22"), tonos("#653122","#a45232","#4e2020","#32151b"),
];
export const CABELLO = [
  tonos("#30202a","#67413c","#1e121a","#120d18"), tonos("#462326","#824435","#2e161e","#190f19"),
  tonos("#663124","#a65634","#401d1f","#21111b"), tonos("#86442a","#c17642","#58271e","#35161b"),
  tonos("#a25a31","#e59b51","#733522","#441e1c"), tonos("#cf7d28","#ffbf51","#96431c","#54231c"),
  tonos("#f1b24e","#ffe786","#cd6a27","#78301d"), tonos("#c64a19","#ff913b","#8b271b","#501721"),
  tonos("#ac9791","#fbe4ce","#766170","#433244"), tonos("#f4e7d8","#fffcec","#c1acac","#796677"),
];

export const TEJIDOS: Record<string,string> = {
  estudio:"#ecd6ad", bosque:"#527346", marino:"#304e91", grana:"#a82345",
  mision:"#155154", radio:"#912e43", honor:"#683c97", graduacion:"#25325d",
  "piernas:estudio-oscuro":"#31354a", "piernas:camino":"#576448", "piernas:camino-arena":"#c6a879",
  "piernas:camino-jacinto":"#425688", "piernas:camino-grana":"#923349",
  "pies:botas-oscuras":"#3d302d", "pies:camino":"#92603c", "pies:camino-arena":"#d2b98a",
};

const INICIAL: Record<string,[string,string,string]> = {
  mateo: ["#393553","#cb9765","#313351"], noemi:["#99384c","#3a314b","#e79827"],
  samuel:["#343450","#6c7592","#f0d6ae"], sara:["#7d2c45","#50435b","#f9e6c6"],
  elias:["#503956","#d9a362","#974d2b"], ines:["#ed992b","#514062","#a75827"],
  david:["#f4dbb5","#443852","#e49823"], ruth:["#812643","#f9d9ac","#f7e1ca"],
  andres:["#393757","#8c613e","#a9612f"], miriam:["#353048","#627599","#f2d9b2"],
  joel:["#7c2f41","#414559","#9f552b"], ester:["#3f3653","#8c2948","#753a24"],
};

export function tintasAlumno(id: string, a: Aspecto) {
  const [chaqueta, pantalon, zapatos] = INICIAL[id];
  return {
    piel: CUTIS[a.piel] ?? CUTIS[3], pelo: CABELLO[a.colorPelo] ?? CABELLO[2],
    iris: tinta(COLORES_OJOS_3D[a.ojos]?.color || "#834422"),
    ropa: tinta(TEJIDOS[a.traje ?? ""] || chaqueta), pantalon: tinta(TEJIDOS[a.piernas] || pantalon),
    zapato: tinta(TEJIDOS[a.pies] || zapatos), uniforme: ["mision","radio","honor","graduacion"].includes(a.traje ?? ""),
  };
}
