// Editor de prendas de la tienda: catálogo, diseño por zonas y pedido con el pago retenido en PayPal.
// Necesita app.js, extra.js, tienda-datos.js y tienda-prendas.js.
(() => {
const CAT = window.C49_CAT, DIS = window.C49_DIS, root = document.getElementById('disenador');
if (!root || !CAT) return;
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $1 = s => root.querySelector(s), $n = s => [...root.querySelectorAll(s)];
const cfgT = () => { try { return JSON.parse(localStorage.getItem('c49_cfg') || '{}').tienda || {}; } catch { return {}; } };
const eu = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const cm = n => n.toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' cm';
const FUENTES = [['Oswald', 'Oswald'], ['Inter', 'Inter'], ['Georgia', 'Clásica'], ['Courier New', 'Máquina de escribir']];
const foto = (r, n) => `<img class="ed-foto" src="${r.img}" alt="${e(n)}" width="900" height="960" loading="lazy" decoding="async">`;
const txt = p => (window.C49_TXT || {})[p.id] || ['', []];
const token = () => { try { return JSON.parse(localStorage.getItem('c49_sesion') || 'null')?.token || ''; } catch { return ''; } }; // sesión que guarda extra.js
const PPP = 200, MAX_FOTO = 8 * 1024 * 1024;
let grupo = 'Todo', P = null, S = null, sel = null, uid = 0;

/* ---------- precio (el servidor lo vuelve a calcular) ---------- */
const margen = () => { const m = Number(cfgT().margen); return m >= 0 && cfgT().margen !== undefined ? m : 30; };
const venta = c => Math.ceil(c * (1 + margen() / 100) + .1) - .1;
const oscura = (p, c) => p.o && C49_oscuro(c) ? p.o : 0;
function coste(p, color, zonas) {
  const mg = zonas.filter(k => k === 'r' || (k === 'l' && p.z.some(z => z.k === 'r'))).length, caras = zonas.length - mg;
  return p.p + Math.max(0, caras - 1) * p.x + mg * p.m + oscura(p, color);
}

/* ---------- catálogo ---------- */
function catalogo() {
  P = S = sel = null;
  const gs = ['Todo', ...new Set(CAT.map(p => p.g))];
  root.innerHTML = `<div class="filters" role="group" aria-label="Tipo de producto">${gs.map(g => `<button type="button" data-g="${e(g)}" aria-pressed="${g === grupo}">${e(g)}</button>`).join('')}</div>
  <div class="ed-cat">${CAT.filter(p => grupo === 'Todo' || p.g === grupo).map(p => { const c = p.c[Math.min(p.c.length - 1, p.g === 'Camisetas' ? 0 : 1)];
    return `<button type="button" class="ed-prod" data-p="${p.id}"><span class="ed-art">${foto(C49_prenda(p.f, 'f', c[0], c[1]), p.n)}</span><b>${e(p.n)}</b><span class="price">desde ${eu(venta(p.p))}</span><span class="muted">${p.c.length > 1 ? p.c.length + ' colores' : e(p.c[0][1])}${p.t.length ? ' · ' + e(p.t[0]) + ' a ' + e(p.t.at(-1)) : ''}</span>${txt(p)[0] ? `<span class="ed-txt">${e(txt(p)[0])}</span>` : ''}</button>`; }).join('')}</div>`;
}

/* ---------- editor ---------- */
function abre(id) {
  P = CAT.find(p => p.id === id); if (!P) return;
  S = { color: P.c[0], talla: P.t.length === 1 ? P.t[0] : '', q: 1, zona: P.z[0].k, el: Object.fromEntries(P.z.map(z => [z.k, []])) };
  sel = null; paso1(); document.getElementById('disenadorT').scrollIntoView({ block: 'start' });
}
const zona = k => P.z.find(z => z.k === (k || S.zona));
const usadas = () => P.z.filter(z => S.el[z.k].length).map(z => z.k);
function fondoOscuro(k) {
  const f = P.f, c = S.color[0];
  if (['taza', 'metal', 'panoramica', 'botella', 'botellag', 'cojin', 'raton'].includes(f)) return false;
  if ((f === 'bicolor' || /^Bicolor/.test(S.color[1])) && k !== 'l' && k !== 'r') return false;
  if (f === 'trucker' && !/completo/.test(S.color[1])) return false;
  if (f === 'guarderia') return S.color[1] === 'Panda';
  return C49_oscuro(c);
}
function paso1() {
  root.innerHTML = `<div class="ed">
    <div class="ed-izq"><button type="button" class="btn ghost sm" data-volver>← Todos los productos</button>
      <div class="ed-zonas" role="group" aria-label="Zona de la prenda">${P.z.length > 1 ? P.z.map(z => `<button type="button" data-z="${z.k}">${e(z.n)}</button>`).join('') : ''}</div>
      <div class="ed-lienzo" id="edL"></div><p class="note" id="edNota"></p></div>
    <div class="ed-der"><h3>${e(P.n)}</h3><div class="price" id="edPrecio"></div><p class="note" id="edDesg"></p>
      ${txt(P)[0] ? `<div class="ed-info"><p>${e(txt(P)[0])}</p><ul>${txt(P)[1].map(x => `<li>${e(x)}</li>`).join('')}</ul></div>` : ''}
      <fieldset><legend>Color: <b id="edColor"></b></legend><div class="ed-cols">${P.c.map((c, i) => `<button type="button" data-c="${i}" style="--c:#${c[0]}" title="${e(c[1])}" aria-label="${e(c[1])}"></button>`).join('')}</div></fieldset>
      ${P.t.length ? `<fieldset><legend>Talla</legend><div class="sizes row">${P.t.map(t => `<button type="button" data-t="${e(t)}">${e(t)}</button>`).join('')}</div></fieldset>` : ''}
      <fieldset><legend>Añade algo en: <b id="edZona"></b></legend><div class="row"><button type="button" class="btn sm" data-gal>Diseños del club</button><button type="button" class="btn ghost sm" data-sube>Subir mi logo</button><button type="button" class="btn ghost sm" data-texto>Escribir texto</button></div><div id="edPanel"></div></fieldset>
      <fieldset id="edSel" hidden></fieldset>
      <label class="ed-q">Cantidad<input type="number" id="edQ" min="1" max="20" value="${S.q}" inputmode="numeric"></label>
      <div id="edMsg" role="status"></div>
      <button type="button" class="btn ed-pedir" data-pedir>Pedir</button>
      <p class="note">La foto es orientativa y está hecha por ordenador. El color y la posición pueden variar un poco en la prenda real.</p></div></div>
    <input type="file" id="edF" accept="image/png,image/jpeg,image/webp" hidden>`;
  pinta();
}
function pinta() {
  const r = C49_prenda(P.f, S.zona, S.color[0], S.color[1]), z = zona(), W = z.w * r.k, H = z.h * r.k;
  const pc = (v, t) => (v / t * 100).toFixed(3) + '%';
  $1('#edL').innerHTML = foto(r, `${P.n}, ${S.color[1]}`) + `<div class="ed-area" style="left:${pc(r.cx - W / 2, 600)};top:${pc(r.y, 640)};width:${pc(W, 600)};height:${pc(H, 640)}">${S.el[S.zona].map(o => `<img src="${o.ver}" alt="${e(o.n)}" data-o="${o.id}" tabindex="0" draggable="false" class="${o.id === sel ? 'on' : ''}">`).join('')}</div>`;
  S.el[S.zona].forEach(coloca);
  $n('[data-z]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.z === S.zona); b.classList.toggle('con', S.el[b.dataset.z].length > 0); });
  $n('[data-c]').forEach(b => b.setAttribute('aria-pressed', P.c[b.dataset.c] === S.color));
  $n('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.talla));
  $1('#edColor').textContent = S.color[1]; $1('#edZona').textContent = z.n;
  $1('#edNota').textContent = `Zona de impresión: ${cm(z.w)} × ${cm(z.h)}. Arrastra el diseño para moverlo. Lo que se salga del recuadro no se imprime.`;
  precio(); panelSel();
}
function precio() {
  const u = usadas(), c = coste(P, S.color[0], u), pv = venta(c);
  $1('#edPrecio').textContent = eu(pv * S.q);
  $1('#edDesg').textContent = (S.q > 1 ? `${S.q} × ${eu(pv)}. ` : '') + (u.length ? `Impreso en: ${u.map(k => zona(k).n.toLowerCase()).join(', ')}.` : 'Incluye la impresión en una zona.') + ' Envío aparte.';
}
function coloca(o) {
  const z = zona(), i = $1(`[data-o="${o.id}"]`); if (!i) return;
  Object.assign(i.style, { width: o.w / z.w * 100 + '%', height: o.h / z.h * 100 + '%', left: (o.x - o.w / 2) / z.w * 100 + '%', top: (o.y - o.h / 2) / z.h * 100 + '%', transform: `rotate(${o.r}deg)` });
}
const actual = () => S && S.el[S.zona].find(o => o.id === sel);
function panelSel() {
  const o = actual(), f = $1('#edSel'); f.hidden = !o; if (!o) return;
  const z = zona(), mx = Math.max(z.w, z.h * o.w / o.h) * 1.2;
  f.innerHTML = `<legend>${e(o.n)}</legend><label>Ancho: <b id="edW">${cm(o.w)}</b><input type="range" id="edAn" min="1" max="${mx.toFixed(1)}" step="0.1" value="${o.w}"></label>
    <label>Giro: <b id="edR">${o.r}°</b><input type="range" id="edGi" min="-180" max="180" step="1" value="${o.r}"></label>
    <div class="row"><button type="button" class="btn ghost sm" data-a="centro">Centrar</button><button type="button" class="btn ghost sm" data-a="ajusta">Ajustar a la zona</button><button type="button" class="btn ghost sm" data-a="sube">Traer delante</button><button type="button" class="btn ghost sm" data-a="quita">Quitar</button></div><p class="note" id="edCal"></p>`;
  calidad(o);
}
function calidad(o) {
  const n = $1('#edCal'); if (!n) return;
  const d = o.px ? o.px / o.w * 2.54 : 999;
  n.className = 'note' + (d < 100 ? ' ed-mal' : ''); n.textContent = d < 100 ? 'La imagen tiene poca calidad para este tamaño y se puede ver borrosa. Hazla más pequeña o sube otra más grande.' : '';
}
const carga = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('imagen')); i.src = src; });
function mete(o, w) {
  const z = zona(), a = o.w0 / o.h0, W = Math.min(w || z.w * .8, z.w, z.h * a);
  Object.assign(o, { id: 'o' + (++uid), w: W, h: W / a, x: z.w / 2, y: Math.min(z.h / 2, W / a / 2 + (z.h > 35 ? 2 : (z.h - W / a) / 2)), r: 0 });
  S.el[S.zona].push(o); sel = o.id; $1('#edPanel').innerHTML = ''; $1('#edMsg').innerHTML = ''; pinta();
  if (innerWidth <= 820) $1('.ed-izq').scrollIntoView({ block: 'start', behavior: 'smooth' }); // en el móvil, vuelve a la prenda
}
const variante = (d, k) => 'img/disenos/' + d.b + (fondoOscuro(k) ? '_oscura' : '_clara') + '.webp';
function galeria() {
  const z = zona(), suf = fondoOscuro(S.zona) ? '_oscura' : '_clara', osc = fondoOscuro(S.zona);
  $1('#edPanel').innerHTML = [...new Set(DIS.map(d => d.g))].map(g => `<h4>${e(g)}</h4><div class="ed-gal${osc ? ' osc' : ''}">${DIS.filter(d => d.g === g).map(d => `<button type="button" data-d="${d.id}"><img src="img/disenos/m_${d.b}${suf}.webp" alt="" loading="lazy"><span>${e(d.n)}</span></button>`).join('')}</div>`).join('');
}
async function ponDiseno(id) {
  const d = DIS.find(x => x.id === id);
  mete({ tipo: 'diseno', ref: d.id, n: d.n, w0: d.w, h0: d.h, ver: variante(d, S.zona) }, d.w);
}
// Al cambiar de color hay que usar la versión clara u oscura de cada diseño
function refresca() { P.z.forEach(z => S.el[z.k].forEach(o => { if (o.tipo === 'diseno') o.ver = variante(DIS.find(d => d.id === o.ref), z.k); })); }
async function subeFoto(f) {
  const m = $1('#edMsg');
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { m.innerHTML = '<div class="err">Sube una imagen PNG, JPG o WEBP.</div>'; return; }
  if (f.size > MAX_FOTO) { m.innerHTML = '<div class="err">La imagen pesa más de 8 MB. Prueba con una más ligera.</div>'; return; }
  const d = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });
  try { const i = await carga(d); mete({ tipo: 'foto', n: f.name.slice(0, 60), mime: f.type, w0: i.naturalWidth, h0: i.naturalHeight, px: i.naturalWidth, ver: d }); }
  catch { m.innerHTML = '<div class="err">No se ha podido abrir esa imagen.</div>'; }
}
function dlgTexto() {
  $1('#edPanel').innerHTML = `<div class="ed-txt"><label>Texto<input id="txT" maxlength="60" placeholder="Tu nombre, tu peña…"></label><label>Letra<select id="txF">${FUENTES.map(f => `<option value="${e(f[0])}">${e(f[1])}</option>`).join('')}</select></label><label>Color<input type="color" id="txC" value="${fondoOscuro(S.zona) ? '#ffffff' : '#c42f2b'}"></label><button type="button" class="btn sm" data-pontexto>Poner texto</button></div>`;
  $1('#txT').focus();
}
function ponTexto() {
  const t = $1('#txT').value.trim(), f = $1('#txF').value, c = $1('#txC').value; if (!t) return;
  const k = document.createElement('canvas'), x = k.getContext('2d'), fz = 220, ft = `700 ${fz}px "${f}", sans-serif`;
  x.font = ft; const m = x.measureText(t), an = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 16, up = Math.ceil(m.actualBoundingBoxAscent) + 8, al = up + Math.ceil(m.actualBoundingBoxDescent) + 8;
  k.width = Math.min(an, 6000); k.height = al; x.font = ft; x.fillStyle = c; x.fillText(t, m.actualBoundingBoxLeft + 8, up);
  mete({ tipo: 'texto', n: `«${t}»`, texto: t, fuente: f, color: c, w0: k.width, h0: k.height, ver: k.toDataURL('image/png') }, Math.min(zona().w * .7, 24));
}

