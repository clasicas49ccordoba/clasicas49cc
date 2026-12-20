/* Clásicas 49cc · funciones con servidor (Google Apps Script) */
(function(){
// Dirección del servidor (Apps Script desplegado como aplicación web). Vacía = aún sin conectar.
const API = 'https://script.google.com/macros/s/AKfycbwLrfjITDZ319_sFXHjodk8VOjB7cXtcwgZKOWkvx2hN44_3ZySNhNLHA98NTquGalT/exec';
const WA_RUTAS = 'https://chat.whatsapp.com/LY7yff1waw67GgpXfJGmai';
const WA_MERCA = 'https://chat.whatsapp.com/LY7yff1waw67GgpXfJGmai';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wa = t => 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
const say = (el, cls, html) => { el.innerHTML = `<div class="${cls}">${html}</div>`; };

/* ---------- Llamadas al servidor ---------- */
async function post(data){
  if (!API) throw new Error('sin-servidor');
  const r = await fetch(API, { method:'POST', body: JSON.stringify(data) }); // text/plain: sin preflight
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'Error');
  return j;
}
async function get(params){
  if (!API) throw new Error('sin-servidor');
  const r = await fetch(API + '?' + new URLSearchParams(params));
  return r.json();
}
async function photos(input, max){
  const out = [];
  for (const f of [...input.files].slice(0, max)) {
    if (!/^image\//.test(f.type)) continue;
    const url = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });
    const img = new Image(); img.src = url; await img.decode();
    const s = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    out.push({ name: f.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', data: c.toDataURL('image/jpeg', .82).split(',')[1] });
  }
  return out;
}
const offline = 'Todavía no está conectado el servidor de la web.';

/* ---------- Rutas: apuntarse y lista ---------- */
const next = window.C49_NEXT;
if (next && $('#rtTitle')) { $('#rtTitle').textContent = next.title; $('#rtWhen').textContent = next.prov + ' · ' + next.when + ' · ' + next.start; }
async function loadList(){
  const box = $('#rtList'); if (!box || !next) return;
  if (!API) { box.innerHTML = '<p class="muted">La lista aparecerá aquí en cuanto se apunte el primero.</p>'; return; }
  box.innerHTML = '<p class="muted">Cargando la lista…</p>';
  try {
    const j = await get({ list:'ruta', ruta: next.id });
    const g = j.gente || [];
    const total = g.reduce((a, p) => a + 1 + (p.mas || 0), 0);
    $('#rtCount').textContent = total ? `${total} ${total === 1 ? 'persona' : 'personas'}` : '';
    box.innerHTML = g.length
      ? `<ol class="rt-people">${g.map(p => `<li><b>${esc(p.nombre)}</b>${p.moto ? ` <span>${esc(p.moto)}</span>` : ''}${p.mas ? ` <em>+${p.mas}</em>` : ''}</li>`).join('')}</ol>`
      : '<p class="muted">Aún no se ha apuntado nadie. Sé el primero.</p>';
  } catch { box.innerHTML = '<p class="muted">No se ha podido cargar la lista ahora mismo.</p>'; }
}
$('#rtForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#rtMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'ruta', ruta: next.id, titulo: next.title, nombre: $('#rtName').value.trim(), moto: $('#rtMoto').value.trim(),
    telefono: $('#rtTel').value.trim(), mas: $('#rtMas').value, web: $('#rtWeb').value };
  if (!d.nombre) { say(m, 'err', 'Pon tu nombre.'); return; }
  const txt = `Me apunto a la ${next.title} (${next.when}). ${d.nombre}${d.moto ? ', con la ' + d.moto : ''}${+d.mas ? ` y ${d.mas} más` : ''}.`;
  b.disabled = true; b.textContent = 'Apuntando…';
  try {
    await post(d);
    say(m, 'ok', `Apuntado, ${esc(d.nombre)}. Ahora avisa en el grupo de Rutas: <a class="btn" style="margin-top:8px" href="${wa(txt)}" target="_blank" rel="noopener">Avisar en el grupo de Rutas</a>`);
    e.target.reset(); loadList();
  } catch (err) {
    say(m, 'err', (err.message === 'sin-servidor' ? offline : 'No se ha podido guardar.') + ` Apúntate por WhatsApp: <a href="${wa(txt)}" target="_blank" rel="noopener">mandar mensaje al grupo de Rutas</a>.`);
  } finally { b.disabled = false; b.textContent = 'Apuntarme'; }
});
loadList();

