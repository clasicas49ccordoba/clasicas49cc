// Fotos de cada prenda en img/prendas, de 900 × 960, hechas para la web. No usan fotos de Positivos.
// C49_prenda(forma, zona, color, nombre) devuelve { img, cx, y, k }: la foto, el centro y el borde superior
// de la zona de impresión y los píxeles por centímetro, medidos en un lienzo de 600 × 640.
(() => {
const F = {
  camiseta: { f: [300, 122, 5.05], b: [300, 92, 5.05], l: [300, 285, 10.2], r: [300, 285, 10.2] },
  tecnica: { f: [300, 122, 5.05], b: [300, 92, 5.05], l: [300, 285, 10.2], r: [300, 285, 10.2] },
  bicolor: { f: [300, 122, 5.05], b: [300, 92, 5.05], l: [300, 285, 10.2], r: [300, 285, 10.2] },
  mujer: { f: [300, 112, 4.9], b: [300, 84, 4.9] },
  escote: { f: [300, 175, 5.6], b: [300, 84, 4.9] },
  nino: { f: [300, 130, 6], b: [300, 108, 6] },
  tirantes: { f: [300, 150, 5], b: [300, 120, 5] },
  tirantesm: { f: [300, 148, 4.9], b: [300, 120, 4.9] },
  polo: { f: [300, 232, 5.4], b: [300, 130, 5.4] },
  body: { f: [300, 140, 9] },
  sudadera: { f: [300, 125, 5], b: [300, 110, 5] },
  sudaderam: { f: [300, 125, 4.7], b: [300, 110, 4.7] },
  capucha: { f: [300, 190, 5], b: [300, 205, 5] },
  capucham: { f: [300, 190, 4.7], b: [300, 205, 4.7] },
  chaleco: { f: [350, 284, 5.6], b: [300, 120, 5.6], l: [250, 284, 5.6] },
  bata: { f: [362, 190, 5.6], b: [300, 120, 5.6], l: [238, 190, 5.6] },
  delantal: { f: [300, 190, 7] },
  trucker: { f: [300, 160, 17] },
  beisbol: { f: [300, 160, 17] },
  plana: { f: [300, 160, 17] },
  taza: { f: [267, 200, 32], b: [333, 200, 32], l: [300, 200, 32] },
  metal: { f: [253, 200, 40], b: [347, 200, 40], l: [253, 200, 40] },
  panoramica: { f: [300, 398, 26] },
  botella: { f: [300, 230, 22], b: [300, 230, 22] },
  botellag: { f: [300, 230, 20], b: [300, 230, 20] },
  tote: { f: [300, 285, 8.1], b: [300, 285, 8.1] },
  cuerdas: { f: [300, 170, 11], b: [300, 170, 11] },
  mochila: { f: [300, 290, 10.5] },
  escolar: { f: [300, 390, 10] },
  guarderia: { f: [300, 400, 16] },
  estuche: { f: [300, 285, 20] },
  cojin: { f: [300, 150, 12.5], b: [300, 150, 12.5] },
  raton: { f: [300, 126, 21.3] },
  libreta: { f: [285, 130, 27] } };
// Formas que comparten foto con otra
const IGUAL = { tecnica: 'camiseta', botellag: 'botella' };
const claro = h => { const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); return (r * 299 + g * 587 + b * 114) / 1000; };
window.C49_oscuro = h => claro(h) < 140;
window.C49_prenda = (forma, zona, color, nombre = '') => {
  if (/^Bicolor/.test(nombre)) forma = 'bicolor';
  const [cx, y, k] = F[forma][zona];
  return { img: `img/prendas/${IGUAL[forma] || forma}_${zona}_${color.toUpperCase()}.webp`, cx, y, k };
};
})();