/* ---------- imágenes del pedido ---------- */
const b64 = u => u.split(',')[1];
async function dibuja(x, k, esc, dx, dy) {
  for (const o of S.el[k]) { const i = await carga(o.ver); x.save(); x.translate(dx + o.x * esc, dy + o.y * esc); x.rotate(o.r * Math.PI / 180); x.drawImage(i, -o.w / 2 * esc, -o.h / 2 * esc, o.w * esc, o.h * esc); x.restore(); }
}
async function vista(k) { // foto del editor, para el correo
  const r = C49_prenda(P.f, k, S.color[0], S.color[1]), z = zona(k), c = document.createElement('canvas'), q = 1.5; c.width = 900; c.height = 960;
  const x = c.getContext('2d'); x.fillStyle = '#E9E5DC'; x.fillRect(0, 0, 900, 960);
  x.drawImage(await carga(r.img), 0, 0, 900, 960);
  const W = z.w * r.k * q, H = z.h * r.k * q, X = r.cx * q - W / 2, Y = r.y * q;
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); await dibuja(x, k, r.k * q, X, Y); x.restore();
  return c.toDataURL('image/jpeg', .88);
}
async function impresion(k) { // PNG transparente del tamaño exacto de la zona
  const z = zona(k), esc = PPP / 2.54, c = document.createElement('canvas'); c.width = Math.round(z.w * esc); c.height = Math.round(z.h * esc);
  await dibuja(c.getContext('2d'), k, esc, 0, 0); return c.toDataURL('image/png');
}
window.C49_editorImagenes = async () => { const o = {}; for (const k of usadas()) o[k] = { vista: await vista(k), impresion: await impresion(k) }; return o; };

