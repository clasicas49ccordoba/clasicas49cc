// Dibujos propios de cada prenda, en SVG de 600 × 640. No usan fotos de Positivos.
// C49_prenda(forma, zona, color) devuelve { svg, cx, y, k }: centro y borde superior de la zona de impresión, y píxeles por centímetro.
(() => {
let n = 0;
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const claro = h => { const [r, g, b] = rgb(h); return (r * 299 + g * 587 + b * 114) / 1000; };
window.C49_oscuro = h => claro(h) < 140;
const mezcla = (h, q, a) => '#' + rgb(h).map((v, i) => Math.round(v + (rgb(q)[i] - v) * a).toString(16).padStart(2, '0')).join('');

// Pieza con volumen: color, sombra a los lados, luz en el centro y pliegues suaves
function pieza(d, c, o = {}) {
  const id = 'p' + (++n), osc = claro(c) < 60, s = o.s ?? 1;
  const pl = (o.pl || []).map(p => `<path d="${p}" fill="none" stroke="${osc ? '#fff' : '#000'}" stroke-opacity="${(osc ? .1 : .09) * s}" stroke-width="13" stroke-linecap="round"/>`).join('');
  return `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath><linearGradient id="${id}g"><stop offset="0" stop-color="#000" stop-opacity="${.24 * s}"/><stop offset=".2" stop-color="#000" stop-opacity=".03"/><stop offset=".42" stop-color="#fff" stop-opacity="${osc ? .12 : .14}"/><stop offset=".8" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity="${.26 * s}"/></linearGradient><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <path d="${d}" fill="${osc ? mezcla(c, 'ffffff', .1) : '#' + c}"/><g clip-path="url(#${id}c)"><path d="${d}" fill="url(#${id}g)"/><g filter="url(#${id}f)">${pl}</g></g><path d="${d}" fill="none" stroke="${osc ? '#000' : '#6b675f'}" stroke-opacity="${osc ? .7 : .55}" stroke-width="1.6" stroke-linejoin="round"/>`;
}
const linea = (d, c, w = 1.6, dash = '') => `<path d="${d}" fill="none" stroke="${claro(c) < 60 ? '#fff' : '#000'}" stroke-opacity="${claro(c) < 60 ? .28 : .3}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const cost = (d, c) => linea(d, c, 1.2, '4 3');
const hueco = d => `<path d="${d}" fill="#000" fill-opacity=".42"/>`;
const PL = ['M175 300 Q215 380 190 500', 'M425 300 Q385 380 410 500', 'M168 250 Q210 262 236 240', 'M432 250 Q390 262 364 240', 'M260 480 Q300 440 345 500'];

function camiseta(v, c, o = {}) {
  const w = o.w || 0, m = o.mangas || c, cin = o.cintura || 0, b = 520 - (o.corto || 0);
  if (v === 'l' || v === 'r') { // manga vista de lado
    const d = 'M170 70 Q300 20 430 70 L470 410 Q300 450 130 410 Z';
    const g = pieza(d, m, { pl: ['M200 120 Q240 240 190 390', 'M400 120 Q360 240 410 390'] }) + cost('M133 388 Q300 428 467 388', m) + linea('M170 70 Q300 20 430 70', m, 2);
    return { svg: v === 'r' ? `<g transform="matrix(-1 0 0 1 600 0)">${g}</g>` : g, cx: 300, y: 150, k: 20 };
  }
  const x1 = 150 + w, x2 = 450 - w, mz = o.manga || 0;
  const cuerpo = `M236 82 Q300 ${v === 'b' ? 96 : 104} 364 82 L${440 - w} 110 Q${x2 + 2} 180 ${x2} 250 Q${x2 - cin} 370 ${x2} ${b} Q300 ${b + 12} ${x1} ${b} Q${x1 + cin} 370 ${x1} 250 Q${x1 - 2} 180 ${160 + w} 110 Z`;
  const mi = `M${160 + w} 110 Q112 128 ${88 + mz} 178 L${52 + mz} ${244 - mz} Q84 280 ${122 + mz / 2} ${290 - mz} L${x1} 236 Q${x1 + 4} 160 ${160 + w} 110 Z`;
  const md = `M${440 - w} 110 Q488 128 ${512 - mz} 178 L${548 - mz} ${244 - mz} Q516 280 ${478 - mz / 2} ${290 - mz} L${x2} 236 Q${x2 - 4} 160 ${440 - w} 110 Z`;
  const hondo = v === 'b' ? 104 : o.hondo || 130, cu = o.mangas || c;
  const cuello = v === 'b'
    ? `<path d="M236 82 Q300 104 364 82 L356 76 Q300 92 244 76 Z" fill="${'#' + cu}" stroke="#555" stroke-opacity=".5"/>` + linea('M236 84 Q300 107 364 84', cu)
    : hueco(`M242 80 Q300 94 358 80 Q344 ${hondo} 300 ${hondo} Q256 ${hondo} 242 80 Z`) + `<path d="M236 82 Q250 ${hondo + 14} 300 ${hondo + 14} Q350 ${hondo + 14} 364 82 L354 79 Q342 ${hondo} 300 ${hondo} Q258 ${hondo} 246 79 Z" fill="${claro(cu) < 60 ? mezcla(cu, 'ffffff', .14) : '#' + cu}" stroke="#555" stroke-opacity=".5"/>`;
  return { svg: pieza(mi, m, { pl: ['M110 180 Q130 220 100 270'] }) + pieza(md, m, { pl: ['M490 180 Q470 220 500 270'] }) + pieza(cuerpo, c, { pl: PL }) + cuello
    + cost(`M${58 + mz} ${236 - mz} Q90 270 ${126 + mz / 2} ${280 - mz}`, m) + cost(`M${542 - mz} ${236 - mz} Q510 270 ${474 - mz / 2} ${280 - mz}`, m) + cost(`M${x1 + 1} ${b - 12} Q300 ${b} ${x2 - 1} ${b - 12}`, c),
    cx: 300, y: v === 'b' ? 126 : hondo + 24, k: (300 - 2 * w) / 52 };
}
function tirantes(v, c, o = {}) {
  const w = o.w || 0, h = v === 'b' ? 130 : 168, x1 = 156 + w, x2 = 444 - w;
  const d = `M${222 + w / 2} 70 L${252 + w / 3} 70 Q256 ${h} 300 ${h} Q344 ${h} ${348 - w / 3} 70 L${378 - w / 2} 70 Q376 190 ${x2} 232 Q${x2 - 8 - w} 380 ${x2} 524 Q300 536 ${x1} 524 Q${x1 + 8 + w} 380 ${x1} 232 Q224 190 ${222 + w / 2} 70 Z`;
  return { svg: (v === 'b' ? '' : hueco(`M${252 + w / 3} 72 Q300 104 ${348 - w / 3} 72 Q344 ${h} 300 ${h} Q256 ${h} ${252 + w / 3} 72 Z`)) + pieza(d, c, { pl: PL }) + cost(`M${245 + w / 3} 72 Q250 ${h + 8} 300 ${h + 8} Q350 ${h + 8} ${355 - w / 3} 72`, c) + cost(`M${229 + w / 2} 72 Q232 194 ${x1 + 3} 240 M${371 - w / 2} 72 Q368 194 ${x2 - 3} 240`, c) + cost(`M${x1 + 1} 512 Q300 524 ${x2 - 1} 512`, c), cx: 300, y: h + 16, k: (288 - 2 * w) / 50 };
}
function manguitas(c, w, fin) { // mangas largas con puño
  const p = (a, b2) => pieza(a, c, { pl: [b2] });
  return p(`M${164 + w} 122 Q112 142 98 210 L52 478 Q74 494 104 490 L${152 + w} 270 Z`, 'M120 200 Q130 320 88 470') + p(`M${436 - w} 122 Q488 142 502 210 L548 478 Q526 494 496 490 L${448 - w} 270 Z`, 'M480 200 Q470 320 512 470')
    + pieza('M52 478 Q74 494 104 490 L98 526 Q70 528 46 514 Z', c) + pieza('M548 478 Q526 494 496 490 L502 526 Q530 528 554 514 Z', c);
}
function sudadera(v, c, o = {}) {
  const w = o.w || 0, x1 = 146 + w, x2 = 454 - w;
  const d = `M232 92 Q300 112 368 92 L${436 - w} 122 Q${x2} 200 ${x2} 300 L${x2 - 4} 500 Q300 512 ${x1 + 4} 500 L${x1} 300 Q${x1} 200 ${164 + w} 122 Z`;
  let s = manguitas(c, w) + pieza(d, c, { pl: PL }) + pieza(`M${x1 + 4} 498 Q300 510 ${x2 - 4} 498 L${x2 - 10} 532 Q300 544 ${x1 + 10} 532 Z`, c);
  if (o.capucha) {
    if (v === 'b') return { svg: s + pieza('M206 100 Q196 34 300 22 Q404 34 394 100 Q372 176 300 184 Q228 176 206 100 Z', c, { pl: ['M250 60 Q300 90 350 60', 'M240 130 Q300 170 360 130'] }) + linea('M300 24 Q306 110 300 183', c), cx: 300, y: 200, k: (308 - 2 * w) / 58, max: 292 };
    s += pieza('M210 104 Q196 30 300 20 Q404 30 390 104 Q360 164 300 170 Q240 164 210 104 Z', c) + hueco('M232 96 Q226 48 300 42 Q374 48 368 96 Q340 146 300 150 Q260 146 232 96 Z')
      + linea('M272 160 Q268 210 272 238 M328 160 Q332 206 328 230', c, 4) + pieza(`M206 404 L394 404 L424 492 Q300 502 176 492 Z`, c, { s: .5 }) + cost('M212 412 L388 412', c);
    return { svg: s, cx: 300, y: 184, k: (308 - 2 * w) / 58, max: 216 };
  }
  const h = v === 'b' ? 108 : 124;
  s += (v === 'b' ? '' : hueco('M240 90 Q300 106 360 90 Q344 124 300 124 Q256 124 240 90 Z')) + `<path d="M230 92 Q250 ${h + 16} 300 ${h + 16} Q350 ${h + 16} 370 92 L356 86 Q342 ${h} 300 ${h} Q258 ${h} 244 86 Z" fill="${claro(c) < 60 ? mezcla(c, 'ffffff', .14) : '#' + c}" stroke="#555" stroke-opacity=".5"/>`;
  return { svg: s, cx: 300, y: h + 26, k: (308 - 2 * w) / 58 };
}
function polo(v, c) {
  const r = camiseta(v, c, { hondo: 112 });
  if (v === 'b') { r.svg += pieza('M232 84 Q300 60 368 84 Q352 116 300 118 Q248 116 232 84 Z', c); r.y = 136; return r; }
  r.svg += pieza('M286 118 L314 118 L314 214 L286 214 Z', c, { s: .4 }) + [140, 168, 196].map(y => `<circle cx="300" cy="${y}" r="3.6" fill="#fff" stroke="#777"/>`).join('') + pieza('M238 74 L300 122 L262 150 Q236 118 228 84 Z', c) + pieza('M362 74 L300 122 L338 150 Q364 118 372 84 Z', c);
  r.y = 226; return r;
}
function body(v, c, larga) {
  const m = larga ? pieza('M196 120 Q150 138 134 190 L92 350 L140 366 L198 236 Z', c) + pieza('M404 120 Q450 138 466 190 L508 350 L460 366 L402 236 Z', c) : pieza('M196 120 Q140 134 104 214 L166 252 L198 218 Z', c) + pieza('M404 120 Q460 134 496 214 L434 252 L402 218 Z', c);
  return { svg: m + pieza('M240 100 Q300 118 360 100 L404 120 Q398 260 408 400 Q384 420 352 500 Q300 520 248 500 Q216 420 192 400 Q202 260 196 120 Z', c, { pl: ['M220 260 Q250 340 226 390', 'M380 260 Q350 340 374 390'] }) + hueco('M246 100 Q300 116 354 100 Q340 140 300 140 Q260 140 246 100 Z')
    + linea('M240 101 Q254 152 300 152 Q346 152 360 101', c, 3) + cost('M194 408 Q226 424 256 500 M406 408 Q374 424 344 500', c) + [272, 300, 328].map(x => `<circle cx="${x}" cy="497" r="4" fill="#ddd" stroke="#888"/>`).join(''), cx: 300, y: 166, k: 11.2 };
}
function chaleco(v, c, bata) {
  const g = '#d7dadd', x1 = 158, x2 = 442, fin = bata ? 590 : 520;
  const d = `M236 80 Q300 ${v === 'b' ? 98 : 90} 364 80 L436 112 Q428 190 ${x2} 236 L${x2 + (bata ? 14 : 0)} ${fin} L${x1 - (bata ? 14 : 0)} ${fin} L${x1} 236 Q172 190 164 112 Z`;
  let s = (bata ? manguitas(c, 0) : '') + pieza(d, c, { pl: PL });
  if (!bata) s += [330, 420].map(y => `<rect x="158" y="${y}" width="284" height="30" fill="${g}" stroke="#999"/>`).join('') + (v === 'b' ? '' : `<path d="M204 100 L204 330 M396 100 L396 330" stroke="${g}" stroke-width="0"/>`);
  if (v !== 'b') s += hueco('M262 86 Q300 92 338 86 L300 210 Z') + linea(`M300 208 L300 ${fin}`, c, 2.4) + pieza('M236 80 L262 86 L300 212 L252 170 Z', c) + pieza('M364 80 L338 86 L300 212 L348 170 Z', c) + (bata ? [260, 330, 400, 470].map(y => `<circle cx="308" cy="${y}" r="4" fill="#fff" stroke="#888"/>`).join('') : '');
  else s += linea('M236 82 Q300 108 364 82', c, 2);
  const k = 5.4;
  return { svg: s, cx: v === 'b' ? 300 : v === 'f' ? 372 : 228, y: v === 'b' ? 140 : 226, k: v === 'b' ? k : bata ? 6.4 : 6.8 };
}
function delantal(v, c) {
  return { svg: `<path d="M226 118 Q214 10 300 8 Q386 10 374 118" fill="none" stroke="${claro(c) < 60 ? '#333' : '#' + c}" stroke-width="14"/><path d="M160 300 L70 330 M440 300 L530 330" stroke="${claro(c) < 60 ? '#333' : '#' + c}" stroke-width="12"/>` + pieza('M216 112 L384 112 Q392 220 462 268 L462 600 L138 600 L138 268 Q208 220 216 112 Z', c, { pl: ['M190 330 Q220 440 196 580', 'M410 330 Q380 440 404 580'] }) + cost('M222 120 L378 120', c) + pieza('M196 440 L404 440 L404 540 L196 540 Z', c, { s: .4 }) + linea('M300 440 L300 540', c), cx: 300, y: 150, k: 8.4 };
}
function gorra(v, c, t) {
  const copa = t === 'trucker' && !/^0A0A0A|1B1F3B$/i.test(c) ? 'FFFFFF' : c, plana = t === 'plana';
  const atr = 'M106 372 Q92 120 300 108 Q508 120 494 372 Q300 330 106 372 Z';
  let s = pieza(atr, c, { pl: [] });
  if (t === 'trucker') s += `<defs><pattern id="r${++n}" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#000" fill-opacity=".3"/></pattern></defs><path d="${atr}" fill="url(#r${n})"/>`;
  s += pieza('M156 372 Q140 150 300 116 Q460 150 444 372 Q300 334 156 372 Z', copa, { pl: ['M200 200 Q190 290 200 350', 'M400 200 Q410 290 400 350'], s: .8 }) + (t === 'beisbol' ? linea('M300 116 L300 352', copa) : '') + `<ellipse cx="300" cy="111" rx="13" ry="7" fill="#${c}" stroke="#555"/>`;
  s += pieza(plana ? 'M126 366 Q300 324 474 366 L506 452 Q300 424 94 452 Z' : 'M134 366 Q300 324 466 366 Q520 430 516 486 Q300 408 84 486 Q80 430 134 366 Z', c) + (plana ? cost('M106 440 Q300 410 494 440 M112 426 Q300 396 488 426', c) : cost('M94 470 Q300 394 506 470 M100 452 Q300 380 500 452', c));
  return { svg: s, cx: 300, y: 178, k: 16.4 };
}
function taza(v, c, t) {
  const met = t === 'metal', pan = t === 'panoramica', as = met ? 'FFFFFF' : c, x1 = pan ? 60 : 130, x2 = pan ? 480 : 430, iz = v === 'b' && !pan;
  const asa = `<path d="M${x2 - 4} 210 Q${x2 + 118} 196 ${x2 + 108} 320 Q${x2 + 98} 430 ${x2 - 4} 420" fill="none" stroke="#555" stroke-opacity=".5" stroke-width="35"/><path d="M${x2 - 4} 210 Q${x2 + 118} 196 ${x2 + 108} 320 Q${x2 + 98} 430 ${x2 - 4} 420" fill="none" stroke="${'#' + as}" stroke-width="32"/>`;
  const s = (v === 'l' && !pan ? '' : asa) + pieza(`M${x1} 150 L${x2} 150 L${x2 - 4} 490 Q${(x1 + x2) / 2} 516 ${x1 + 4} 490 Z`, 'FFFFFF') + `<ellipse cx="${(x1 + x2) / 2}" cy="150" rx="${(x2 - x1) / 2}" ry="24" fill="${'#' + as}" stroke="${met ? '#222' : '#777'}" stroke-width="${met ? 8 : 2}"/><ellipse cx="${(x1 + x2) / 2}" cy="154" rx="${(x2 - x1) / 2 - 12}" ry="17" fill="#000" fill-opacity=".2"/>`;
  const cx = (x1 + x2) / 2, dx = v === 'l' && !pan ? 20 : 0;
  return { svg: iz ? `<g transform="matrix(-1 0 0 1 600 0)">${s}</g>` : `<g transform="translate(${dx} 0)">${s}</g>`, cx: iz ? 600 - cx : cx + dx, y: pan ? 208 : 196, k: pan ? 25 : met ? 42 : 33 };
}
const botella = (v, c, g) => ({ svg: `<path d="M330 60 Q420 60 400 150 Q388 186 366 160" fill="none" stroke="#777" stroke-width="7"/>` + pieza('M264 34 L336 34 L336 104 L264 104 Z', '2A2A2A') + pieza(`M268 104 L332 104 Q336 140 ${g ? 392 : 400} 176 Q${g ? 404 : 412} 190 ${g ? 404 : 412} 214 L${g ? 404 : 412} 590 Q300 612 ${g ? 196 : 188} 590 L${g ? 196 : 188} 214 Q${g ? 196 : 188} 190 ${g ? 208 : 200} 176 Q264 140 268 104 Z`, 'FFFFFF', { s: 1.3 }), cx: 300, y: 250, k: g ? 36 : 36 });
const tote = (v, c) => ({ svg: ['M206 178 Q206 20 300 20 Q394 20 394 178'].map(d => `<path d="${d}" fill="none" stroke="#555" stroke-opacity=".5" stroke-width="23"/><path d="${d}" fill="none" stroke="${claro(c) < 60 ? '#2b2b2b' : '#' + c}" stroke-width="20"/>`).join('') + pieza('M112 170 L488 170 L496 606 Q300 616 104 606 Z', c, { pl: ['M150 230 Q180 380 150 580', 'M450 230 Q420 380 450 580'] }) + cost('M113 188 L487 188', c), cx: 300, y: 216, k: 11 });
const cuerdas = (v, c) => ({ svg: '<path d="M140 110 Q60 330 116 590 M460 110 Q540 330 484 590" fill="none" stroke="#222" stroke-width="9"/>' + pieza('M132 100 Q300 128 468 100 L486 600 L114 600 Z', c, { pl: ['M190 110 Q200 180 180 240', 'M300 124 Q300 180 306 230', 'M410 110 Q400 180 420 240'] }) + '<path d="M114 540 L176 600 L114 600 Z M486 540 L424 600 L486 600 Z" fill="#222"/>', cx: 300, y: 190, k: 12 });
const cojin = () => ({ svg: pieza('M70 90 Q300 116 530 90 Q506 320 530 560 Q300 534 70 560 Q94 320 70 90 Z', 'FFFFFF', { pl: ['M110 130 Q170 180 190 240', 'M490 130 Q430 180 410 240', 'M110 520 Q170 470 190 420', 'M490 520 Q430 470 410 420'] }), cx: 300, y: 143, k: 12.8 });
const raton = (v, c) => ({ svg: pieza('M66 120 Q40 120 40 146 L40 494 Q40 520 66 520 L534 520 Q560 520 560 494 L560 146 Q560 120 534 120 Z', c === 'FFFFFE' ? 'F4F1EA' : 'FFFFFF', { s: .4 }) + (c === 'FFFFFE' ? cost('M60 138 L540 138 L540 502 L60 502 Z', 'FFFFFF') : ''), cx: 300, y: 126, k: 21.3 });
const libreta = (v, c) => ({ svg: pieza('M130 44 L456 44 Q476 44 476 64 L476 586 Q476 606 456 606 L130 606 Z', c) + linea('M156 44 L156 606', c, 2) + `<path d="M438 44 L438 606" stroke="${claro(c) < 60 ? '#444' : '#000'}" stroke-opacity=".55" stroke-width="7"/><path d="M200 606 L200 636 L208 628 L216 636 L216 606 Z" fill="#${c}" stroke="#555"/>`, cx: 297, y: 70, k: 22 });
function mochila(v, c, t) {
  if (t === 'guarderia') { const co = /^F4/i.test(c);
    return { svg: (co ? pieza('M196 170 Q150 20 200 16 Q246 20 250 160 Z', c) + pieza('M404 170 Q450 20 400 16 Q354 20 350 160 Z', c) : '<circle cx="180" cy="126" r="48" fill="#1c1c1c"/><circle cx="420" cy="126" r="48" fill="#1c1c1c"/>') + pieza('M130 580 L130 290 Q130 110 300 110 Q470 110 470 290 L470 580 Q300 600 130 580 Z', c)
      + (co ? '' : '<ellipse cx="232" cy="260" rx="36" ry="42" fill="#1c1c1c"/><ellipse cx="368" cy="260" rx="36" ry="42" fill="#1c1c1c"/>') + '<circle cx="236" cy="262" r="13" fill="#fff"/><circle cx="364" cy="262" r="13" fill="#fff"/><circle cx="238" cy="264" r="8" fill="#111"/><circle cx="362" cy="264" r="8" fill="#111"/><ellipse cx="300" cy="306" rx="13" ry="9" fill="#111"/>' + pieza('M158 372 L442 372 L442 556 Q300 572 158 556 Z', co ? 'E9A9BA' : '1c1c1c', { s: .5 }), cx: 300, y: 402, k: 18 }; }
  const esc = t === 'escolar';
  return { svg: '<path d="M254 60 Q254 18 300 18 Q346 18 346 60" fill="none" stroke="#222" stroke-width="13"/>' + pieza('M112 590 L112 226 Q112 50 300 50 Q488 50 488 226 L488 590 Q300 606 112 590 Z', c, { pl: ['M150 220 Q170 300 150 360', 'M450 220 Q430 300 450 360'] }) + linea('M140 250 Q140 92 300 92 Q460 92 460 250', c, 4) + pieza(esc ? 'M138 360 Q300 344 462 360 L462 566 Q300 582 138 566 Z' : 'M150 196 Q300 178 450 196 L450 572 Q300 586 150 572 Z', c, { s: .6 }) + linea(esc ? 'M152 384 Q300 368 448 384' : 'M164 214 Q300 198 436 214', c, 4), cx: 300, y: esc ? 398 : 232, k: esc ? 14 : 13 };
}
const estuche = (v, c) => ({ svg: '<path d="M526 300 Q570 300 566 350" fill="none" stroke="#222" stroke-width="11"/>' + pieza('M92 220 L508 220 Q548 220 548 262 L548 392 Q548 434 508 434 L92 434 Q52 434 52 392 L52 262 Q52 220 92 220 Z', c) + linea('M62 252 L538 252', c, 5), cx: 300, y: 276, k: 21 });

const F = {
  camiseta: camiseta, tecnica: (v, c) => camiseta(v, c, { w: 6 }), mujer: (v, c) => camiseta(v, c, { w: 26, cintura: 24, manga: 14, hondo: 138, corto: 14 }), escote: (v, c) => camiseta(v, c, { w: 26, cintura: 24, manga: 14, hondo: 160, corto: 0 }),
  bicolor: (v, c) => camiseta(v, 'FFFFFF', { mangas: c }), nino: (v, c) => { const r = camiseta(v, c, { corto: 30 }); r.k = 7.4; return r; }, tirantes: tirantes, tirantesm: (v, c) => tirantes(v, c, { w: 22 }), polo, body: (v, c) => body(v, c, c === 'FCFCFC'),
  sudadera: sudadera, sudaderam: (v, c) => sudadera(v, c, { w: 14 }), capucha: (v, c) => sudadera(v, c, { capucha: 1 }), capucham: (v, c) => sudadera(v, c, { capucha: 1, w: 14 }),
  chaleco: (v, c) => chaleco(v, c), bata: (v, c) => chaleco(v, c, 1), delantal, trucker: (v, c) => gorra(v, c, 'trucker'), beisbol: (v, c) => gorra(v, c, 'beisbol'), plana: (v, c) => gorra(v, c, 'plana'),
  taza: (v, c) => taza(v, c), metal: (v, c) => taza(v, c, 'metal'), panoramica: (v, c) => taza(v, c, 'panoramica'), botella: (v, c) => botella(v, c), botellag: (v, c) => botella(v, c, 1), tote, cuerdas, cojin, raton, libreta,
  mochila: (v, c) => mochila(v, c), escolar: (v, c) => mochila(v, c, 'escolar'), guarderia: (v, c) => mochila(v, c, 'guarderia'), estuche };

window.C49_prenda = (forma, zona, color, nombre = '') => {
  let r;
  if (/^Bicolor/.test(nombre)) r = camiseta(zona, 'FFFFFF', { mangas: color === '000000' ? '000000' : color });
  else r = F[forma](zona, color);
  return { ...r, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 640">${r.svg}</svg>` };
};
})();
