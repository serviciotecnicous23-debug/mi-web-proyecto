/**
 * Los cinco lugares de «Atrapa el fuego», en el orden de LUGARES (shared/arcade/fuego.ts). Cada uno tiene dos pinturas, con todas sus
 * luces encendidas: la escena las apaga y las va devolviendo lámpara por lámpara. Por eso hace falta saber dónde está cada una.
 */
import type { NombreGente } from "../templo/three/gente";

/** Las pinturas: accion/fu-<id>-alto.webp y -ancho.webp. */
export const MIDE = { alto: [896, 1600], ancho: [1600, 896] } as const;
export type Orilla = keyof typeof MIDE;
export type Punto = [number, number];
type Cuadro = { /** Las 18 luces, de cerca a lejos, a un lado y al otro. */ luces: Punto[]; /** Donde pasa lo grande al encenderlo todo. */ gloria: Punto };
export type Lugar = { id: string; /** Quién lleva la lámpara en este lugar. */ quien: NombreGente; alto: Cuadro; ancho: Cuadro; /** Cuánto alumbra la pintura ya encendida. */ fuerza: number };

/** Van en milésimas del ancho y del alto de la pintura, contando desde arriba a la izquierda. */
const p = (s: string): Punto[] => s.split(" ").map((x) => x.split(",").map((n) => Number(n) / 1000) as Punto);
const cuadro = (luces: string, gloria: string): Cuadro => ({ luces: p(luces), gloria: p(gloria)[0] });

export const LUGARES_3D: Lugar[] = [
  {
    id: "jerusalen", quien: "nina", fuerza: 1.12,
    alto: cuadro("185,718 795,692 62,570 935,575 210,600 848,575 275,657 755,610 290,605 673,665 365,690 652,693 350,612 710,622 383,650 635,645 430,592 618,605", "500,420"),
    ancho: cuadro("172,640 733,604 118,560 838,560 364,698 618,690 190,500 895,560 283,612 670,612 300,545 757,585 328,604 643,610 385,632 593,624 432,645 558,638", "505,400"),
  },
  {
    id: "camino", quien: "nino", fuerza: 1.1,
    alto: cuadro("130,768 806,725 227,722 720,652 130,680 892,670 208,605 812,600 298,670 678,625 328,645 655,597 300,590 710,575 375,598 633,585 400,570 622,560", "503,508"),
    ancho: cuadro("190,838 826,836 170,700 850,700 254,785 742,826 311,770 705,780 272,690 745,685 354,735 660,755 345,655 680,655 380,705 638,726 405,680 605,698", "502,615"),
  },
  {
    id: "templo", quien: "levita", fuerza: 1.05,
    alto: cuadro("122,695 882,690 286,638 738,636 190,657 832,662 65,625 944,530 370,580 655,590 285,480 724,480 370,400 640,400 285,385 724,385 505,450 505,330", "505,575"),
    ancho: cuadro("148,672 829,668 60,665 951,660 215,690 760,690 256,692 720,690 365,670 634,670 327,520 668,520 400,520 600,520 335,370 668,370 410,290 595,290", "502,620"),
  },
  {
    id: "carmelo", quien: "hombre1", fuerza: 1.5,
    alto: cuadro("203,676 940,652 133,640 825,676 290,635 738,625 230,625 970,598 175,550 866,613 60,552 912,540 320,566 750,565 232,520 790,520 172,440 872,448", "515,585"),
    ancho: cuadro("226,808 783,798 290,755 690,736 326,733 813,732 230,722 657,692 361,690 911,628 133,630 936,552 102,572 727,582 192,492 886,495 123,342 833,452", "518,620"),
  },
  {
    id: "aposento", quien: "moza", fuerza: 1.1,
    alto: cuadro("70,815 952,803 40,752 955,686 190,745 858,708 75,725 950,610 217,715 824,682 281,683 960,540 195,663 772,668 287,635 808,590 225,625 738,630", "590,475"),
    ancho: cuadro("112,775 966,882 36,806 930,765 155,712 838,788 222,682 828,722 304,635 934,620 332,648 770,667 381,663 708,638 262,548 899,470 260,488 635,645", "560,425"),
  },
];