/* ---------- pedido ---------- */
async function paso2() {
  const m = $1('#edMsg');
  if (!usadas().length) { m.innerHTML = '<div class="err">Pon antes un diseño, un logo o un texto en la prenda.</div>'; return; }
  if (P.t.length && !S.talla) { m.innerHTML = '<div class="err">Elige la talla.</div>'; return; }
  const b = $1('[data-pedir]'); b.disabled = true; b.textContent = 'Preparando…';
  let fotos; try { fotos = await window.C49_editorImagenes(); } catch { m.innerHTML = '<div class="err">No se ha podido preparar el diseño. Prueba otra vez.</div>'; b.disabled = false; b.textContent = 'Pedir'; return; }
  b.disabled = false; b.textContent = 'Pedir';
  const T = cfgT(), env = Number(T.envio ?? 6.9), rec = T.recogida !== false, pv = venta(coste(P, S.color[0], usadas())), foto = P.z.some(z => S.el[z.k].some(o => o.tipo === 'foto'));
  root.querySelector('.ed').hidden = true;
  const d = document.createElement('div'); d.className = 'ed-pago';
  d.innerHTML = `<button type="button" class="btn ghost sm" data-atras>← Volver al diseño</button><h3>Tu pedido</h3>
    <div class="ed-fotos">${usadas().map(k => `<figure><img src="${fotos[k].vista}" alt="${e(P.n)}, ${e(zona(k).n)}"><figcaption>${e(zona(k).n)}</figcaption></figure>`).join('')}</div>
    <p><b>${S.q} × ${e(P.n)}</b>, ${e(S.color[1].toLowerCase())}${S.talla ? ', talla ' + e(S.talla) : ''}: ${eu(pv * S.q)}</p>
    <form id="edForm" novalidate><label>Entrega<select name="entrega">${rec ? '<option value="recogida">Recogida gratis en la próxima quedada</option>' : ''}<option value="envio">Envío a casa (+${eu(env)})</option></select></label>
      <label>Nombre y apellidos<input name="nombre" autocomplete="name" maxlength="80" required></label><label>Correo<input name="email" type="email" autocomplete="email" maxlength="100" required></label><label>Teléfono<input name="tel" type="tel" autocomplete="tel" maxlength="20" required></label>
      <div id="edDir"><label>Calle, número y piso<input name="calle" autocomplete="street-address" maxlength="120"></label><label>Código postal<input name="cp" inputmode="numeric" autocomplete="postal-code" maxlength="5"></label><label>Localidad<input name="ciudad" autocomplete="address-level2" maxlength="60"></label><label>Provincia<input name="prov" autocomplete="address-level1" maxlength="40"></label></div>
      <label>Nota (opcional)<input name="nota" maxlength="300"></label>
      ${foto ? '<label class="ac-check"><input type="checkbox" name="derechos"> La imagen que he subido es mía o tengo permiso para usarla.</label>' : ''}
      <label class="ac-check"><input type="checkbox" name="ok"> He revisado el diseño, la talla y el color. Sé que, al ser un producto personalizado, no admite devolución salvo que llegue con algún defecto.</label>
      <p class="note">Usaremos tus datos solo para hacer y entregar este pedido. Los verán el club, PayPal y el taller que fabrica y envía la prenda. Para consultarlos o borrarlos, escribe a clasicas49ccordoba@gmail.com.</p>
      <p style="font-size:20px">Total: <b id="edTot"></b></p>
      <p class="ed-ret"><b>Ahora no se te cobra.</b> PayPal reserva el importe hasta que encarguemos tu prenda. Si en 7 días no la hemos encargado, la reserva se anula sola.</p>
      <div id="edMsg2" role="status"></div><button class="btn" type="submit">Continuar al pago</button><div id="edPP"></div></form>`;
  root.append(d); const f = d.querySelector('form');
  const upd = () => { const en = f.entrega.value === 'envio'; d.querySelector('#edDir').hidden = !en; d.querySelector('#edTot').textContent = eu(pv * S.q + (en ? env : 0)); };
  f.entrega.addEventListener('change', upd); upd();
  d.querySelector('[data-atras]').addEventListener('click', () => { d.remove(); root.querySelector('.ed').hidden = false; });
  f.addEventListener('submit', async ev => { ev.preventDefault(); const say = h => { d.querySelector('#edMsg2').innerHTML = h; }, v = Object.fromEntries(new FormData(f));
    const err = t => say(`<div class="err">${t}</div>`), en = v.entrega === 'envio';
    if (!v.nombre.trim() || !/^\S+@\S+\.\S+$/.test(v.email.trim()) || !/^[+\d][\d\s]{8,}$/.test(v.tel.trim())) return err('Rellena tu nombre, un correo válido y tu teléfono.');
    if (en && (!v.calle.trim() || !/^\d{5}$/.test(v.cp.trim()) || !v.ciudad.trim() || !v.prov.trim())) return err('Rellena la dirección completa.');
    if (en && /^(35|38|51|52)/.test(v.cp)) return err('El taller no envía a Canarias, Ceuta ni Melilla.');
    if (foto && !v.derechos) return err('Confirma que puedes usar la imagen que has subido.');
    if (!v.ok) return err('Marca la casilla para confirmar que has revisado el pedido.');
    if (!window.C49_PP) return err('Los pagos online todavía no están activados. Vuelve muy pronto.');
    const bt = f.querySelector('[type=submit]'); bt.disabled = true; say('<p>Subiendo tu diseño. No cierres la página…</p>');
    try {
      const sube = async (dato, mime, nombre) => { const j = await window.C49_post({ tipo: 'disArchivo', token: token(), data: b64(dato), mime, nombre }); if (!j.ok) throw new Error(j.error); return j.id; };
      const zonas = [];
      for (const k of usadas()) { const o = { k, el: [] };
        o.vista = await sube(fotos[k].vista, 'image/jpeg', `vista_${k}.jpg`); o.impresion = await sube(fotos[k].impresion, 'image/png', `imprimir_${k}.png`);
        for (const x of S.el[k]) { const y = { tipo: x.tipo, n: x.n, ref: x.ref, texto: x.texto, fuente: x.fuente, color: x.color, w: +x.w.toFixed(1), h: +x.h.toFixed(1), x: +x.x.toFixed(1), y: +x.y.toFixed(1), r: x.r }; if (x.tipo === 'foto') y.archivo = await sube(x.ver, x.mime, 'original_' + x.n); o.el.push(y); }
        zonas.push(o); }
      const j = await window.C49_post({ tipo: 'disCrear', token: token(), producto: P.id, color: S.color[0], colorN: S.color[1], talla: S.talla, q: S.q, zonas, entrega: v.entrega, nombre: v.nombre, email: v.email, tel: v.tel, calle: v.calle, cp: v.cp, ciudad: v.ciudad, prov: v.prov, nota: v.nota });
      if (!j.ok) throw new Error(j.error);
      d.querySelector('#edTot').textContent = eu(+j.total); say(''); bt.hidden = true; [...f.elements].forEach(x => { x.disabled = true; });
      await sdk(); d.querySelector('#edPP').innerHTML = '';
      window.paypal_dis.Buttons({ style: { layout: 'vertical', color: 'gold', shape: 'rect' }, createOrder: () => j.orderID,
        onApprove: async () => { say('<p>Confirmando la reserva…</p>'); const r = await window.C49_post({ tipo: 'disAutorizar', orderID: j.orderID }).catch(() => ({}));
          if (!r.ok) return err('No se ha podido confirmar la reserva del pago. Escríbenos a clasicas49ccordoba@gmail.com con el pedido ' + e(j.pedido) + '.');
          d.innerHTML = `<div class="ok"><b>Pedido ${e(r.pedido)} recibido.</b> Hemos reservado ${e(eu(+r.total))} en PayPal. Se cobrará cuando encarguemos tu prenda. Te hemos mandado un correo con el resumen.</div><p style="margin-top:16px"><button type="button" class="btn" data-volver>Volver a la tienda</button></p>`; },
        onError: () => err('Ha habido un problema con PayPal. Prueba otra vez en un momento.') }).render(d.querySelector('#edPP'));
    } catch (x) { bt.disabled = false; bt.hidden = false; [...f.elements].forEach(y => { y.disabled = false; }); err('No se ha podido preparar el pedido. ' + (x.message && x.message.length > 12 ? e(x.message) : 'Prueba otra vez en un momento.')); }
  });
  document.getElementById('disenadorT').scrollIntoView({ block: 'start' });
}
const sdk = () => window.paypal_dis ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(window.C49_PP.clientId) + '&currency=EUR&locale=es_ES&intent=authorize'; s.dataset.namespace = 'paypal_dis'; s.onload = ok; s.onerror = () => ko(new Error('No se ha podido cargar PayPal.')); document.head.append(s); });

