// Adornos de Navidad: salen solos del 1 de diciembre al 6 de enero.
// Para ver la web sin ellos (vídeos, capturas): añadir ?navidad=no a la dirección. Con ?navidad=si salen siempre.
(() => {
const $ = s => document.querySelector(s), q = new URLSearchParams(location.search).get('navidad');
const caja = (t, k, v) => { try { return v === undefined ? t.getItem(k) : t.setItem(k, v); } catch { return null; } };
if (q === 'no' || q === 'si') caja(sessionStorage, 'c49_navidad', q);
const modo = caja(sessionStorage, 'c49_navidad'), h = new Date(), m = h.getMonth(), epoca = m === 11 || (m === 0 && h.getDate() <= 6);
if (modo === 'no' || (modo !== 'si' && !epoca)) return;

const pie = $('footer.site .ft'), b = document.createElement('button');
b.type = 'button'; b.className = 'nv-quita'; pie.append(b);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
let raf = 0, puestos = [];

function pon() {
  document.documentElement.classList.add('nv'); b.textContent = 'Quitar los adornos de Navidad';
  const luces = document.createElement('div'); luces.className = 'nv-luces'; luces.setAttribute('aria-hidden', 'true'); $('#contenido').prepend(luces);
  const post = document.createElement('section'); post.className = 'nv-post'; post.setAttribute('aria-label', 'Felicitación de Navidad');
  post.innerHTML = `<div class="wrap nv-post-in"><div class="nv-txt"><h2>Felices fiestas</h2><p>Que los Reyes te traigan piezas originales y que arranque a la primera.</p></div><img class="nv-moto" src="img/navidad/vespino.webp" width="900" height="706" alt="Vespino GL rojo con gorro de Papá Noel y un saco de regalos en el asiento" loading="lazy"></div>`;
  $('footer.site').before(post);
  const logo = $('.hm-logo'), env = document.createElement('span'); env.className = 'nv-logo'; logo.before(env); env.append(logo);
  puestos = [luces, post]; nieva();
  puestos.quita = () => env.replaceWith(logo);
}
function quita() {
  document.documentElement.classList.remove('nv'); b.textContent = 'Poner los adornos de Navidad';
  cancelAnimationFrame(raf); puestos.quita?.(); puestos.forEach(e => e.remove()); puestos = [];
}
b.addEventListener('click', () => { const q = !!puestos.length; q ? quita() : pon(); caja(localStorage, 'c49_adornos', q ? 'no' : 'si'); b.focus(); });

// Nieve sobre la foto de portada. Para cuando no se ve.
function nieva() {
  const caja = $('.hm-photo'); if (quieto || !caja) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'nv-nieve'; c.setAttribute('aria-hidden', 'true'); caja.append(c); puestos.push(c);
  let w = 0, a = 0, copos = [], visto = false, antes = 0;
  const mide = () => { const d = Math.min(devicePixelRatio || 1, 2); w = caja.clientWidth; a = (innerWidth <= 760 ? caja.querySelector('img') : caja).clientHeight; c.style.height = a + 'px'; c.width = w * d; c.height = a * d; x.setTransform(d, 0, 0, d, 0, 0);
    copos = Array.from({ length: Math.min(110, Math.round(w * a / 7000)) }, () => ({ x: Math.random() * w, y: Math.random() * a, r: 1 + Math.random() * 2.6, v: 18 + Math.random() * 34, f: Math.random() * 6 })); };
  const pinta = t => { const s = Math.min(.05, (t - antes) / 1000); antes = t; x.clearRect(0, 0, w, a); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath();
    for (const p of copos) { p.y += p.v * s; p.f += s; p.x += Math.sin(p.f) * 12 * s; if (p.y > a + 4) { p.y = -4; p.x = Math.random() * w; } x.moveTo(p.x + p.r, p.y); x.arc(p.x, p.y, p.r, 0, 7); }
    x.fill(); if (visto) raf = requestAnimationFrame(pinta); };
  new ResizeObserver(() => { if (caja.clientWidth) mide(); }).observe(caja);
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !visto) { visto = true; antes = performance.now(); raf = requestAnimationFrame(pinta); } else if (!v) { visto = false; cancelAnimationFrame(raf); } }).observe(caja);
}
if (caja(localStorage, 'c49_adornos') === 'no' && modo !== 'si') quita(); else pon();
})();