/* ---------- Taller: pedir un modelo nuevo ---------- */
$('#mdForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#mdMsg'), b = e.target.querySelector('button[type=submit]');
  const modelo = $('#mdModel').value.trim();
  if (!modelo) { say(m, 'err', 'Pon la marca y el modelo.'); return; }
  b.disabled = true; b.textContent = 'Enviando…';
  try {
    const fotos = await photos($('#mdFotos'), 6);
    await post({ tipo:'modelo', modelo, anio: $('#mdYear').value.trim(), nombre: $('#mdName').value.trim(),
      contacto: $('#mdContact').value.trim(), comentario: $('#mdNote').value.trim(), fotos, web: $('#mdWeb').value });
    say(m, 'ok', `Recibido. Le hemos pasado la ${esc(modelo)} a Daniel con ${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'}.`);
    e.target.reset();
  } catch (err) {
    say(m, 'err', err.message === 'sin-servidor' ? offline + ' Mándalo por WhatsApp mientras tanto.' : 'No se ha podido enviar. Prueba con menos fotos.');
  } finally { b.disabled = false; b.textContent = 'Enviar petición'; }
});

/* ---------- Mercadillo: anuncios ---------- */
let ADS = [], mkFilter = 'Todo', mkProvF = '';
function renderAds(){
  const box = $('#mkList'); if (!box) return;
  const list = ADS.filter(a => (mkFilter === 'Todo' || a.tipo === mkFilter) && (!mkProvF || a.prov === mkProvF));
  box.innerHTML = list.length ? list.map(a => `<article class="ad">
    ${a.fotos[0] ? `<img src="${esc(a.fotos[0])}" alt="${esc(a.titulo)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="ad-nophoto">Sin foto</div>'}
    <div class="ad-b"><span class="ad-t">${esc(a.tipo)}</span><span class="ad-loc">${a.zona ? esc(a.zona) + ', ' : ''}${esc(a.prov)}</span><h3>${esc(a.titulo)}</h3>
    ${a.modelo ? `<p class="muted">${esc(a.modelo)}</p>` : ''}${a.desc ? `<p>${esc(a.desc)}</p>` : ''}
    <div class="ad-f"><b>${a.precio ? esc(a.precio) + ' €' : (a.tipo === 'Busco' ? '' : 'A consultar')}</b><span>${esc(a.nombre)}${a.contacto ? ' · ' + esc(a.contacto) : ''}</span></div></div></article>`).join('')
    : `<p class="muted">${API ? (ADS.length ? 'No hay anuncios con ese filtro.' : 'No hay anuncios todavía. Pon el primero.') : 'Aquí saldrán los anuncios en cuanto esté conectado el servidor.'}</p>`;
}
async function loadAds(){
  if (!API) { renderAds(); return; }
  try { const j = await get({ list:'anuncios' }); ADS = j.anuncios || []; } catch {}
  renderAds();
}
$('#mkProvF')?.addEventListener('change', e => { mkProvF = e.target.value; renderAds(); });
document.addEventListener('click', e => { const f = e.target.closest('#mkFilt button'); if (!f) return;
  mkFilter = f.dataset.f; document.querySelectorAll('#mkFilt button').forEach(x => x.setAttribute('aria-pressed', x === f)); renderAds(); });
$('#mkForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#mkMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'anuncio', tipoAnuncio: $('#mkType').value, titulo: $('#mkTitle').value.trim(), modelo: $('#mkModel').value.trim(),
    precio: $('#mkPrice').value, prov: $('#mkProv').value, zona: $('#mkZona').value.trim(), nombre: $('#mkName').value.trim(), contacto: $('#mkContact').value.trim(),
    desc: $('#mkDesc').value.trim(), web: $('#mkWeb').value };
  if (!d.titulo || !d.nombre || !d.contacto) { say(m, 'err', 'Rellena qué es, tu nombre y cómo contactarte.'); return; }
  const precio = d.precio ? d.precio + ' €' : (d.tipoAnuncio === 'Busco' ? '-' : 'A consultar');
  const txt = `*${d.tipoAnuncio.toUpperCase()}*: ${d.titulo}\nModelo: ${d.modelo || '-'}\nPrecio: ${precio}\nLugar: ${d.zona ? d.zona + ', ' : ''}${d.prov}\nContacto: ${d.nombre}, ${d.contacto}${d.desc ? '\n' + d.desc : ''}\n\nTambién en la web, en Mercadillo.`;
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#mkFotos'), 4);
    await post({ ...d, fotos });
    say(m, 'ok', `Publicado en la web. Ahora mándalo al grupo de Mercadillo y añade la foto: <a class="btn" style="margin-top:8px" href="${wa(txt)}" target="_blank" rel="noopener">Mandar al grupo de Mercadillo</a>`);
    e.target.reset(); loadAds();
  } catch (err) {
    say(m, 'err', (err.message === 'sin-servidor' ? offline : 'No se ha podido publicar en la web.') + ` Puedes mandarlo al grupo igualmente: <a href="${wa(txt)}" target="_blank" rel="noopener">abrir WhatsApp</a>.`);
  } finally { b.disabled = false; b.textContent = 'Publicar anuncio'; }
});
loadAds();

/* ---------- Mecánica: foro ---------- */
let TEMAS = [], foCat = '', foQ = '', foOpen = null, foLoaded = false;
const NAME_KEY = 'c49_nombre';
const hace = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const s = (Date.now() - d) / 1000;
  if (s < 3600) return 'hace ' + Math.max(1, Math.round(s / 60)) + ' min'; if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h';
  if (s < 86400 * 7) return 'hace ' + Math.round(s / 86400) + ' días'; return d.toLocaleDateString('es-ES', { day:'numeric', month:'short', year:'numeric' }); };
const texto = t => esc(t).replace(/\n/g, '<br>');
const fotosHtml = (f, cls) => f && f.length ? `<div class="${cls}">${f.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Foto" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div>` : '';
function renderForo(){
  const list = $('#foList'), tema = $('#foTema'); if (!list) return;
  if (foOpen) {
    const t = TEMAS.find(x => x.id === foOpen);
    if (t) {
      list.hidden = true; tema.hidden = false; $('#foNew').hidden = true; document.querySelector('.fo-tools').hidden = true;
      tema.innerHTML = `<button type="button" class="fo-back" data-fo-back>← Todos los temas</button>
        <article class="fo-post"><span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><h3>${esc(t.titulo)}</h3>
        <p class="muted">${esc(t.nombre)}${t.modelo ? ' · ' + esc(t.modelo) : ''} · ${hace(t.fecha)}</p>
        <div class="fo-txt">${texto(t.texto)}</div>${fotosHtml(t.fotos, 'fo-pics')}</article>
        <h4>${t.respuestas.length ? t.respuestas.length + (t.respuestas.length === 1 ? ' respuesta' : ' respuestas') : 'Todavía sin respuestas'}</h4>
        ${t.respuestas.map(r => `<div class="fo-rep"><p class="muted"><b>${esc(r.nombre)}</b> · ${hace(r.fecha)}</p><div class="fo-txt">${texto(r.texto)}</div>${fotosHtml(r.fotos, 'fo-pics sm')}</div>`).join('')}
        <form id="foRep" class="fo-repform" novalidate><h4>Responder</h4>
          <label>Tu respuesta<textarea id="frText" required rows="4" maxlength="2000"></textarea></label>
          <label>Fotos (hasta 3)<input id="frFotos" type="file" accept="image/*" multiple></label>
          <label>Tu nombre o apodo<input id="frName" required maxlength="50" autocomplete="nickname" value="${esc(localStorage.getItem(NAME_KEY) || '')}"></label>
          <input id="frWeb" name="web" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button class="btn" type="submit">Publicar respuesta</button><div id="frMsg" role="status"></div></form>`;
      return;
    }
    foOpen = null;
  }
  list.hidden = false; tema.hidden = true; $('#foNew').hidden = false; document.querySelector('.fo-tools').hidden = false;
  const q = foQ.toLowerCase();
  const l = TEMAS.filter(t => (!foCat || t.cat === foCat) && (!q || (t.titulo + ' ' + t.modelo + ' ' + t.texto).toLowerCase().includes(q)));
  list.innerHTML = !foLoaded ? '<p class="muted">Cargando temas…</p>' : l.length ? l.map(t => {
    const last = t.respuestas.length ? t.respuestas[t.respuestas.length - 1].fecha : t.fecha;
    return `<button type="button" class="fo-item" data-fo="${esc(t.id)}">
      ${t.fotos[0] ? `<img src="${esc(t.fotos[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="fo-noimg" aria-hidden="true">🔧</span>'}
      <span class="fo-main"><span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><b>${esc(t.titulo)}</b>
      <span class="muted">${esc(t.nombre)}${t.modelo ? ' · ' + esc(t.modelo) : ''} · ${hace(last)}</span></span>
      <span class="fo-n"><b>${t.respuestas.length}</b>${t.respuestas.length === 1 ? 'respuesta' : 'respuestas'}</span></button>`; }).join('')
    : `<p class="muted">${TEMAS.length ? 'No hay temas con ese filtro.' : 'Todavía no hay temas. Abre el primero.'}</p>`;
}
async function loadForo(){
  if (!API) { foLoaded = true; renderForo(); return; }
  try { const j = await get({ list:'foro' }); if (j.ok) TEMAS = j.temas || []; } catch {}
  foLoaded = true; renderForo();
}
const openTema = id => { foOpen = id; renderForo(); $('#v-mecanica').scrollIntoView({ block:'start' }); };
document.addEventListener('click', e => {
  const it = e.target.closest('[data-fo]'); if (it) { openTema(it.dataset.fo); return; }
  if (e.target.closest('[data-fo-back]')) { foOpen = null; renderForo(); $('#v-mecanica').scrollIntoView({ block:'start' }); return; }
  const f = e.target.closest('#foFilt button'); if (f) { foCat = f.dataset.f; document.querySelectorAll('#foFilt button').forEach(x => x.setAttribute('aria-pressed', x === f)); renderForo(); }
});
$('#foSearch')?.addEventListener('input', e => { foQ = e.target.value.trim(); renderForo(); });
$('#foForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#foMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'tema', cat: $('#foCat').value, titulo: $('#foTitle').value.trim(), modelo: $('#foModel').value.trim(),
    texto: $('#foText').value.trim(), nombre: $('#foName').value.trim(), web: $('#foWeb').value };
  if (!d.titulo || !d.texto || !d.nombre) { say(m, 'err', 'Rellena el título, el texto y tu nombre.'); return; }
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#foFotos'), 4);
    const j = await post({ ...d, fotos });
    localStorage.setItem(NAME_KEY, d.nombre); e.target.reset(); m.innerHTML = '';
    await loadForo(); if (j.id) openTema(j.id);
  } catch (err) {
    say(m, 'err', err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.');
  } finally { b.disabled = false; b.textContent = 'Publicar tema'; }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'foRep') return; e.preventDefault();
  const m = $('#frMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'respuesta', tema: foOpen, texto: $('#frText').value.trim(), nombre: $('#frName').value.trim(), web: $('#frWeb').value };
  if (!d.texto || !d.nombre) { say(m, 'err', 'Escribe tu respuesta y tu nombre.'); return; }
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#frFotos'), 3);
    await post({ ...d, fotos }); localStorage.setItem(NAME_KEY, d.nombre);
    await loadForo();
  } catch (err) {
    say(m, 'err', err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.');
    b.disabled = false; b.textContent = 'Publicar respuesta';
  }
});
if ($('#foName')) $('#foName').value = localStorage.getItem(NAME_KEY) || '';
renderForo(); loadForo();
})();