/* ---------- eventos ---------- */
root.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return; const D = t.dataset;
  if (D.g) { grupo = D.g; catalogo(); } else if (D.p) abre(D.p); else if ('volver' in D) catalogo();
  else if (D.z) { S.zona = D.z; sel = null; $1('#edPanel').innerHTML = ''; pinta(); }
  else if (D.c) { S.color = P.c[D.c]; refresca(); $1('#edPanel').innerHTML = ''; pinta(); } else if (D.t) { S.talla = D.t; pinta(); }
  else if ('gal' in D) $1('#edPanel').innerHTML ? $1('#edPanel').innerHTML = '' : galeria(); else if (D.d) ponDiseno(D.d); else if ('sube' in D) $1('#edF').click(); else if ('texto' in D) dlgTexto(); else if ('pontexto' in D) ponTexto();
  else if ('pedir' in D) paso2();
  else if (D.a) { const o = actual(), z = zona(), l = S.el[S.zona]; if (!o) return;
    if (D.a === 'centro') { o.x = z.w / 2; o.y = z.h / 2; o.r = 0; } if (D.a === 'ajusta') { const w = Math.min(z.w, z.h * o.w / o.h); o.h = w * o.h / o.w; o.w = w; o.x = z.w / 2; o.y = z.h / 2; o.r = 0; }
    if (D.a === 'quita') { l.splice(l.indexOf(o), 1); sel = null; } if (D.a === 'sube') { l.splice(l.indexOf(o), 1); l.push(o); } pinta(); }
});
root.addEventListener('change', ev => { if (ev.target.id === 'edF') { if (ev.target.files[0]) subeFoto(ev.target.files[0]); ev.target.value = ''; } });
root.addEventListener('input', ev => { const o = actual(), v = +ev.target.value;
  if (ev.target.id === 'edQ') { S.q = Math.max(1, Math.min(20, Math.floor(v) || 1)); precio(); }
  if (!o) return;
  if (ev.target.id === 'edAn') { o.h = v * o.h / o.w; o.w = v; $1('#edW').textContent = cm(v); coloca(o); calidad(o); }
  if (ev.target.id === 'edGi') { o.r = v; $1('#edR').textContent = v + '°'; coloca(o); } });
