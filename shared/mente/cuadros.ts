/**
 * Los dibujos de «Mosaicos», cuadrito por cuadrito: cada letra es un color (`COLORES`) y el punto, un hueco. Todos se resuelven
 * con las cuentas de los lados, sin adivinar (lo vigila shared/mente.test.ts). Para agregar uno, basta con escribirlo aquí.
 */
import type { NivelBot } from "../mesa";

export const COLORES: Record<string, string> = {
  r: "#c0392b", o: "#e67e22", y: "#f0b429", Y: "#b8841a", g: "#4aa35a", G: "#1f6b38", b: "#2f7fd1", B: "#1d4e89", c: "#8fd0f0", w: "#f7f3e8", s: "#a3abb5", S: "#68727d", k: "#2b2019", n: "#8a5a33", N: "#cfa470", p: "#7d4bb0", P: "#f0a3b8", f: "#f2d9ae",
};
export type Cuadro = { id: string; nivel: NivelBot; nombre: string; ref: string; f: string[] };
export const cuadrosDe = (nivel: NivelBot) => CUADROS.filter((q) => q.nivel === nivel);
/** Cada fila, separada con «|». */
const DIBUJOS: (Omit<Cuadro, "f"> & { f: string })[] = [
  { id: "pez", nivel: "facil", nombre: "El pez", ref: "Mateo 17:27", f: "...bbbb...|.bbccccb.b|bbkcccccbb|bcccccccbb|bbcccccbbb|.bbccccb.b|...bbbb..." },
  { id: "corazon", nivel: "facil", nombre: "El corazón", ref: "Proverbios 4:23", f: ".rr...rr.|rPPr.rrrr|rPrrrrrrr|rrrrrrrrr|rrrrrrrrr|.rrrrrrr.|..rrrrr..|...rrr...|....r...." },
  { id: "corona", nivel: "facil", nombre: "La corona", ref: "2 Timoteo 4:8", f: "y...y...y|r..yry..r|yy.yyy.yy|yyyyyyyyy|ybyyryyby|yyyyyyyyy|YYYYYYYYY" },
  { id: "copa", nivel: "facil", nombre: "La copa", ref: "Salmos 23:5", f: "YYYYYYYYY|yrrrrrrry|yrrrrrrry|yyrrrrryy|.yyyyyyy.|..yyyyy..|...yyy...|....Y....|...yyy...|.YYYYYYY." },
  { id: "llave", nivel: "facil", nombre: "La llave", ref: "Isaías 22:22", f: "..yyyy....|.yy..yy...|.y....y...|.yy..yy...|..yyyy....|...yy.....|...yyyy...|...yy.....|...yyyyy..|...yy....." },
  { id: "luna", nivel: "facil", nombre: "La luna", ref: "Génesis 1:16", f: "...yyyyy..|..yyyyy...|.yyyy.....|yyyy......|yyyy......|yyyy......|yyyyy.....|.yyyyyy.yy|..yyyyyyy.|...yyyyy.." },
  { id: "pan", nivel: "facil", nombre: "El pan", ref: "Juan 6:35", f: "...nnnn...|.nnNNNNnn.|nNNnNNnNNn|nNnNNnNNNn|nNNNNNNNNn|nnNNNNNNnn|.nnnnnnnn." },
  { id: "nube", nivel: "facil", nombre: "La nube", ref: "Éxodo 13:21", f: "....www...|..wwwwww..|.wwwwwwwww|wwwwwwwwww|.wwwwwwww.|..b..b..b.|.b..b..b.." },
  { id: "cantaro", nivel: "facil", nombre: "El cántaro", ref: "Juan 4:28", f: "..nnnnn..|...nnn...|..nNNNn.n|.nNNNNNnn|nNNNNNNNn|nrrrrrrrn|nNNNNNNNn|.nNNNNNn.|..nNNNn..|...nnn..." },
  { id: "casa", nivel: "facil", nombre: "La casa sobre la roca", ref: "Mateo 7:24", f: "...rrrrr..|..rrrrrrr.|.rrrrrrrrr|..NNNNNNN.|..NkNNNkN.|..NNNNNNN.|..NNNkNNN.|..NNNkNNN.|ssssssssss|sSSssSSsSs" },
  { id: "arbol", nivel: "facil", nombre: "El árbol junto al río", ref: "Salmos 1:3", f: "...ggg...|..ggggg..|.ggrgggg.|ggggggrgg|ggrgggggg|.gggggrg.|...nnn...|....n....|...nnn...|bbbbbbbbb" },
  { id: "hoja", nivel: "facil", nombre: "La hoja de olivo", ref: "Génesis 8:11", f: "......ggg|...ggggGg|..gggGGgg|.gggGgggg|.ggGgggg.|ggGggggg.|gGggggg..|Gggggg...|nggg.....|n........" },
  { id: "paloma", nivel: "normal", nombre: "La paloma del arca", ref: "Génesis 8:11", f: "...........ww|..ww......www|..www....wwww|..wwww..wwww.|...wwwwwwww..|g...wwwwwww..|gg.wwwwwww...|.gwkwwwwwwww.|..oowwwwwwwww|.....wwwww.ww|......www...." },
  { id: "arca", nivel: "normal", nombre: "El arca de Noé", ref: "Génesis 7:18", f: ".....nnn....|....nnnnn...|...nNkNkNn..|...nNNNNNn..|.nnnnnnnnnn.|nNNNNNNNNNNn|nnnnnnnnnnnn|.nNNNNNNNNn.|..nnnnnnnn..|bbbbbbbbbbbb|.bb..bb..bb." },
  { id: "arpa", nivel: "normal", nombre: "El arpa de David", ref: "1 Samuel 16:23", f: "yy.......y|yyyy...yyy|y..yyyyyyy|y..w.w..yy|y..w.w.yy.|yy.w.w.yy.|.y.w.wyy..|.yyw.wyy..|..yywyy...|...yyyy...|....yyyy.." },
  { id: "oveja", nivel: "normal", nombre: "La oveja", ref: "Lucas 15:6", f: "...www.www...|.wwwwwwwwww..|wwwwwwwwkkkk.|wwwwwwwwkwkkk|wwwwwwwwkkkkk|wwwwwwwwwkk..|.wwwwwwwww...|..kk...kk....|..kk...kk....|ggggggggggggg" },
  { id: "uvas", nivel: "normal", nombre: "El racimo de Escol", ref: "Números 13:23", f: ".....nn....|..gg.n.ggg.|.gggnnggGgg|.ggG.pggggg|..gpppppgg.|..ppppppp..|.pppPpppPp.|..ppppppp..|...pPppp...|....ppp....|....pp.....|.....p....." },
  { id: "candelero", nivel: "normal", nombre: "El candelero de oro", ref: "Éxodo 25:31", f: "o.o.o.o.o.o.o|y.y.y.y.y.y.y|y.y.y.y.y.y.y|y.y.yyyyy.y.y|y.yy..y..yy.y|y..yyyyyyy..y|yy....y....yy|.yyyyyyyyyyy.|......y......|......y......|....yyyyy....|...YYYYYYY..." },
  { id: "arcoiris", nivel: "normal", nombre: "El arco en las nubes", ref: "Génesis 9:13", f: "....rrrrr....|..rrrrrrrrr..|.rrooooooorr.|.rooyyyyyoor.|rrooyyyyyoorr|rooyyg.gyyoor|rooyg...gyoor|wwwyg...gywww|wwwww...wwwww|.www.....www." },
  { id: "zarza", nivel: "normal", nombre: "La zarza que ardía", ref: "Éxodo 3:2", f: ".....o......|..o.oo...o..|..ooory.oo..|.oorrooroo..|.oryggyrooo.|oorgygggryoo|orgggyggggro|.orgyggygro.|..oggggggo..|....gnng....|.....nn.....|NNNNNNNNNNNN" },
  { id: "rollo", nivel: "normal", nombre: "El rollo", ref: "Lucas 4:17", f: "nn........nn|nnffffffffnn|nnfkkkkkffnn|nnffffffffnn|nnfkkkkkkfnn|nnffffffffnn|nnfkkkkfffnn|nnffffffffnn|nnfkkkkkkfnn|nnffffffffnn|nn........nn" },
  { id: "torre", nivel: "normal", nombre: "La torre de Babel", ref: "Génesis 11:4", f: "....nnnn....|....nkkn....|....nnnn....|..NNNNNNNN..|..NkNNkNNk..|..NNNNNNNN..|.nnnnnnnnnn.|.nknnknnknn.|.nnnnnnnnnn.|NNNNNNNNNNNN|NkNNNkkNNNkN|NNNNNkkNNNNN" },
  { id: "palmera", nivel: "normal", nombre: "La palmera de Débora", ref: "Jueces 4:5", f: "...gg..gg...|ggggggggggg.|gggggGGggggg|gg..gnng..gg|g..ggnngg..g|...gg.nn.g..|......nn....|.....nn.....|....nn......|....nn......|...nnnn.....|NNNNNNNNNNNN" },
  { id: "trompeta", nivel: "normal", nombre: "El cuerno de carnero", ref: "Josué 6:5", f: "..........yy.|.........yyyy|........NNyyy|.......NNNNyy|......NNNNNNy|yy...NNNNNNN.|yyNNNNNNNNN..|.NNNNNNNNN...|..NNNNNNN....|...NNNN......" },
  { id: "camello", nivel: "normal", nombre: "El camello", ref: "Génesis 24:64", f: "..........NN.|...NN....NkNN|..NNNN...NNNN|.NNNNNNN.NN..|.NNNNNNNNNN..|NNNNNNNNNNN..|N.NNNNNNNN...|..NN...NNN...|..N.....NN...|..N.....N....|..N.....N....|.nn....nn...." },
  { id: "leon", nivel: "dificil", nombre: "El león", ref: "Daniel 6:22", f: "....nnnnnnn....|..nnnNNNNNnnn..|.nnNNNNNNNNNnn.|.nnNffNNNffNnn.|nnNNNNNNNNNNNnn|nnNkkNNNNNkkNnn|nnNkkNNNNNkkNnn|nnNNNNNNNNNNNnn|nnNNNfkkkfNNNnn|nnNNffkkkffNNnn|.nnNfffkfffNnn.|.nnNNfkfkfNNnn.|..nnNNfffNNnn..|...nnnNNNnnn...|.....nnnnn....." },
  { id: "ballena", nivel: "dificil", nombre: "El gran pez de Jonás", ref: "Jonás 1:17", f: "..............b|.............bb|...bbbbbb...bbb|..bbbbbbbbb.bbb|.bbbbbbbbbbbbb.|bbwkbbbbbbbbbb.|bbkkbbbbbbbbb..|bbbbbbBBbbbbbb.|.wwwwbbBBbb.bbb|bbbwwwbBBb...bb|.bwwwwwbb.....b|...wwwww.......|c...cc....cc..c|ccccccccccccccc" },
  { id: "gallo", nivel: "dificil", nombre: "El gallo", ref: "Marcos 14:72", f: "...rrr.........|..rrrr.......g.|..rrrr.....ggg.|.yykrr....ggGg.|yyyrrr...gGGgg.|...rrro..gGgg..|...rroo.ggGgg..|..rrooooogGg...|..rooooooooo...|..roooooooo....|...oooooooo....|....ooooo......|.....oooo......|.....y..y......|....yy.yy......" },
  { id: "asno", nivel: "dificil", nombre: "El asna de Balaam", ref: "Números 22:28", f: ".ss.ss.........|.sPsPs.........|.ssssss........|.sskssS........|ssssssSS.......|wwsss.sSSsssss.|wwss..sssssssss|......sssssssss|......sssssssss|......sssssss.s|......ss...ss.s|......ss...ss.S|......ss...ss..|......ss...ss..|.....SS...SS..." },
  { id: "templo", nivel: "dificil", nombre: "El templo de Salomón", ref: "1 Reyes 6:38", f: ".....YYYYY.....|.....yyyyy.....|YYYYYYYYYYYYYYY|yyyyyyyyyyyyyyy|.fffff...fffff.|.fsff.kkk.ffsf.|.ffff.kkk.ffff.|.yff.ykkky.ffy.|.yff.ykkky.ffy.|.yff.ykkky.ffy.|.yff.ykkky.ffy.|.sss.sssss.sss.|...sssssssss...|.sssssssssssss.|sssssssssssssss" },
  { id: "aguila", nivel: "dificil", nombre: "El águila", ref: "Isaías 40:31", f: "n.............n|nn...........nn|nnn...www...nnn|nnnn.wwwww.nnnn|nnnnnwkwkwnnnnn|.nnnnwwowwnnnn.|.nnnnnwownnnnn.|..nnnnnwnnnnn..|...nnnnnnnnn...|....nnnnnnn....|.....nnnnn.....|.....yn.ny.....|....yy...yy....|.....wwwww.....|....www.www...." },
  { id: "granada", nivel: "dificil", nombre: "La granada", ref: "Éxodo 28:33", f: ".....r.r.r.....|.....rrrrr.....|......rrr......|....rrrrrrr....|..rrrrrrrrrrr..|.rrrrrPPPPrrrr.|.rrrPPrPrPPrrr.|rrrPrPPrPPrPrrr|rrrPPrPPrPPPrrr|rrrPrPPrPPrPrrr|.rrPPPrPPrPPrr.|.rrrPrPPrPPrrr.|..rrrPPPPPrrr..|...rrrrrrrrr...|.....rrrrr....." },
  { id: "tablas", nivel: "dificil", nombre: "Las tablas de la ley", ref: "Éxodo 31:18", f: "..ssss...ssss..|.ssssss.ssssss.|sssssssssssssss|sSSSSss.sSSSSss|sssssss.sssssss|sSSSsss.sSSssss|sssssss.sssssss|sSSSSss.sSSSsss|sssssss.sssssss|sSSssss.sSSSSss|sssssss.sssssss" },
  { id: "pozo", nivel: "dificil", nombre: "El pozo de Jacob", ref: "Juan 4:6", f: "...rrrrrrrrr...|..rrrrrrrrrrr..|.rrrrrrrrrrrrr.|..n....N....n..|..n....N....n..|..n...nnn...n..|..n...nnn...n..|..n.........n..|.sssssssssssss.|sSssSsssSssSsss|sssssssssssssss|ssSsssSsssSssSs|sssssssssssssss|.sSssSsssSssSs." },
  { id: "canasta", nivel: "dificil", nombre: "Cinco panes y dos peces", ref: "Juan 6:9", f: ".....nnn...nnn.|...nnNNNnnNNNnn|..nNNNNNnNNNNNn|.bbbb.nnnnnnnnn|bkbbbb.bb..nnn.|bbbbbbbb.nNNNNn|.bbbb..bbnnnnnn|nnnnnnnnnnnnnnn|nNnNnNnNnNnNnNn|.nNnNnNnNnNnNn.|.nnnnnnnnnnnnn.|.nNnNnNnNnNnNn.|..nnnnnnnnnnn.." },
  { id: "tienda", nivel: "dificil", nombre: "La tienda de Abraham", ref: "Génesis 18:1", f: ".......n.......|......nNn......|.....nNNNn.....|.....NNrNN.....|....NNrrrNN....|...NNNrrrNNN...|..NNNrrkrrNNN..|..NNNrkkkrNNN..|.NNNrrkkkrrNNN.|NNNNrkkkkkrNNNN|n..NrkkkkkrN..n|n....kkkkk....n|yyyyyyyyyyyyyyy" },
  { id: "sinai", nivel: "dificil", nombre: "El monte Sinaí", ref: "Éxodo 19:18", f: "...ssss..sss...|..sssssssssss..|.sssssssssssss.|..ss.sooos.ss..|.....oryro.....|....nnoyonn....|....nnnonnn....|...nnNnnnNnn...|..nnNNnnnNNnn..|..nNNnnnnnNNn..|.nnNnnnNnnnNnn.|nnNNnnNNNnnNNnn|nnnnnnnnnnnnnnn" },
  { id: "serpiente", nivel: "dificil", nombre: "La serpiente", ref: "Mateo 10:16", f: "..........ggg..|.........gkgkg.|.........ggggg.|..........grg..|...ggggg..grg..|..gyyyyyg.gg...|.gyygggyyggg...|.gyg...gyyg....|.gyyg...ggg....|..gyygg........|...ggyyggggg...|.....ggyyyyygg.|.gg....gggyyyg.|..ggggggggyyyg.|....ggggggggg.." },
];
export const CUADROS: Cuadro[] = DIBUJOS.map((q) => ({ ...q, f: q.f.split("|") }));
