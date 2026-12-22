// Temas de temporada. El administrador elige uno en «Tema»; en automático cada uno sale en sus fechas.
// Ver la web sin adornos (vídeos, capturas): ?tema=no (o ?navidad=no). Probar uno: ?tema=feria. Volver a lo normal: ?tema=si
(() => {
const $ = s => document.querySelector(s);
const TEMAS = {
  navidad: { n:'Navidad', f:'Del 1 al 30 de diciembre', h:'Felices fiestas', p:'Que los Reyes te traigan piezas originales y que arranque a la primera.', a:'Vespino GL rojo con gorro de Papá Noel y un saco de regalos en el asiento', cae:'nieve', moto:'img/navidad/vespino.webp' },
  nuevo: { n:'Año Nuevo', f:'31 de diciembre y 1 de enero', h:'Feliz año', p:'Doce uvas, bujía nueva y a rodar.', a:'Vespino GL rojo con una cubitera, una botella de cava y las uvas en el asiento', cae:'confeti' },
  reyes: { n:'Reyes Magos', f:'Del 2 al 6 de enero', h:'Felices Reyes', p:'Deja las botas al lado de la moto, a ver si este año cae un carburador nuevo.', a:'Vespino GL rojo con una corona, regalos y un roscón de Reyes en el asiento', cae:'caramelos' },
  santa: { n:'Semana Santa', f:'Del Domingo de Ramos al de Resurrección', h:'Semana Santa', p:'Si te cruzas con una procesión, para el motor y déjala pasar. Mira los cortes de calle antes de salir.', a:'Vespino GL rojo con una palma y un farol encendido en el asiento' },
  cruces: { n:'Cruces de Mayo', f:'Del 28 de abril al 4 de mayo', h:'Cruces de Mayo', p:'Córdoba llena de flores y el tiempo perfecto para sacar la moto.', a:'Vespino GL rojo con una cruz de claveles rojos y una guirnalda de flores', cae:'petalos' },
  feria: { n:'Feria', f:'Del 20 al 31 de mayo', h:'¡Feliz feria!', p:'Al real, andando. La moto se queda en casa y así brindas tranquilo.', a:'Vespino GL rojo con sombrero cordobés, farolillos y una guitarra en el asiento', cae:'confeti' },
  verano: { n:'Verano', f:'Del 21 de junio al 15 de septiembre', h:'Buen verano', p:'Sal temprano, lleva agua y dale un descanso al motor en las cuestas.', a:'Vespino GL rojo con sombrilla, nevera y sombrero de paja' },
  halloween: { n:'Halloween', f:'Del 24 de octubre al 1 de noviembre', h:'Halloween', p:'Que el único susto sea que no arranque. Para eso está Mecánica.', a:'Vespino GL rojo con sombrero de bruja y una calabaza encendida en el asiento', cae:'hojas' }
};
function pascua(y){ const a = y % 19, b = y / 100 | 0, c = y % 100, d = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - d - c % 4) % 7, m = (a + 11 * d + 22 * e) / 451 | 0, n = d + e - 7 * m + 114; return new Date(y, (n / 31 | 0) - 1, n % 31 + 1); }
function deFecha(h = new Date()){
  const n = (h.getMonth() + 1) * 100 + h.getDate(), dias = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - pascua(h.getFullYear())) / 864e5);
  if (n === 1231 || n === 101) return 'nuevo';
  if (n >= 1201) return 'navidad';
  if (n <= 106) return 'reyes';
  if (dias >= -7 && dias <= 0) return 'santa';
  if (n >= 428 && n <= 504) return 'cruces';
  if (n >= 520 && n <= 531) return 'feria';
  if (n >= 621 && n <= 915) return 'verano';
  if (n >= 1024 && n <= 1101) return 'halloween';
  return null;
}
const caja = (t, k, v) => { try { return v === undefined ? t.getItem(k) : v === null ? t.removeItem(k) : t.setItem(k, v); } catch { return null; } };
const q = new URLSearchParams(location.search), pide = q.get('tema') || q.get('navidad');
if (pide === 'no' || TEMAS[pide]) caja(sessionStorage, 'c49_tema', pide); else if (pide === 'si') { caja(sessionStorage, 'c49_tema', null); caja(localStorage, 'c49_sin_tema', null); }

if (!caja(sessionStorage, 'c49_tema') && caja(sessionStorage, 'c49_navidad') === 'no') caja(sessionStorage, 'c49_tema', 'no');
caja(sessionStorage, 'c49_navidad', null);

let elegido = 'auto', prueba, puesto = null, piezas = [], raf = 0;
// Lo que pide la dirección vale para esta pestaña. Al administrador solo se le aplica en la misma página, para que vea la web como los demás.
const deSesion = () => window.C49_ADMIN && !pide ? null : caja(sessionStorage, 'c49_tema');
const deWeb = () => elegido === 'no' ? null : TEMAS[elegido] ? elegido : deFecha();
const b = document.createElement('button'); b.type = 'button'; b.className = 'tm-quita'; b.hidden = true; $('footer.site .ft').append(b);

function decide(){
  const s = deSesion(), t = prueba !== undefined ? prueba : s === 'no' ? null : s || deWeb(), oculto = prueba === undefined && !s && t && caja(localStorage, 'c49_sin_tema') === t;
  b.hidden = !t || prueba !== undefined; b.textContent = t ? (oculto ? 'Poner los adornos: ' : 'Quitar los adornos: ') + TEMAS[t].n : '';
  pon(oculto ? null : t);
}
b.addEventListener('click', () => { const t = deSesion() || deWeb(); caja(localStorage, 'c49_sin_tema', puesto ? t : null); if (puesto) caja(sessionStorage, 'c49_tema', null); decide(); b.focus(); });