const limita = (o, z) => { o.x = Math.max(0, Math.min(z.w, o.x)); o.y = Math.max(0, Math.min(z.h, o.y)); };
root.addEventListener('pointerdown', ev => {
  const i = ev.target.closest('[data-o]'); if (!i) { if (ev.target.closest('#edL') && sel) { sel = null; pinta(); } return; }
  ev.preventDefault(); sel = i.dataset.o; $n('[data-o]').forEach(x => x.classList.toggle('on', x === i)); panelSel(); i.focus({ preventScroll: true });
  const o = actual(), z = zona(), a = i.parentElement.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, ox = o.x, oy = o.y; i.setPointerCapture(ev.pointerId);
  const mv = m => { o.x = ox + (m.clientX - x0) / a.width * z.w; o.y = oy + (m.clientY - y0) / a.height * z.h; if (Math.abs(o.x - z.w / 2) < z.w * .02) o.x = z.w / 2; limita(o, z); coloca(o); };
  i.addEventListener('pointermove', mv); const fin = () => i.removeEventListener('pointermove', mv); i.addEventListener('pointerup', fin, { once: true }); i.addEventListener('pointercancel', fin, { once: true });
});
root.addEventListener('keydown', ev => { const i = ev.target.closest?.('[data-o]'); if (!i) return; if (sel !== i.dataset.o) { sel = i.dataset.o; panelSel(); } const o = actual(), d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.5], ArrowDown: [0, .5] }[ev.key];
  if (d) { ev.preventDefault(); o.x += d[0]; o.y += d[1]; limita(o, zona()); coloca(o); } if (ev.key === 'Delete') { S.el[S.zona].splice(S.el[S.zona].indexOf(o), 1); sel = null; pinta(); } });
catalogo();
window.C49_editor = { coste, venta, abre };
})();
