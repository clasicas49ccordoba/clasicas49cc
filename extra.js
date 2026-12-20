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
  const d = { tipo:'ruta', token: SES?.token || '', ruta: next.id, titulo: next.title, nombre: SES?.nombre || '', moto: $('#rtMoto').value.trim(),
    telefono: $('#rtTel').value.trim(), mas: $('#rtMas').value, web: $('#rtWeb').value };
  if (!SES) { paintSes(); return; }
  const txt = `Me apunto a la ${next.title} (${next.when}). ${d.nombre}${d.moto ? ', con la ' + d.moto : ''}${+d.mas ? ` y ${d.mas} más` : ''}.`;
  b.disabled = true; b.textContent = 'Apuntando…';
  try {
    await post(d);
    say(m, 'ok', `Apuntado, ${esc(d.nombre)}. Ahora avisa en el grupo de Rutas: <a class="btn" style="margin-top:8px" href="${wa(txt)}" target="_blank" rel="noopener">Avisar en el grupo de Rutas</a>`);
    e.target.reset(); loadList();
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); return; }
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
let ADS = [], mkFilter = 'Todo', mkProvF = '', mkOpen = null, mkTo = null, mkLoaded = false;
function renderAds(){
  const box = $('#mkList'); if (!box) return;
  const pane = $('#mkAd'), tools = [$('#mkFilt'), box, document.querySelector('#v-mercadillo .two')];
  const a = mkOpen && ADS.find(x => x.id === mkOpen);
  if (mkOpen && !a && !mkLoaded) { box.innerHTML = '<p class="muted">Cargando anuncio…</p>'; return; }
  if (a) {
    tools.forEach(el => el && (el.hidden = true)); pane.hidden = false;
    const keep = $('#mcText')?.value || '';
    const coms = a.comentarios || [], byId = {}; coms.forEach(c => byId[c.id] = c);
    pane.innerHTML = `<button type="button" class="fo-back" data-ad-back>← Todos los anuncios</button>
      <article class="fo-post"><span class="ad-t">${esc(a.tipo)}</span><span class="ad-loc">${a.zona ? esc(a.zona) + ', ' : ''}${esc(a.prov)}</span><h3>${esc(a.titulo)}</h3>
      ${a.modelo ? `<p class="muted">${esc(a.modelo)}</p>` : ''}${a.desc ? `<div class="fo-txt">${texto(a.desc)}</div>` : ''}${fotosHtml(a.fotos, 'fo-pics')}
      <p style="margin-top:12px"><b>${a.precio ? esc(a.precio) + ' €' : (a.tipo === 'Busco' ? '' : 'Precio a consultar')}</b> · ${esc(a.nombre)}${a.contacto ? ' · ' + esc(a.contacto) : ''} · ${hace(a.fecha)}</p></article>
      <h4>${coms.length ? coms.length + (coms.length === 1 ? ' comentario' : ' comentarios') : 'Sin comentarios todavía'}</h4>
      ${coms.map(c => { const q = c.responde && byId[c.responde];
        return `<div class="fo-rep" id="mc-${esc(c.id)}">${q ? `<a class="fo-quote" href="#mc-${esc(q.id)}" data-jump="mc-${esc(q.id)}">↪ En respuesta a <b>${esc(q.nombre)}</b>: «${esc(corto(q.texto, 80))}»</a>` : ''}
        <p class="muted"><b>${esc(c.nombre)}</b>${c.nombre === a.nombre ? ' <span class="pill">Anunciante</span>' : ''} · ${hace(c.fecha)}</p><div class="fo-txt">${texto(c.texto)}</div>
        <button type="button" class="fo-rbtn" data-mc-to="${esc(c.id)}">↩ Responder a ${esc(c.nombre)}</button></div>`; }).join('')}
      ${SES ? `<form id="mcForm" class="fo-repform" novalidate><h4>Escribe un comentario</h4>
          <div class="fo-to" id="mcTo" hidden></div>
          <label>Comentario<textarea id="mcText" rows="3" maxlength="1000" placeholder="¿Sigue disponible? ¿Lo mandas por correo?"></textarea></label>
          <p class="muted">Comentas como <b>${esc(SES.nombre)}</b>. Los comentarios los ve todo el mundo; para datos personales, usa el contacto del anuncio.</p>
          <button class="btn" type="submit">Publicar comentario</button><div id="mcMsg" role="status"></div></form>`
        : `<div class="acc-gate fo-repform"><p>Para comentar tienes que entrar con tu cuenta.</p><a class="btn" href="#cuenta" data-volver>Entrar o crear cuenta</a><span class="muted">Es gratis y tardas un minuto.</span></div>`}`;
    if ($('#mcText')) $('#mcText').value = keep; mcBar();
    return;
  }
  mkOpen = null; tools.forEach(el => el && (el.hidden = false)); pane.hidden = true;
  const list = ADS.filter(a => (mkFilter === 'Todo' || a.tipo === mkFilter) && (!mkProvF || a.prov === mkProvF));
  box.innerHTML = list.length ? list.map(a => `<article class="ad">
    ${a.fotos[0] ? `<img src="${esc(a.fotos[0])}" alt="${esc(a.titulo)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="ad-nophoto">Sin foto</div>'}
    <div class="ad-b"><span class="ad-t">${esc(a.tipo)}</span><span class="ad-loc">${a.zona ? esc(a.zona) + ', ' : ''}${esc(a.prov)}</span><h3>${esc(a.titulo)}</h3>
    ${a.modelo ? `<p class="muted">${esc(a.modelo)}</p>` : ''}${a.desc ? `<p>${esc(a.desc)}</p>` : ''}
    <div class="ad-f"><b>${a.precio ? esc(a.precio) + ' €' : (a.tipo === 'Busco' ? '' : 'A consultar')}</b><span>${esc(a.nombre)}${a.contacto ? ' · ' + esc(a.contacto) : ''}</span></div>
    ${a.id ? `<button type="button" class="ad-c" data-ad="${esc(a.id)}">💬 ${(a.comentarios || []).length ? (a.comentarios.length + (a.comentarios.length === 1 ? ' comentario' : ' comentarios')) : 'Preguntar'}</button>` : ''}</div></article>`).join('')
    : `<p class="muted">${API ? (ADS.length ? 'No hay anuncios con ese filtro.' : 'No hay anuncios todavía. Pon el primero.') : 'Aquí saldrán los anuncios en cuanto esté conectado el servidor.'}</p>`;
}
async function loadAds(){
  if (!API) { renderAds(); return; }
  try { const j = await get({ list:'anuncios' }); ADS = j.anuncios || []; } catch {}
  mkLoaded = true; renderAds();
}
$('#mkProvF')?.addEventListener('change', e => { mkProvF = e.target.value; renderAds(); });
function mcBar(){ const bar = $('#mcTo'); if (!bar) return; if (!mkTo) { bar.hidden = true; return; } bar.hidden = false;
  bar.innerHTML = `<span>Respondiendo a <b>${esc(mkTo.nombre)}</b>: «${esc(corto(mkTo.texto, 90))}»${mkTo.cuenta ? '<br><small>Le llegará un aviso por correo.</small>' : ''}</span><button type="button" data-mc-x aria-label="Cancelar">✕</button>`; }
const openAd = id => { if (mkOpen !== id) mkTo = null; mkOpen = id; setHash('mercadillo/' + id); renderAds(); $('#v-mercadillo').scrollIntoView({ block:'start' }); };
addEventListener('c49:route', e => { const [v, id] = String(e.detail || '').split('/'); if (v === 'mercadillo') { if (id) { mkOpen = id; renderAds(); } else if (mkOpen) { mkOpen = null; renderAds(); } } });
document.addEventListener('click', e => {
  const o = e.target.closest('[data-ad]'); if (o) { openAd(o.dataset.ad); return; }
  if (e.target.closest('[data-ad-back]')) { mkOpen = null; mkTo = null; setHash('mercadillo'); renderAds(); $('#v-mercadillo').scrollIntoView({ block:'start' }); return; }
  const t = e.target.closest('[data-mc-to]');
  if (t) { if (!SES) { document.querySelector('#mkAd .acc-gate')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
    const a = ADS.find(x => x.id === mkOpen), c = a && a.comentarios.find(x => x.id === t.dataset.mcTo);
    if (c) { mkTo = { id: c.id, nombre: c.nombre, texto: c.texto, cuenta: c.cuenta }; mcBar(); $('#mcForm').scrollIntoView({ behavior:'smooth', block:'center' }); setTimeout(() => $('#mcText').focus({ preventScroll:true }), 300); } return; }
  if (e.target.closest('[data-mc-x]')) { mkTo = null; mcBar(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'mcForm') return; e.preventDefault();
  const m = $('#mcMsg'), b = e.target.querySelector('button[type=submit]'), txt = $('#mcText').value.trim();
  if (!txt) { say(m, 'err', 'Escribe tu comentario.'); return; }
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const j = await post({ tipo:'comentario', token: SES.token, anuncio: mkOpen, texto: txt, responde: mkTo?.id || '' });
    $('#mcText').value = ''; mkTo = null; await loadAds();
    const el = j.id && document.getElementById('mc-' + j.id); if (el) { el.scrollIntoView({ block:'center' }); el.classList.add('fo-flash'); }
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); renderAds(); return; }
    say(m, 'err', 'No se ha podido publicar. Prueba otra vez en un rato.'); b.disabled = false; b.textContent = 'Publicar comentario';
  }
});
document.addEventListener('click', e => { const f = e.target.closest('#mkFilt button'); if (!f) return;
  mkFilter = f.dataset.f; document.querySelectorAll('#mkFilt button').forEach(x => x.setAttribute('aria-pressed', x === f)); renderAds(); });
$('#mkForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#mkMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'anuncio', token: SES?.token || '', tipoAnuncio: $('#mkType').value, titulo: $('#mkTitle').value.trim(), modelo: $('#mkModel').value.trim(),
    precio: $('#mkPrice').value, prov: $('#mkProv').value, zona: $('#mkZona').value.trim(), nombre: SES?.nombre || '', contacto: $('#mkContact').value.trim(),
    desc: $('#mkDesc').value.trim(), web: $('#mkWeb').value };
  if (!SES) { paintSes(); return; }
  if (!d.titulo || !d.contacto) { say(m, 'err', 'Rellena qué es y cómo contactarte.'); return; }
  const precio = d.precio ? d.precio + ' €' : (d.tipoAnuncio === 'Busco' ? '-' : 'A consultar');
  const txt = `*${d.tipoAnuncio.toUpperCase()}*: ${d.titulo}\nModelo: ${d.modelo || '-'}\nPrecio: ${precio}\nLugar: ${d.zona ? d.zona + ', ' : ''}${d.prov}\nContacto: ${d.nombre}, ${d.contacto}${d.desc ? '\n' + d.desc : ''}\n\nTambién en la web, en Mercadillo.`;
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#mkFotos'), 4);
    await post({ ...d, fotos });
    say(m, 'ok', `Publicado en la web. Ahora mándalo al grupo de Mercadillo y añade la foto: <a class="btn" style="margin-top:8px" href="${wa(txt)}" target="_blank" rel="noopener">Mandar al grupo de Mercadillo</a>`);
    e.target.reset(); loadAds();
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); return; }
    say(m, 'err', (err.message === 'sin-servidor' ? offline : 'No se ha podido publicar en la web.') + ` Puedes mandarlo al grupo igualmente: <a href="${wa(txt)}" target="_blank" rel="noopener">abrir WhatsApp</a>.`);
  } finally { b.disabled = false; b.textContent = 'Publicar anuncio'; }
});
loadAds();

/* ---------- Cuentas ---------- */
const SKEY = 'c49_sesion';
let SES = null; try { SES = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch {}
function setSes(x){ SES = x; if (x) localStorage.setItem(SKEY, JSON.stringify(x)); else localStorage.removeItem(SKEY); paintSes(); }
function paintSes(){
  const n = $('#navCuenta'); if (n) n.textContent = SES ? SES.nombre.split(' ')[0] : 'Entrar';
  if ($('#acOut')) { $('#acOut').hidden = !!SES; $('#acIn').hidden = !SES; }
  if (SES) { $('#acName').textContent = SES.nombre; $('#acEmail').textContent = SES.email; }
  document.querySelectorAll('[data-gate]').forEach(g => { g.hidden = !!SES; const f = document.getElementById(g.dataset.gate); if (f) f.hidden = !SES; });
  document.querySelectorAll('.acc-who').forEach(p => { p.innerHTML = SES ? `Como <b>${esc(SES.nombre)}</b> · <a href="#cuenta">no soy yo</a>` : ''; });
  if (foOpen) renderForo();
  if (typeof mkOpen !== 'undefined' && mkOpen) renderAds();
}
const MODELOS = { al:'Vespino AL', alx:'Vespino ALX', xe:'Vespino XE', nl:'Vespino NL', nlx:'Vespino NLX', f9:'Vespino F9', f18:'Vespino F18',
  velo:'Vespino Velofax', l:'Vespino L', gl:'Vespino GL', sc:'Vespino SC', sca:'Vespino SCA', fds:'Derbi FDS 50', variant:'Derbi Variant Start',
  ant:'Derbi Antorcha', cady:'Mobylette Cady E-14' };
const modeloNombre = k => MODELOS[String(k || '').toLowerCase()] || String(k || '');
function paintMotos(motos){
  const box = $('#acMotos'); if (!box) return;
  const l = Array.isArray(motos) ? motos : [];
  box.innerHTML = l.length ? `<ul class="ac-motos">${l.map(m => { const mod = modeloNombre(m.modelo), key = String(m.modelo || '').toLowerCase();
      return `<li><a href="taller/${MODELOS[key] ? '#' + key : ''}"><b>${esc(m.nombre || mod || 'Moto')}</b></a>${m.nombre && mod ? ` <span class="muted">· ${esc(mod)}</span>` : ''}${m.anio ? ` <span class="muted">· ${esc(m.anio)}</span>` : ''}${m.color ? ` <span class="muted">· ${esc(m.color)}</span>` : ''}</li>`; }).join('')}</ul>`
    : '<p class="muted">Todavía no has guardado ninguna. Ábrelas en el Taller 3D, en «Añadir moto».</p>';
}
async function loadMe(){
  if (!SES || !API) return;
  try {
    const j = await post({ tipo:'yo', token: SES.token });
    setSes({ ...SES, id: j.usuario.id, nombre: j.usuario.nombre, email: j.usuario.email });
    if ($('#acAvisos')) $('#acAvisos').checked = !!j.usuario.avisos;
    if ($('#acAvisosMk')) $('#acAvisosMk').checked = j.usuario.avisosMerca !== false;
    paintMotos(j.motos);
  } catch (err) { if (err.message === 'sesion') setSes(null); }
}
async function acceder(form, data, msgSel){
  const m = $(msgSel), b = form.querySelector('button[type=submit]'), t = b.textContent;
  b.disabled = true; b.textContent = 'Un momento…';
  try {
    const j = await post(data);
    setSes({ token: j.token, id: j.usuario.id, nombre: j.usuario.nombre, email: j.usuario.email });
    form.reset(); m.innerHTML = ''; loadMe();
    const back = sessionStorage.getItem('c49_volver'); sessionStorage.removeItem('c49_volver');
    if (back && back !== '#cuenta') location.hash = back; else window.scrollTo(0, 0);
  } catch (err) {
    say(m, 'err', err.message === 'sin-servidor' ? offline : (err.message === 'Failed to fetch' ? 'No hay conexión. Prueba otra vez.' : esc(err.message)));
  } finally { b.disabled = false; b.textContent = t; }
}
$('#inForm')?.addEventListener('submit', e => { e.preventDefault();
  const email = $('#inEmail').value.trim(), clave = $('#inPass').value;
  if (!email || !clave) { say($('#inMsg'), 'err', 'Pon tu correo y tu contraseña.'); return; }
  acceder(e.target, { tipo:'entrar', email, clave }, '#inMsg'); });
$('#upAcc')?.addEventListener('submit', e => { e.preventDefault();
  const nombre = $('#regName').value.trim(), email = $('#regEmail').value.trim(), clave = $('#regPass').value;
  if (!nombre || !email || clave.length < 6) { say($('#regMsg'), 'err', 'Rellena tu nombre, tu correo y una contraseña de al menos 6 caracteres.'); return; }
  acceder(e.target, { tipo:'registro', nombre, email, clave, web: $('#regWeb').value }, '#regMsg'); });
$('#acOutBtn')?.addEventListener('click', () => { setSes(null); });
document.addEventListener('click', e => { if (e.target.closest('[data-volver]')) sessionStorage.setItem('c49_volver', location.hash || '#inicio'); }, true);
document.querySelectorAll('#acAvisos,#acAvisosMk').forEach(cb => cb.addEventListener('change', async e => {
  const on = e.target.checked, campo = e.target.dataset.campo, que = campo === 'merca' ? 'del Mercadillo' : 'de Mecánica';
  try { await post({ tipo:'avisos', token: SES.token, campo, avisos: on }); say($('#acMsg'), 'ok', on ? `Avisos ${que} activados.` : `Ya no te mandaremos avisos ${que}.`); }
  catch { e.target.checked = !on; say($('#acMsg'), 'err', 'No se ha podido cambiar. Prueba otra vez.'); }
}));
addEventListener('c49:route', e => { if (e.detail === 'cuenta') loadMe(); });
addEventListener('storage', e => { if (e.key === SKEY) { try { SES = JSON.parse(e.newValue || 'null'); } catch { SES = null; } paintSes(); } });

/* ---------- Mecánica: foro ---------- */
let TEMAS = [], foCat = '', foQ = '', foOpen = null, foLoaded = false, foTo = null, foWant = null;
const NAME_KEY = 'c49_nombre';
const hace = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const s = (Date.now() - d) / 1000;
  if (s < 3600) return 'hace ' + Math.max(1, Math.round(s / 60)) + ' min'; if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h';
  if (s < 86400 * 7) return 'hace ' + Math.round(s / 86400) + ' días'; return d.toLocaleDateString('es-ES', { day:'numeric', month:'short', year:'numeric' }); };
const texto = t => esc(t).replace(/\n/g, '<br>');
const corto = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const fotosHtml = (f, cls) => f && f.length ? `<div class="${cls}">${f.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Foto" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div>` : '';
function setHash(h){ try { history.replaceState(null, '', '#' + h); } catch {} }
function toBar(){
  const bar = $('#frTo'); if (!bar) return;
  if (!foTo) { bar.hidden = true; bar.innerHTML = ''; return; }
  bar.hidden = false;
  bar.innerHTML = `<span>Respondiendo a <b>${esc(foTo.nombre)}</b>: «${esc(corto(foTo.texto, 90))}»${foTo.cuenta ? '<br><small>Le llegará un aviso por correo.</small>' : ''}</span><button type="button" data-to-x aria-label="Dejar de responder a ${esc(foTo.nombre)}">✕</button>`;
}
function renderForo(){
  const list = $('#foList'), tema = $('#foTema'); if (!list) return;
  if (foOpen) {
    const t = TEMAS.find(x => x.id === foOpen);
    if (t) {
      const keep = $('#frText')?.value || '';
      list.hidden = true; tema.hidden = false; $('#foNew').hidden = true; document.querySelector('.fo-tools').hidden = true;
      const byId = {}; t.respuestas.forEach(r => { if (r.id) byId[r.id] = r; });
      tema.innerHTML = `<button type="button" class="fo-back" data-fo-back>← Todos los temas</button>
        <article class="fo-post"><span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><h3>${esc(t.titulo)}</h3>
        <p class="muted">${esc(t.nombre)}${t.modelo ? ' · ' + esc(t.modelo) : ''} · ${hace(t.fecha)}</p>
        <div class="fo-txt">${texto(t.texto)}</div>${fotosHtml(t.fotos, 'fo-pics')}
        <button type="button" class="fo-rbtn" data-to="">↩ Responder a ${esc(t.nombre)}</button></article>
        <h4>${t.respuestas.length ? t.respuestas.length + (t.respuestas.length === 1 ? ' respuesta' : ' respuestas') : 'Todavía sin respuestas'}</h4>
        ${t.respuestas.map(r => { const q = r.responde && byId[r.responde];
          return `<div class="fo-rep" id="rep-${esc(r.id)}">${q ? `<a class="fo-quote" href="#rep-${esc(q.id)}" data-jump="rep-${esc(q.id)}">↪ En respuesta a <b>${esc(q.nombre)}</b>: «${esc(corto(q.texto, 80))}»</a>` : ''}
          <p class="muted"><b>${esc(r.nombre)}</b> · ${hace(r.fecha)}</p><div class="fo-txt">${texto(r.texto)}</div>${fotosHtml(r.fotos, 'fo-pics sm')}
          ${r.id ? `<button type="button" class="fo-rbtn" data-to="${esc(r.id)}">↩ Responder a ${esc(r.nombre)}</button>` : ''}</div>`; }).join('')}
        ${SES ? '' : `<div class="acc-gate fo-repform"><p>Para responder tienes que entrar con tu cuenta.</p><a class="btn" href="#cuenta" data-volver>Entrar o crear cuenta</a><span class="muted">Es gratis y tardas un minuto.</span></div>`}
        <form id="foRep" class="fo-repform" novalidate ${SES ? '' : 'hidden'}><h4>Responder</h4>
          <div class="fo-to" id="frTo" hidden></div>
          <label>Tu respuesta<textarea id="frText" required rows="4" maxlength="2000"></textarea></label>
          <label>Fotos (hasta 3)<input id="frFotos" type="file" accept="image/*" multiple></label>
          <p class="muted">Respondes como <b>${esc(SES?.nombre || '')}</b>. Te avisaremos por correo cuando te contesten.</p>
          <input id="frWeb" name="web" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button class="btn" type="submit">Publicar respuesta</button><div id="frMsg" role="status"></div></form>`;
      $('#frText').value = keep; toBar();
      return;
    }
    if (!foLoaded) { list.innerHTML = '<p class="muted">Cargando tema…</p>'; return; }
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
const openTema = (id, noScroll) => { if (foOpen !== id) foTo = null; foOpen = id; setHash('mecanica/' + id); renderForo(); if (!noScroll) $('#v-mecanica').scrollIntoView({ block:'start' }); };
addEventListener('c49:route', e => { const [v, id] = String(e.detail || '').split('/'); if (v === 'mecanica') { if (id) { foOpen = id; renderForo(); } else if (foOpen) { foOpen = null; foTo = null; renderForo(); } } });
document.addEventListener('click', e => {
  const it = e.target.closest('[data-fo]'); if (it) { openTema(it.dataset.fo); return; }
  if (e.target.closest('[data-fo-back]')) { foOpen = null; foTo = null; setHash('mecanica'); renderForo(); $('#v-mecanica').scrollIntoView({ block:'start' }); return; }
  const to = e.target.closest('[data-to]');
  if (to) { if (!SES) { document.querySelector('#foTema .acc-gate')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
    const t = TEMAS.find(x => x.id === foOpen); if (!t) return;
    const r = to.dataset.to ? t.respuestas.find(x => x.id === to.dataset.to) : null;
    foTo = r ? { id: r.id, nombre: r.nombre, texto: r.texto, cuenta: r.cuenta } : null; toBar();
    if (!r) { const bar = $('#frTo'); bar.hidden = false; bar.innerHTML = `<span>Respondiendo a <b>${esc(t.nombre)}</b>${t.cuenta ? '<br><small>Le llegará un aviso por correo.</small>' : ''}</span>`; }
    $('#foRep').scrollIntoView({ behavior:'smooth', block:'center' }); setTimeout(() => $('#frText').focus({ preventScroll:true }), 300); return; }
  if (e.target.closest('[data-to-x]')) { foTo = null; toBar(); return; }
  const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const el = document.getElementById(j.dataset.jump); if (el) { el.scrollIntoView({ behavior:'smooth', block:'center' }); el.classList.add('fo-flash'); setTimeout(() => el.classList.remove('fo-flash'), 1500); } return; }
  const f = e.target.closest('#foFilt button'); if (f) { foCat = f.dataset.f; document.querySelectorAll('#foFilt button').forEach(x => x.setAttribute('aria-pressed', x === f)); renderForo(); }
});
$('#foSearch')?.addEventListener('input', e => { foQ = e.target.value.trim(); renderForo(); });
$('#foForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#foMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'tema', cat: $('#foCat').value, titulo: $('#foTitle').value.trim(), modelo: $('#foModel').value.trim(),
    texto: $('#foText').value.trim(), nombre: SES?.nombre || '', token: SES?.token || '', web: $('#foWeb').value };
  if (!SES) { paintSes(); return; }
  if (!d.titulo || !d.texto) { say(m, 'err', 'Rellena el título y el texto.'); return; }
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#foFotos'), 4);
    const j = await post({ ...d, fotos });
    e.target.reset(); m.innerHTML = ''; paintSes();
    await loadForo(); if (j.id) openTema(j.id);
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); renderForo(); return; }
    say(m, 'err', err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.');
  } finally { b.disabled = false; b.textContent = 'Publicar tema'; }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'foRep') return; e.preventDefault();
  const m = $('#frMsg'), b = e.target.querySelector('button[type=submit]');
  if (!SES) { renderForo(); return; }
  const d = { tipo:'respuesta', tema: foOpen, texto: $('#frText').value.trim(), nombre: SES.nombre,
    token: SES?.token || '', responde: foTo?.id || '', web: $('#frWeb').value };
  if (!d.texto) { say(m, 'err', 'Escribe tu respuesta.'); return; }
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const fotos = await photos($('#frFotos'), 3);
    const j = await post({ ...d, fotos });
    $('#frText').value = ''; foTo = null;
    await loadForo();
    const el = j.id && document.getElementById('rep-' + j.id); if (el) { el.scrollIntoView({ block:'center' }); el.classList.add('fo-flash'); }
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); renderForo(); return; }
    say(m, 'err', err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.');
    b.disabled = false; b.textContent = 'Publicar respuesta';
  }
});
{ const [v, id] = location.hash.slice(1).split('/'); if (v === 'mecanica' && id) foOpen = id; if (v === 'mercadillo' && id) mkOpen = id; }
paintSes(); renderForo(); loadForo(); loadMe();
})();