function pon(t){
  if (t === puesto) return;
  const R = document.documentElement; cancelAnimationFrame(raf); piezas.forEach(f => f()); piezas = [];
  R.classList.remove('tm', 'tm-' + puesto); puesto = t; if (!t) return;
  const T = TEMAS[t], mete = (el, f) => { f(el); piezas.push(() => el.remove()); return el; }, el = (n, c) => { const e = document.createElement(n); e.className = c; return e; };
  R.classList.add('tm', 'tm-' + t);
  mete(el('div', 'tm-luces'), e => { e.setAttribute('aria-hidden', 'true'); $('#contenido').prepend(e); });
  const h = new Date(), titulo = t === 'nuevo' ? 'Feliz ' + (h.getFullYear() + (h.getMonth() > 5 ? 1 : 0)) : T.h;
  mete(el('section', 'tm-post'), e => { e.setAttribute('aria-label', T.n); e.innerHTML = `<div class="wrap tm-post-in"><div class="tm-txt"><h2>${titulo}</h2><p>${T.p}</p></div><img class="tm-moto" src="${T.moto || `img/temas/${t}-moto.webp`}" width="900" height="706" alt="${T.a}" loading="lazy"></div>`; $('footer.site').before(e); });
  const logo = $('.hm-logo'); if (logo) { const env = el('span', 'tm-logo'); logo.before(env); env.append(logo); piezas.push(() => env.replaceWith(logo)); }
  if (T.cae) cae(T.cae);
}
// Nieve, confeti, caramelos, pétalos u hojas sobre la foto de portada. Para cuando no se ve.
const COL = { nieve:['#ffffffd9'], confeti:['#d6312c','#ffd23c','#2bc445','#ffffff','#4aa8e0'], caramelos:['#d6312c','#23a344','#e0308a','#2a7fd0','#ffd23c'], petalos:['#e0312d','#ef7fa3','#ffffff','#c2201f'], hojas:['#e8761a','#b8481a','#e0a72e'] };
function cae(tipo){
  const foto = $('.hm-photo'); if (!foto || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), nieve = tipo === 'nieve', cols = COL[tipo]; c.className = 'tm-cae'; c.setAttribute('aria-hidden', 'true'); foto.append(c);
  let w = 0, a = 0, cosas = [], visto = false, antes = 0;
  const mide = () => { const d = Math.min(devicePixelRatio || 1, 2); w = foto.clientWidth; a = (innerWidth <= 760 ? foto.querySelector('img') : foto).clientHeight; c.style.height = a + 'px'; c.width = w * d; c.height = a * d; x.setTransform(d, 0, 0, d, 0, 0);
    cosas = Array.from({ length: Math.min(nieve ? 110 : 60, Math.round(w * a / (nieve ? 7000 : 13000))) }, (_, i) => ({ x: Math.random() * w, y: Math.random() * a, r: nieve ? 1 + Math.random() * 2.6 : 3 + Math.random() * 3, v: 18 + Math.random() * 34, f: Math.random() * 6, c: cols[i % cols.length] })); };
  const pinta = t => { const s = Math.min(.05, (t - antes) / 1000); antes = t; x.clearRect(0, 0, w, a);
    for (const p of cosas) { p.y += p.v * s; p.f += s; p.x += Math.sin(p.f) * 12 * s; if (p.y > a + 8) { p.y = -8; p.x = Math.random() * w; }
      x.fillStyle = p.c; x.beginPath();
      if (nieve) x.arc(p.x, p.y, p.r, 0, 7);
      else { x.save(); x.translate(p.x, p.y); x.rotate(p.f * 1.3); if (tipo !== 'caramelos') x.scale(1, .35 + .65 * Math.abs(Math.sin(p.f * 1.7)));
        if (tipo === 'caramelos') { const l = p.r * 1.25; x.ellipse(0, 0, l, l * .75, 0, 0, 7); x.moveTo(l * .8, 0); x.lineTo(l * 2, -l * .8); x.lineTo(l * 2, l * .8); x.closePath(); x.moveTo(-l * .8, 0); x.lineTo(-l * 2, l * .8); x.lineTo(-l * 2, -l * .8); x.closePath(); }
        else if (tipo === 'confeti') x.rect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); else { const l = p.r * 1.7; x.moveTo(-l, 0); x.quadraticCurveTo(0, -l, l, 0); x.quadraticCurveTo(0, l, -l, 0); } x.restore(); }
      x.fill(); }
    if (visto) raf = requestAnimationFrame(pinta); };
  const ro = new ResizeObserver(() => { if (foto.clientWidth) mide(); }), io = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; cancelAnimationFrame(raf); visto = v; if (v) { antes = performance.now(); raf = requestAnimationFrame(pinta); } });
  ro.observe(foto); io.observe(foto); piezas.push(() => { visto = false; ro.disconnect(); io.disconnect(); c.remove(); });
}

window.C49_TEMAS = {
  lista: TEMAS, deFecha, elegido: () => elegido,
  pon(t){ elegido = t || 'auto'; decide(); },             // lo guardado en la web
  prueba(t){ prueba = t === undefined ? undefined : t === 'auto' ? deFecha() : t === 'no' ? null : t; decide(); },  // vista previa del administrador
  limpia(){ caja(sessionStorage, 'c49_tema', null); caja(localStorage, 'c49_sin_tema', null); }
};
window.C49_TEMAS.pon(window.C49_CFG?.textos?.['tema-web']);
})();
