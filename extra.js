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
  let r, j;
  try { r = await fetch(API, { method:'POST', body: JSON.stringify(data) }); } catch { throw new Error('red'); } // text/plain: sin preflight
  try { j = await r.json(); } catch { throw new Error('ocupado'); } // Google contesta con una página suya cuando no da abasto
  if (!j.ok) throw Object.assign(new Error(j.error || 'Error'), { msg: j.msg });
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
    if (await fotoMala(c)) { avisoFoto(f.name); throw new Error('foto'); }
    out.push({ name: f.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', data: c.toDataURL('image/jpeg', .82).split(',')[1] });
  }
  return out;
}

/* ---------- Filtro de contenido ---------- */
// Mismas palabras que en el servidor (backend/Codigo.gs, PROHIBIDAS).
const PROHIBIDAS = ['droga', 'drogas', 'marihuana', 'hachis', 'cocaina', 'farlopa', 'heroina', 'mdma', 'extasis', 'anfetamina', 'anfetas', 'cogollos', 'porros',
  'pistola', 'pistolas', 'revolver', 'escopeta', 'escopetas', 'rifle', 'municion', 'arma de fuego', 'armas de fuego', 'subfusil',
  'robada', 'robado', 'robadas', 'robados', 'de dudosa procedencia', 'bastidor limado', 'bastidor borrado', 'bastidor manipulado',
  'papeles falsos', 'documentacion falsa', 'matricula falsa', 'placa falsa',
  'porno', 'sexo', 'escort', 'prostituta', 'prostitucion', 'desnuda', 'desnudo', 'desnudas', 'follar', 'pajillera',
  'hijo de puta', 'hijoputa', 'maricon', 'subnormal', 'mongolo', 'sudaca', 'negrata'];
const normT = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]+/g, ' ');
const prohibido = (...a) => { const t = ' ' + normT(a.join(' ')) + ' '; return PROHIBIDAS.some(w => t.includes(' ' + w + ' ')); };
const PROHIBIDO_MSG = 'Tu texto tiene palabras que no se permiten en la web (drogas, armas, cosas robadas, contenido sexual o insultos). Revísalo, por favor. Mira las <a href="#reglamento" data-close>normas</a>.';
const FOTO_MAL = 'Una de las fotos no parece apropiada y no se ha subido. Si crees que es un error, prueba con otra foto o escríbenos.';
document.addEventListener('submit', e => {
  const f = e.target; if (!['foForm', 'foRep', 'mcForm', 'mkForm', 'upAcc', 'mmForm'].includes(f.id)) return;
  const campos = [...f.querySelectorAll('textarea, input:not([type]), input[type=text], input[type=search]')].filter(x => !x.classList.contains('hp'));
  if (!prohibido(...campos.map(x => x.value))) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const m = f.querySelector('[role=status]'); if (m) say(m, 'err', PROHIBIDO_MSG);
}, true);
// Revisión de fotos en el propio navegador (NSFWJS, modelo MobileNetV2 alojado en vendor/nsfw)
let nsfwP = null;
const cargaScript = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
function nsfwModelo(){
  if (!nsfwP) nsfwP = (async () => {
    const b = 'vendor/nsfw/';
    await cargaScript(b + 'models/mobilenet_v2/model.min.js'); await cargaScript(b + 'models/mobilenet_v2/group1-shard1of1.min.js'); await cargaScript(b + 'nsfwjs.min.js');
    return window.nsfwjs.load();
  })().catch(() => null);
  return nsfwP;
}
async function fotoMala(canvas){
  try {
    const m = await Promise.race([nsfwModelo(), new Promise(r => setTimeout(() => r(null), 25000))]); if (!m) return false;
    const p = {}; (await m.classify(canvas)).forEach(x => p[x.className] = x.probability);
    return (p.Porn || 0) + (p.Hentai || 0) > 0.6 || (p.Sexy || 0) > 0.9;
  } catch { return false; }
}
function avisoFoto(n){ try { showDlg(`<h3>Foto no permitida</h3><p>«${esc(n)}» no parece una foto apropiada para la web, así que no se ha subido nada.</p><p class="muted">La web revisa las fotos automáticamente antes de publicarlas. Si es un error, prueba con otra foto.</p><button class="btn" data-close>Vale</button>`); } catch {} }
document.addEventListener('change', e => { if (e.target.matches?.('input[type=file]') && e.target.files.length && e.target.id !== 'upFiles') nsfwModelo(); });
const SEGUR = {
  limite: 'Has hecho esto muchas veces seguidas. Espera un rato y prueba otra vez.',
  suspendida: 'Tu cuenta está en pausa por seguridad y ahora no puede publicar ni escribir. Si es un error, escríbenos a clasicas49ccordoba@gmail.com.',
  pausa: 'La web está en pausa por seguridad. Se puede ver todo, pero ahora no se puede publicar. Vuelve en un rato.',
  estafa: 'Tu texto tiene un enlace o una frase que se usa en estafas, y por seguridad no se ha publicado. Quítalo y prueba otra vez.' };
const errTxt = err => err.message === 'foto' ? FOTO_MAL : err.message === 'prohibido' ? PROHIBIDO_MSG : SEGUR[err.message] ? SEGUR[err.message] : err.message === 'ocupado' ? 'Hay mucha gente a la vez en la web. Espera unos segundos y prueba otra vez.' : err.message === 'red' ? 'No hay conexión. Prueba otra vez.' : null;

/* ---------- Denunciar ---------- */
const MOTIVOS = ['Foto inapropiada', 'Venta ilegal o cosa robada', 'Posible estafa', 'Insultos o acoso', 'Publicidad o spam', 'Otro motivo'];
const denBtn = (que, id, demo) => id && !demo ? `<button type="button" class="den-btn" data-den="${que}|${esc(id)}">⚑ Denunciar</button>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-den]'); if (!b) return;
  const [que, id] = b.dataset.den.split('|');
  if (!SES) { showDlg(`<h3>Denunciar</h3><p>Para denunciar tienes que entrar con tu cuenta. Así evitamos denuncias falsas.</p><div class="row"><a class="btn" href="#cuenta" data-close data-volver>Entrar o crear cuenta</a><button class="btn ghost" data-close>Cancelar</button></div>`); return; }
  showDlg(`<form id="denForm" data-que="${esc(que)}" data-id="${esc(id)}"><h3>Denunciar</h3><p>¿Qué pasa con esta publicación? Nos llega un aviso y la revisamos. Si la denuncian varias personas, se oculta sola mientras tanto.</p>
    <div class="den-mot">${MOTIVOS.map((m, i) => `<label><input type="radio" name="mot" value="${esc(m)}" ${i ? '' : 'checked'}> ${esc(m)}</label>`).join('')}</div>
    <label>Detalle (opcional)<textarea id="denTxt" rows="2" maxlength="500"></textarea></label>
    <div class="row"><button class="btn" type="submit">Enviar denuncia</button><button class="btn ghost" type="button" data-close>Cancelar</button></div><div id="denMsg" role="status"></div></form>`);
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'denForm') return; e.preventDefault();
  const f = e.target, b = f.querySelector('button[type=submit]'), m = $('#denMsg');
  b.disabled = true; b.textContent = 'Enviando…';
  try {
    const j = await post({ tipo:'denuncia', token: SES.token, que: f.dataset.que, id: f.dataset.id, motivo: f.mot.value, detalle: $('#denTxt').value.trim() });
    $('#dlgBody').innerHTML = `<h3>Gracias</h3><p>${j.ya ? 'Ya habías denunciado esta publicación. La estamos revisando.' : j.oculto ? 'Varias personas la han denunciado, así que ya está oculta mientras la revisamos.' : 'Hemos recibido tu denuncia y la revisaremos lo antes posible.'}</p><button class="btn" data-close>Vale</button>`;
    if (j.oculto) { f.dataset.que === 'anuncio' || f.dataset.que === 'comentario' ? loadAds() : loadForo(); }
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); $('#dlg').close(); return; }
    say(m, 'err', errTxt(err) || 'No se ha podido enviar. Prueba otra vez en un rato.'); b.disabled = false; b.textContent = 'Enviar denuncia';
  }
});
const offline = 'Todavía no está conectado el servidor de la web.';

/* ---------- Rutas: apuntarse y lista ---------- */
const next = window.C49_NEXT;
const pintaNext = () => { if (!next || !$('#rtTitle')) return;
  const [y, m, d] = next.date.split('-').map(Number), pasada = new Date(y, m - 1, d + 1) <= new Date();
  document.querySelector('#rtBox').parentElement.classList.toggle('is-past', pasada);
  $('#rtTitle').textContent = pasada ? 'La estamos preparando' : next.title;
  $('#rtWhen').textContent = pasada ? 'En cuanto haya fecha sale aquí y en el grupo de WhatsApp.' : next.prov + ' · ' + next.when + ' · ' + next.start;
  $('#rtCartel').innerHTML = pasada || !next.cartel ? '' : `<a class="rt-cartel" href="${esc(next.cartel)}" target="_blank" rel="noopener"><img src="${esc(next.cartel)}" alt="Cartel de ${esc(next.title)}. Se abre en grande" loading="lazy" width="1080" height="1350" referrerpolicy="no-referrer"></a>`;
  const rec = String(next.recorrido || '').split(/[,\n]+/).map(x => x.trim()).filter(Boolean);
  $('#rtExtra').innerHTML = pasada ? '' : `${rec.length > 1 ? `<b>Recorrido previsto</b><ol class="rt-rec">${rec.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${next.nota ? `<span class="rt-nota">${esc(next.nota)}</span>` : ''}${next.lugar ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(next.lugar + ', ' + next.prov)}" target="_blank" rel="noopener">Cómo llegar al punto de salida</a>` : ''}`; };
pintaNext();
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
// el teléfono va en la cuenta, no se pide en cada ruta
const telOk = v => /^\+?\d{9,15}$/.test(String(v).replace(/[\s().\-]/g, '').replace(/^00/, '+'));
const TEL_MAL = 'Pon un teléfono válido, con sus 9 cifras.';
$('#rtForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#rtMsg'), b = e.target.querySelector('button[type=submit]');
  const d = { tipo:'ruta', token: SES?.token || '', ruta: next.id, titulo: next.title, nombre: SES?.nombre || '', moto: $('#rtMoto').value.trim(),
    mas: $('#rtMas').value, web: $('#rtWeb').value };
  if (!SES) { paintSes(); return; }
  const txt = `Me apunto a la ${next.title} (${next.when}). ${d.nombre}${d.moto ? ', con la ' + d.moto : ''}${+d.mas ? ` y ${d.mas} más` : ''}.`;
  b.disabled = true; b.textContent = 'Apuntando…';
  try {
    const j = await post(d);
    say(m, 'ok', `${j.ya ? `Ya estabas apuntado, ${esc(d.nombre)}. Hemos guardado los cambios.` : `Apuntado, ${esc(d.nombre)}.`} Ahora avisa en el grupo de Rutas: <a class="btn" style="margin-top:8px" href="${wa(txt)}" target="_blank" rel="noopener">Avisar en el grupo de Rutas</a>`);
    loadList(); pintaNoVoy(true);
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); return; }
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline : 'No se ha podido guardar.') + ` Apúntate por WhatsApp: <a href="${wa(txt)}" target="_blank" rel="noopener">mandar mensaje al grupo de Rutas</a>.`);
  } finally { b.disabled = false; b.textContent = $('#rtNoVoy').hidden ? 'Apuntarme' : 'Guardar cambios'; }
});
loadList();
/* quitarse de la ruta: solo sale si estás apuntado con tu cuenta */
function pintaNoVoy(si, pregunta){ const x = $('#rtNoVoy'); if (!x) return; x.hidden = !si || !SES;
  const b = $('#rtForm button[type=submit]'); if (!b.disabled) b.textContent = x.hidden ? 'Apuntarme' : 'Guardar cambios'; if (!SES) $('#rtForm').reset();
  x.innerHTML = pregunta ? `<p><b>¿Te quitamos de la lista?</b></p><button type="button" class="btn" data-nv="si">Sí, quitarme</button><button type="button" class="btn ghost" data-nv="no">Sigo apuntado</button>`
    : `<p class="muted">Estás apuntado a esta salida.</p><button type="button" class="btn ghost" data-nv="q">Ya no voy</button>`; }
async function miraRuta(){ const id = next?.id, t = SES?.token; pintaNoVoy(false); if (!API || !t || !id) return;
  try { const j = await post({ tipo:'miRuta', token: t, ruta: id }); if (SES?.token === t && next.id === id) { pintaNoVoy(j.apuntado); if (j.apuntado && !$('#rtMoto').value) { $('#rtMoto').value = j.moto || ''; $('#rtMas').value = j.mas || 0; } } } catch {} }
$('#rtNoVoy')?.addEventListener('click', async e => {
  const b = e.target.closest('[data-nv]'); if (!b) return; const m = $('#rtMsg');
  if (b.dataset.nv !== 'si') { pintaNoVoy(true, b.dataset.nv === 'q'); return; }
  b.disabled = true; b.textContent = 'Quitando…';
  try { await post({ tipo:'noVoy', token: SES?.token || '', ruta: next.id, titulo: next.title });
    pintaNoVoy(false); say(m, 'ok', 'Ya no estás en la lista. Si cambias de idea, te puedes volver a apuntar.'); loadList();
  } catch (err) { if (err.message === 'cuenta') { setSes(null); return; } pintaNoVoy(true); say(m, 'err', errTxt(err) || 'No se ha podido quitar. Prueba otra vez en un rato.'); }
});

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
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline + ' Mándalo por WhatsApp mientras tanto.' : 'No se ha podido enviar. Prueba con menos fotos.'));
  } finally { b.disabled = false; b.textContent = 'Enviar petición'; }
});

/* ---------- Mercadillo: anuncios ---------- */

// ===== Ejemplos (se ven solo mientras no haya publicaciones reales) =====
const hAgo = h => new Date(Date.now() - h * 3600e3).toISOString();
const DEMO_TEMA = { id:'ejemplo', demo:true, cat:'Problema', titulo:'Mi Vespino AL se cala al soltar gas en caliente', modelo:'Vespino AL', nombre:'Paco (ejemplo)', fecha:hAgo(50), cuenta:true,
  texto:'En frío arranca a la primera, pero cuando lleva 10 minutos andando y suelto el gas en un semáforo se queda tiritando y se cala.\n\nHe limpiado el filtro del aire y la bujía está marrón clarita. ¿Por dónde sigo?', fotos:['img/ejemplo/motor.jpg'],
  respuestas:[
    { id:'e1', nombre:'Manoli (ejemplo)', fecha:hAgo(47), cuenta:true, texto:'Eso suele ser el ralentí. Con el motor caliente, gira el tornillo del ralentí media vuelta hasta que se quede estable. Si no mejora, desmonta el carburador y sopla el chiclé de baja: a la mía le pasaba exactamente igual.', fotos:[] },
    { id:'e2', nombre:'Paco (ejemplo)', fecha:hAgo(30), cuenta:true, responde:'e1', texto:'¡Era el chiclé! Estaba medio tapado. Lo he soplado, ajustado el ralentí y ya no se cala. Gracias.', fotos:['img/ejemplo/frontal.jpg'] },
    { id:'e3', nombre:'Rafa (ejemplo)', fecha:hAgo(6), cuenta:true, responde:'e2', texto:'Apuntado. Mira también que la goma del carburador no esté rajada, que si coge aire pasa lo mismo.', fotos:[] } ] };
const DEMO_AD = { id:'ejemplo', demo:true, tipo:'Vendo moto', titulo:'Vespino XE con papeles', modelo:'Vespino XE', precio:'650', prov:'Córdoba', zona:'Lucena', nombre:'Juan (ejemplo)', contacto:'', fecha:hAgo(28), cuenta:true,
  desc:'Funcionando y con papeles al día. Motor revisado este verano, ruedas nuevas. Se puede ver y probar.', fotos:['img/ejemplo/xe.jpg', 'img/ejemplo/fila.jpg'],
  comentarios:[
    { id:'c1', nombre:'Lola (ejemplo)', fecha:hAgo(20), cuenta:true, texto:'¿Sigue disponible? ¿Se podría ver el sábado por la mañana?' },
    { id:'c2', nombre:'Juan (ejemplo)', fecha:hAgo(18), cuenta:true, responde:'c1', texto:'Sí, sigue. El sábado sin problema, te escribo por privado para quedar.' } ] };
const findTema = id => id === 'ejemplo' ? DEMO_TEMA : TEMAS.find(x => x.id === id);
const findAd = id => id === 'ejemplo' ? DEMO_AD : ADS.find(x => x.id === id);
const demoNota = q => `<div class="demo-nota"><b>Esto es un ejemplo inventado</b> para que veas cómo funciona${q}. Aquí no se puede escribir. En cuanto alguien publique de verdad, el ejemplo desaparece de la lista.</div>`;
let MIS = [], misLoaded = false;
const estBadge = e => e === 'Reservado' ? '<span class="est est-r">Reservado</span>' : e === 'Vendido' ? '<span class="est est-v">Vendido</span>' : '';
const esMio = id => MIS.some(x => x.id === id);
let ADS = [], mkFilter = 'Todo', mkProvF = '', mkOpen = null, mkTo = null, mkLoaded = false;
function renderAds(){
  const box = $('#mkList'); if (!box) return;
  const pane = $('#mkAd'), tools = [$('#mkFilt'), box, document.querySelector('#v-mercadillo .two')];
  const a = mkOpen && findAd(mkOpen);
  if (mkOpen && !a && !mkLoaded) { box.innerHTML = '<p class="muted">Cargando anuncio…</p>'; return; }
  if (a) {
    tools.forEach(el => el && (el.hidden = true)); pane.hidden = false;
    const keep = $('#mcText')?.value || '';
    const coms = a.comentarios || [], byId = {}; coms.forEach(c => byId[c.id] = c);
    pane.innerHTML = `<button type="button" class="fo-back" data-ad-back>← Todos los anuncios</button>${a.demo ? demoNota(' un anuncio') : ''}
      ${esMio(a.id) ? panelDueno(a) : ''}<article class="fo-post">${estBadge(a.estado)}<span class="ad-t">${esc(a.tipo)}</span><span class="ad-loc">${a.zona ? esc(a.zona) + ', ' : ''}${esc(a.prov)}</span><h3>${esc(a.titulo)}</h3>
      ${a.modelo ? `<p class="muted">${esc(a.modelo)}</p>` : ''}${a.desc ? `<div class="fo-txt">${texto(a.desc)}</div>` : ''}${fotosHtml(a.fotos, 'fo-pics')}
      <p style="margin-top:12px"><b>${a.precio ? esc(a.precio) + ' €' : (a.tipo === 'Busco' ? '' : 'Precio a consultar')}</b> · ${esc(a.nombre)}${a.contacto ? ' · ' + esc(a.contacto) : ''} · ${hace(a.fecha)}</p>${msgBtn(a)}${denBtn('anuncio', a.id, a.demo)}</article>
      <h4>${coms.length ? coms.length + (coms.length === 1 ? ' comentario' : ' comentarios') : 'Sin comentarios todavía'}</h4>
      ${coms.map(c => { const q = c.responde && byId[c.responde];
        return `<div class="fo-rep" id="mc-${esc(c.id)}">${q ? `<a class="fo-quote" href="#mc-${esc(q.id)}" data-jump="mc-${esc(q.id)}">↪ En respuesta a <b>${esc(q.nombre)}</b>: «${esc(corto(q.texto, 80))}»</a>` : ''}
        <p class="muted"><b>${esc(c.nombre)}</b>${c.nombre === a.nombre ? ' <span class="pill">Anunciante</span>' : ''} · ${hace(c.fecha)}</p><div class="fo-txt">${texto(c.texto)}</div>
        <div class="fo-acts"><button type="button" class="fo-rbtn" data-mc-to="${esc(c.id)}">↩ Responder a ${esc(c.nombre)}</button>${denBtn('comentario', c.id, a.demo)}</div></div>`; }).join('')}
      ${a.demo ? demoNota(' un anuncio') : SES ? `<form id="mcForm" class="fo-repform" novalidate><h4>Escribe un comentario</h4>
          <div class="fo-to" id="mcTo" hidden></div>
          <label>Comentario<textarea id="mcText" rows="3" maxlength="1000" placeholder="¿Sigue disponible? ¿Lo mandas por correo?"></textarea></label>
          <p class="muted">Comentas como <b>${esc(SES.nombre)}</b>. Los comentarios los ve todo el mundo; para datos personales, usa el contacto del anuncio.</p>
          <button class="btn" type="submit">Publicar comentario</button><div id="mcMsg" role="status"></div></form>`
        : `<div class="acc-gate fo-repform"><p>Para comentar tienes que entrar con tu cuenta.</p><a class="btn" href="#cuenta" data-volver>Entrar o crear cuenta</a><span class="muted">Es gratis y tardas un minuto.</span></div>`}`;
    if ($('#mcText')) $('#mcText').value = keep; mcBar();
    return;
  }
  mkOpen = null; tools.forEach(el => el && (el.hidden = false)); pane.hidden = true;
  const list = (ADS.length || !mkLoaded ? ADS : [DEMO_AD]).filter(a => (mkFilter === 'Todo' || a.tipo === mkFilter) && (!mkProvF || a.prov === mkProvF));
  box.innerHTML = list.length ? list.map(a => `<article class="ad${a.demo ? ' is-demo' : ''}${a.estado === 'Vendido' ? ' is-sold' : ''}">${a.demo ? '<span class="demo-tag">Ejemplo</span>' : ''}${estBadge(a.estado)}
    ${a.fotos[0] ? `<img src="${esc(a.fotos[0])}" alt="${esc(a.titulo)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="ad-nophoto">Sin foto</div>'}
    <div class="ad-b"><span class="ad-t">${esc(a.tipo)}</span><span class="ad-loc">${a.zona ? esc(a.zona) + ', ' : ''}${esc(a.prov)}</span><h3>${esc(a.titulo)}</h3>
    ${a.modelo ? `<p class="muted">${esc(a.modelo)}</p>` : ''}${a.desc ? `<p>${esc(a.desc)}</p>` : ''}
    <div class="ad-f"><b>${a.precio ? esc(a.precio) + ' €' : (/^Busco/.test(a.tipo) ? '' : 'A consultar')}</b><span>${esc(a.nombre)}${a.contacto ? ' · ' + esc(a.contacto) : ''}</span></div>
    ${a.id ? `<button type="button" class="ad-c" data-ad="${esc(a.id)}">💬 ${(a.comentarios || []).length ? (a.comentarios.length + (a.comentarios.length === 1 ? ' comentario' : ' comentarios')) : 'Preguntar'}</button>` : ''}</div></article>`).join('')
    : `<p class="muted">${API ? (mkLoaded ? 'No hay anuncios con ese filtro.' : 'Cargando anuncios…') : 'Aquí saldrán los anuncios en cuanto esté conectado el servidor.'}</p>`;
}

/* ---------- Mis temas de Mecánica (solo lectura) ---------- */
let MIST = null;
async function loadMisTemas(){
  if (!SES || !API) return;
  try { const j = await post({ tipo:'misTemas', token: SES.token }); MIST = j.temas || []; } catch { return; }
  paintMisTemas();
}
function paintMisTemas(){
  const box = $('#acTemas'); if (!box) return;
  if (!SES) { box.innerHTML = ''; return; }
  if (!MIST) { box.innerHTML = '<p class="muted">Cargando…</p>'; return; }
  const item = t => `<a class="mt-item" href="#mecanica/${esc(t.id)}"><span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><b>${esc(t.titulo)}</b>
    <span class="muted">${t.respuestas} ${t.respuestas === 1 ? 'respuesta' : 'respuestas'}${t.misRespuestas ? ' · ' + t.misRespuestas + ' tuya' + (t.misRespuestas > 1 ? 's' : '') : ''} · ${hace(t.fecha)}</span></a>`;
  const ab = MIST.filter(t => t.mio), re = MIST.filter(t => !t.mio);
  box.innerHTML = MIST.length ? `${ab.length ? `<h4>Temas que has abierto</h4><div class="mt-list">${ab.map(item).join('')}</div>` : ''}
    ${re.length ? `<h4>Temas en los que has respondido</h4><div class="mt-list">${re.map(item).join('')}</div>` : ''}`
    : '<p class="muted">Todavía no has abierto ni respondido ningún tema. <a href="#mecanica">Ir a Mecánica</a></p>';
}

/* ---------- Gestionar mis anuncios ---------- */
async function loadMis(){
  if (!SES || !API) return;
  try { const j = await post({ tipo:'misAnuncios', token: SES.token }); MIS = j.anuncios || []; misLoaded = true; } catch (err) { if (err.message === 'cuenta') setSes(null); return; }
  paintMis(); if (mkOpen) renderAds();
}
const estBtns = a => `<div class="est-sel" role="group" aria-label="Estado del anuncio">${['Disponible', 'Reservado', 'Vendido'].map(e => `<button type="button" data-mis-est="${esc(a.id)}|${e}" aria-pressed="${(a.estado || 'Disponible') === e}">${e}</button>`).join('')}</div>`;
const visBtn = a => a.visible === 'NO' ? '<span class="muted">Oculto por la administración</span>' : `<button type="button" class="btn ghost sm" data-mis-vis="${esc(a.id)}|${a.visible === 'OCULTO' ? 'SI' : 'OCULTO'}">${a.visible === 'OCULTO' ? '👁 Volver a mostrar' : '🙈 Ocultar'}</button>`;
function panelDueno(pub){
  const a = MIS.find(x => x.id === pub.id) || pub;
  return `<div class="mis-panel"><b>Este anuncio es tuyo</b>${estBtns(a)}<div class="row"><button type="button" class="btn sm" data-mis-edit="${esc(a.id)}">✏️ Editar</button>${visBtn(a)}</div><div class="mis-msg" role="status"></div></div>`;
}
function paintMis(){
  const box = $('#acMis'); if (!box) return;
  if (!SES) { box.innerHTML = ''; return; }
  box.innerHTML = !misLoaded ? '<p class="muted">Cargando…</p>' : MIS.length ? MIS.map(a => `<div class="mis-item${a.visible !== 'SI' ? ' is-off' : ''}">
      ${a.fotos[0] ? `<img src="${esc(a.fotos[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="fo-noimg" aria-hidden="true">🏷️</span>'}
      <div class="mis-b"><b>${esc(a.titulo)}</b><span class="muted">${a.precio ? esc(a.precio) + ' € · ' : ''}${a.visible === 'OCULTO' ? 'Oculto' : a.visible === 'NO' ? 'Oculto por la administración' : 'Visible'} · ${a.comentarios} ${a.comentarios === 1 ? 'comentario' : 'comentarios'}</span>
      ${estBtns(a)}<div class="row"><button type="button" class="btn sm" data-mis-edit="${esc(a.id)}">✏️ Editar</button>${visBtn(a)}${a.visible === 'SI' ? `<a class="btn ghost sm" href="#mercadillo/${esc(a.id)}">Ver</a>` : ''}</div><div class="mis-msg" role="status"></div></div></div>`).join('')
    : '<p class="muted">Todavía no has puesto ningún anuncio. <a href="#mercadillo">Ir al Mercadillo</a></p>';
}
async function editarMio(id, cambios, el){
  const msg = el?.closest('.mis-panel, .mis-item, #misForm')?.querySelector('.mis-msg, [role=status]');
  try {
    await post({ tipo:'editarAnuncio', token: SES.token, id, cambios });
    const a = MIS.find(x => x.id === id); if (a) Object.assign(a, cambios);
    await Promise.all([loadMis(), loadAds()]); paintMis(); return true;
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); return false; }
    if (msg) say(msg, 'err', errTxt(err) || (err.message === 'oculto-admin' ? 'Este anuncio lo ha ocultado la administración. Escríbenos si crees que es un error.' : 'No se ha podido guardar. Prueba otra vez.'));
    return false;
  }
}
document.addEventListener('click', async e => {
  const es = e.target.closest('[data-mis-est]');
  if (es) { const [id, est] = es.dataset.misEst.split('|'); es.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === es)); es.parentElement.classList.add('busy'); await editarMio(id, { estado: est }, es); return; }
  const vi = e.target.closest('[data-mis-vis]');
  if (vi) { const [id, v] = vi.dataset.misVis.split('|'); vi.disabled = true; vi.textContent = 'Guardando…';
    if (await editarMio(id, { visible: v }, vi) && v === 'OCULTO' && mkOpen === id) { mkOpen = null; setHash('cuenta'); location.hash = '#cuenta'; } return; }
  const ed = e.target.closest('[data-mis-edit]');
  if (ed) { const a = MIS.find(x => x.id === ed.dataset.misEdit); if (!a) return;
    const provs = $('#mkProv') ? $('#mkProv').innerHTML : '';
    showDlg(`<form id="misForm" data-id="${esc(a.id)}"><h3>Editar anuncio</h3>
      <label>Tipo<select name="tipoAnuncio">${['Vendo pieza', 'Vendo moto', 'Busco'].map(t => `<option ${t === a.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Qué es<input name="titulo" required maxlength="80" value="${esc(a.titulo)}"></label>
      <label>Modelo de moto<input name="modelo" maxlength="50" value="${esc(a.modelo)}"></label>
      <label>Precio en euros<input name="precio" type="number" min="0" step="1" inputmode="numeric" value="${esc(a.precio)}"></label>
      <label>Provincia<select name="prov">${provs}</select></label>
      <label>Pueblo o zona<input name="zona" maxlength="40" value="${esc(a.zona)}"></label>
      <label>Detalles<textarea name="desc" rows="3" maxlength="600">${esc(a.desc)}</textarea></label>
      <label>Cómo te contactan<input name="contacto" required maxlength="80" value="${esc(a.contacto)}"></label>
      <p class="muted">Las fotos no se pueden cambiar. Si quieres otras, oculta este anuncio y pon uno nuevo.</p>
      <div class="row"><button class="btn" type="submit">Guardar cambios</button><button class="btn ghost" type="button" data-close>Cancelar</button></div><div role="status"></div></form>`);
    const f = $('#misForm'); f.prov.value = a.prov; }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'misForm') return; e.preventDefault();
  const f = e.target, b = f.querySelector('button[type=submit]'), m = f.querySelector('[role=status]');
  const c = {}; ['tipoAnuncio', 'titulo', 'modelo', 'precio', 'prov', 'zona', 'desc', 'contacto'].forEach(k => c[k] = f[k].value.trim());
  if (!c.titulo || !c.contacto) { say(m, 'err', 'Rellena qué es y cómo contactarte.'); return; }
  if (prohibido(c.titulo, c.modelo, c.zona, c.desc, c.contacto)) { say(m, 'err', PROHIBIDO_MSG); return; }
  b.disabled = true; b.textContent = 'Guardando…';
  if (await editarMio(f.dataset.id, c, b)) $('#dlg').close(); else { b.disabled = false; b.textContent = 'Guardar cambios'; }
});


/* ---------- Configuración de la web (textos, fotos y secciones) y panel de administrador ---------- */
window.C49_post = post;
window.C49_X = { post, get, photos, say, esc, errTxt, denBtn, MODELOS: () => Object.values(MODELOS), ses: () => SES };
const SECS = [['rutas', 'Rutas'], ['subir', 'Subir fotos'], ['reglamento', 'Reglamento'], ['tienda', 'Tienda'], ['mercadillo', 'Mercadillo'], ['mensajes', 'Mensajes'],
  ['mecanica', 'Mecánica'], ['taller', 'Taller 3D'], ['provincias', 'Provincias'], ['unete', 'Únete']];
let CFG = JSON.parse(localStorage.getItem('c49_cfg') || 'null') || { secciones: { tienda: false }, textos: {}, imagenes: {}, tienda: { envio: 6.9, recogida: true, precios: {} } };
const ORIG = {}, ORIGIMG = {};
document.querySelectorAll('[data-edit]').forEach(el => ORIG[el.dataset.edit] = el.innerHTML);
document.querySelectorAll('[data-img]').forEach(el => ORIGIMG[el.dataset.img] = el.getAttribute('src'));
function limpia(html){
  const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html').body.firstChild;
  const ok = { B:1, STRONG:1, I:1, EM:1, BR:1, A:1, SPAN:1 };
  (function walk(n){ [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) return;
    if (c.nodeType !== 1 || !ok[c.tagName]) { if (c.nodeType === 1 && /^(DIV|P)$/.test(c.tagName)) { walk(c); c.replaceWith(...(c.previousSibling ? [document.createElement('br')] : []), ...c.childNodes); } else c.replaceWith(document.createTextNode(c.textContent || '')); return; }
    [...c.attributes].forEach(a => { const keep = c.tagName === 'A' && (a.name === 'href' && /^(https?:|#|mailto:|tel:)/i.test(a.value) || a.name === 'target' || a.name === 'rel') || (c.tagName === 'SPAN' && a.name === 'class' && /^pill( [a-z])?$/.test(a.value)); if (!keep) c.removeAttribute(a.name); });
    walk(c); }); })(d);
  return d.innerHTML.replace(/(<br>)+$/, '');
}
function aplicaCfg(c){
  const T = c.textos || {};
  document.querySelectorAll('[data-edit]').forEach(el => { const k = el.dataset.edit; if (document.body.classList.contains('c49-edit')) return;
    el.innerHTML = k in T ? limpia(T[k]) : ORIG[k]; });
  const I = c.imagenes || {};
  document.querySelectorAll('[data-img]').forEach(el => { el.src = I[el.dataset.img] || ORIGIMG[el.dataset.img]; });
  const sec = c.secciones || {}, off = SECS.map(x => x[0]).filter(k => k === 'tienda' ? sec.tienda !== true : sec[k] === false);
  window.C49_OFF = off; window.C49_TIENDA = !off.includes('tienda');
  document.body.classList.toggle('tienda-on', window.C49_TIENDA);
  document.body.classList.toggle('owner', window.C49_TIENDA || !!localStorage.getItem('c49_dueno') || !!SES?.admin);
  document.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); const k = h === 'taller/' ? 'taller' : h.startsWith('#') ? h.slice(1).split('/')[0] : null;
    if (k && SECS.some(x => x[0] === k) && k !== 'tienda') a.classList.toggle('sec-off', off.includes(k)); });
  window.C49_CFG = c; window.C49_renderShop?.(); window.C49_TEMAS?.pon(T['tema-web']);
  try { window.C49_reels(T.reels ? JSON.parse(T.reels) : null); } catch { window.C49_reels(); }
  try { window.C49_hechas(JSON.parse(T['rutas-hechas'] || '[]'), JSON.parse(T['rutas-fuera'] || '[]')); } catch {}
  try { if (T['ruta-proxima']) { const id = next.id; if (window.C49_setNext(JSON.parse(T['ruta-proxima']))) { pintaNext(); if (next.id !== id) { loadList(); miraRuta(); } } } } catch {}
  const v = location.hash.slice(1).split('/')[0];
  if (v && !document.querySelector('#v-' + CSS.escape(v) + '.on') && document.getElementById('v-' + v)) dispatchEvent(new HashChangeEvent('hashchange'));
}
async function cargaCfg(){
  aplicaCfg(CFG);
  if (!API) return;
  try { const j = await get({ list:'config' }); if (j.ok && j.config) { CFG = j.config; window.C49_PP = j.paypal; localStorage.setItem('c49_cfg', JSON.stringify(CFG)); aplicaCfg(CFG); } } catch {}
}
// --- modo administrador ---
let BORR = null; // cambios sin guardar
const nCambios = () => BORR ? Object.keys(BORR.textos).length + Object.keys(BORR.imagenes).length + (BORR.otros ? 1 : 0) : 0;
function pintaAdmin(){
  const on = !!SES?.admin, antes = window.C49_ADMIN; window.C49_ADMIN = on; if (on !== !!antes && typeof CFG !== 'undefined') setTimeout(() => aplicaCfg(CFG));
  let b = $('#admBar');
  if (!on) { b?.remove(); document.body.classList.remove('c49-edit', 'c49-admin'); return; }
  document.body.classList.add('c49-admin', 'owner');
  if (!b) { b = document.createElement('div'); b.id = 'admBar'; b.className = 'adm-bar'; document.body.appendChild(b); }
  const ed = document.body.classList.contains('c49-edit'), n = nCambios();
  b.innerHTML = `<span class="adm-t">⚙️ Administrador</span>
    <button type="button" data-adm="edit" aria-pressed="${ed}">${ed ? '✏️ Editando: pulsa un texto o una foto' : '✏️ Editar textos y fotos'}</button>
    <button type="button" data-adm="secs">🧩 Secciones y tienda</button><button type="button" data-adm="ruta">📅 Próxima ruta</button><button type="button" data-adm="tema">🎨 Tema</button><button type="button" data-adm="reels">🎬 Reels</button><button type="button" data-club-codigos>🎫 Sellos</button><button type="button" data-adm="pedidos">📦 Pedidos</button><button type="button" data-seguridad>🛡️ Seguridad</button>
    ${n ? `<button type="button" class="adm-save" data-adm="save">💾 Guardar ${n} cambio${n > 1 ? 's' : ''}</button><button type="button" data-adm="undo">Descartar</button>` : ''}`;
}
function modoEdicion(on){
  document.body.classList.toggle('c49-edit', on);
  if (on && !BORR) BORR = { textos: {}, imagenes: {} };
  document.querySelectorAll('[data-edit]').forEach(el => { if (on) { el.contentEditable = 'true'; el.spellcheck = true; } else el.removeAttribute('contenteditable'); });
  pintaAdmin();
}
document.addEventListener('input', e => { const el = e.target.closest?.('[data-edit]'); if (!el || !document.body.classList.contains('c49-edit')) return;
  BORR.textos[el.dataset.edit] = limpia(el.innerHTML); clearTimeout(pintaAdmin.t); pintaAdmin.t = setTimeout(pintaAdmin, 300); });
document.addEventListener('paste', e => { if (!e.target.closest?.('[data-edit][contenteditable]')) return; e.preventDefault();
  document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest?.('[data-edit][contenteditable]') && /^(H[1-4]|A)$/.test(e.target.tagName)) e.preventDefault(); });
document.addEventListener('click', async e => {
  if (document.body.classList.contains('c49-edit')) {
    const ed = e.target.closest('[data-edit]'); if (ed && (ed.tagName === 'A' || ed.closest('a') || e.target.closest('a'))) { e.preventDefault(); e.stopImmediatePropagation(); }
    const im = e.target.closest('img[data-img]');
    if (im) { e.preventDefault(); e.stopImmediatePropagation(); cambiaFoto(im.dataset.img); return; }
  }
  const a = e.target.closest('[data-adm]'); if (!a) return;
  const k = a.dataset.adm;
  if (k === 'edit') modoEdicion(!document.body.classList.contains('c49-edit'));
  if (k === 'secs') dlgSecciones();
  if (k === 'pedidos') dlgPedidos();
  if (k === 'ruta') dlgRuta();
  if (k === 'tema') dlgTema();
  if (k === 'reels') dlgReels();
  if (k === 'undo') { BORR = null; modoEdicion(false); aplicaCfg(CFG); }
  if (k === 'save') guardaCfg(a);
}, true);
function cambiaFoto(key){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { if (!inp.files[0]) return;
    showDlg('<h3>Subiendo foto…</h3><p class="muted">Un momento.</p>');
    try { const [f] = await photos(inp, 1); const j = await post({ tipo:'subirImagen', token: SES.token, foto: f });
      BORR.imagenes[key] = j.url; document.querySelectorAll(`[data-img="${key}"]`).forEach(i => i.src = j.url); $('#dlg').close(); pintaAdmin();
    } catch (err) { $('#dlgBody').innerHTML = `<h3>No se ha podido subir</h3><p>${esc(errTxt(err) || 'Prueba con otra foto.')}</p><button class="btn" data-close>Vale</button>`; } };
  inp.click();
}
async function guardaCfg(btn){
  const nueva = { ...CFG, textos: { ...CFG.textos, ...(BORR?.textos || {}) }, imagenes: { ...CFG.imagenes, ...(BORR?.imagenes || {}) } };
  if (BORR?.otros) Object.assign(nueva, BORR.otros);
  for (const k in nueva.textos) if (nueva.textos[k] === limpia(ORIG[k] || '')) delete nueva.textos[k];
  if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
  try { const j = await post({ tipo:'guardarConfig', token: SES.token, config: nueva }); CFG = j.config; localStorage.setItem('c49_cfg', JSON.stringify(CFG)); BORR = null; modoEdicion(false); aplicaCfg(CFG);
    showDlg('<h3>Cambios guardados</h3><p>Ya los ve todo el mundo.</p><button class="btn" data-close>Vale</button>'); return true;
  } catch (err) { showDlg(`<h3>No se ha podido guardar</h3><p>${esc(err.message === 'admin' ? 'Tu cuenta no es de administrador.' : 'Prueba otra vez en un momento.')}</p><button class="btn" data-close>Vale</button>`); pintaAdmin(); return false; }
}
function dlgSecciones(){
  const sec = CFG.secciones || {}, T = CFG.tienda || {}, P = T.precios || {};
  const prods = [['tee-al','Camiseta Vespino AL',18],['tee-alx','Camiseta Vespino ALX negra',18],['tee-gl','Camiseta Vespino GL',18],['tee-sc','Camiseta Vespino SC',18],['tee-derbi','Camiseta Derbi Botón Rojo',18],['tee-box','Camiseta Derbi Box',18],['sud-cap','Sudadera con capucha',32],['gorro','Gorro con escudo',22]];
  showDlg(`<form id="admSecs"><h3>Secciones y tienda</h3>
    <p class="muted">Las secciones apagadas desaparecen del menú y de la portada para todo el mundo. Tú las sigues viendo.</p>
    <div class="adm-grid">${SECS.map(([k, n]) => `<label class="ac-check"><input type="checkbox" name="s_${k}" ${(k === 'tienda' ? sec.tienda === true : sec[k] !== false) ? 'checked' : ''}> ${n}</label>`).join('')}</div>
    <h4>Tienda</h4>
    <p class="muted">PayPal: ${window.C49_PP ? `<b>conectado</b> (${window.C49_PP.env === 'live' ? 'cobros reales' : 'modo de pruebas'})` : '<b>sin conectar</b>. Mira las instrucciones que te he pasado.'}</p>
    <label>Gastos de envío (€)<input name="envio" type="number" min="0" step="0.01" value="${esc(T.envio ?? 6.9)}"></label>
    <label>Margen en las prendas a medida (% sobre lo que cobra Positivos)<input name="margen" type="number" min="0" max="300" step="1" value="${esc(T.margen ?? 30)}"></label>
    <label class="ac-check"><input type="checkbox" name="recogida" ${T.recogida !== false ? 'checked' : ''}> Permitir recogida gratis en la quedada</label>
    <details><summary>Precios de los productos</summary><div class="adm-grid">${prods.map(([id, n, d]) => `<label>${esc(n)}<input name="p_${id}" type="number" min="1" step="0.5" value="${esc(P[id] || d)}"></label>`).join('')}</div></details>
    <details><summary>Restaurar textos y fotos originales</summary><p class="muted">Borra todos los cambios de textos y fotos que hayas hecho y deja la web como estaba.</p><button type="button" class="btn ghost" data-adm-reset>Restaurar todo</button></details>
    <div class="row"><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" data-close>Cancelar</button></div></form>`);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'admSecs') return; e.preventDefault(); const f = e.target;
  const secciones = {}; SECS.forEach(([k]) => secciones[k] = f['s_' + k].checked);
  const precios = {}; [...f.querySelectorAll('[name^=p_]')].forEach(i => { if (+i.value > 0) precios[i.name.slice(2)] = +i.value; });
  BORR = BORR || { textos: {}, imagenes: {} }; BORR.otros = { secciones, tienda: { envio: Math.max(0, +f.envio.value || 0), recogida: f.recogida.checked, margen: Math.max(0, +f.margen.value || 0), precios } };
  await guardaCfg(f.querySelector('button[type=submit]'));
});
document.addEventListener('click', async e => { if (!e.target.closest('[data-adm-reset]')) return;
  BORR = { textos: {}, imagenes: {}, otros: { textos: {}, imagenes: {} } }; CFG = { ...CFG, textos: {}, imagenes: {} };
  aplicaCfg(CFG); await guardaCfg(e.target); });
function dlgRuta(){
  const p = $('#rtTitle') ? next : {};
  showDlg(`<form id="admRuta" novalidate><h3>Próxima ruta</h3>
    <p class="muted">Sale en la portada y en Rutas al momento. Si cambias el día, la lista de apuntados empieza de cero.</p>
    <label>Nombre<input name="title" maxlength="60" value="${esc(p.title || '')}"></label>
    <label>Día<input name="date" type="date" value="${esc(p.date || '')}"></label>
    <label>Hora de quedada (opcional)<input name="quedada" type="time" value="${esc(p.quedada || '')}"></label>
    <label>Hora de salida (déjala vacía si no se sabe)<input name="hora" type="time" value="${esc(p.hora || '')}"></label>
    <label>Punto de salida<input name="lugar" maxlength="100" value="${esc(p.lugar || '')}" placeholder="Gasolinera de El Higuerón"></label>
    <label>Provincia<select name="prov">${[...document.querySelectorAll('#mkProv option')].map(o => `<option${o.value === p.prov ? ' selected' : ''}>${esc(o.value)}</option>`).join('')}</select></label>
    <label>Recorrido (opcional, separa los sitios con comas)<textarea name="recorrido" rows="3" maxlength="600">${esc(p.recorrido || '')}</textarea></label>
    <label>Nota (opcional)<input name="nota" maxlength="200" value="${esc(p.nota || '')}" placeholder="Unos 60 km. Traed bocadillo."></label>
    <label>Cartel (opcional${p.cartel ? '; ya hay uno puesto' : ''})<input name="cartel" type="file" accept="image/*"></label>
    <div id="admRutaMsg" role="status"></div>
    <div class="row"><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" data-close>Cancelar</button></div></form>`);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'admRuta') return; e.preventDefault(); const f = e.target.elements;
  if (!f.title.value.trim() || !f.date.value) { say($('#admRutaMsg'), 'err', 'Pon al menos el nombre y el día.'); return; }
  const o = {}; ['title', 'date', 'quedada', 'hora', 'lugar', 'prov', 'recorrido', 'nota'].forEach(k => o[k] = f[k].value.trim());
  const b = e.target.querySelector('button[type=submit]'); if (o.date === next.date) o.cartel = next.cartel || '';
  if (f.cartel.files[0]) { b.disabled = true; b.textContent = 'Subiendo el cartel…';
    try { o.cartel = await subeFoto(f.cartel); } catch (err) { b.disabled = false; b.textContent = 'Guardar'; say($('#admRutaMsg'), 'err', errTxt(err) || 'No se ha podido subir el cartel. Prueba con otra imagen.'); return; } }
  BORR = BORR || { textos: {}, imagenes: {} }; BORR.textos['ruta-proxima'] = JSON.stringify(o);
  // la que había: si ya se hizo pasa a «Salidas anteriores»; si solo ha cambiado de día, no
  if (next.date && next.date !== o.date) { const T = CFG.textos || {}, lee = k => { try { return JSON.parse(T[k] || '[]'); } catch { return []; } };
    const [y, mm, d] = next.date.split('-').map(Number), hecha = new Date(y, mm - 1, d + 1) <= new Date();
    if (hecha) BORR.textos['rutas-hechas'] = JSON.stringify([...lee('rutas-hechas').filter(x => x.date !== next.date), { date: next.date, title: next.title, prov: next.prov, cartel: next.cartel || '' }].slice(-20));
    BORR.textos['rutas-fuera'] = JSON.stringify([...lee('rutas-fuera').filter(x => x !== next.id), ...(hecha ? [] : [next.id])].filter(x => x !== 'r-' + o.date).slice(-20)); }
  await guardaCfg(b);
});
async function subeFoto(inp){ const [f] = await photos(inp, 1); if (!f) throw new Error('vacio'); return (await post({ tipo:'subirImagen', token: SES.token, foto: f })).url; }
function dlgReels(){
  const L = window.C49_REELS || [];
  showDlg(`<form id="admReels" novalidate><h3>Reels de la portada</h3>
    <p class="muted">Añade el último que hayas subido. Se pone el primero, y el más antiguo de los tres se quita.</p>
    <label>Enlace del reel en Instagram<input name="u" type="url" placeholder="https://www.instagram.com/reel/..."></label>
    <label>Título<input name="t" maxlength="70" placeholder="Tu 49 por dentro"></label>
    <label>Portada (foto vertical)<input name="f" type="file" accept="image/*"></label>
    <div id="admReelsMsg" role="status"></div>
    <div class="row"><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" data-close>Cancelar</button></div>
    <h4>Los que salen ahora</h4><ol>${L.map(x => `<li>${esc(x.t)}</li>`).join('')}</ol></form>`);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'admReels') return; e.preventDefault(); const f = e.target.elements, m = $('#admReelsMsg'), b = e.target.querySelector('button[type=submit]');
  const u = f.u.value.trim().split(/[?#]/)[0], t = f.t.value.trim();
  if (!/^https:\/\/(www\.)?instagram\.com\/([\w.]+\/)?(reel|reels|p)\/[\w-]+/.test(u)) { say(m, 'err', 'Pega el enlace del reel: en Instagram, Compartir → Copiar enlace.'); return; }
  if (!t || !f.f.files[0]) { say(m, 'err', 'Pon el título y la foto de portada.'); return; }
  b.disabled = true; b.textContent = 'Subiendo la portada…';
  try { const foto = await subeFoto(f.f); BORR = BORR || { textos: {}, imagenes: {} };
    BORR.textos.reels = JSON.stringify([{ t, u, f: foto }, ...(window.C49_REELS || []).filter(x => x.u !== u)].slice(0, 3)); await guardaCfg(b);
  } catch (err) { b.disabled = false; b.textContent = 'Guardar'; say(m, 'err', errTxt(err) || 'No se ha podido subir la portada. Prueba con otra foto.'); }
});
function dlgTema(){
  const M = window.C49_TEMAS; if (!M) return; const hoy = M.deFecha(), v = M.elegido();
  const op = (k, n, t, c = '') => `<label class="${c}"><input type="radio" name="tema" value="${k}"${k === v ? ' checked' : ''}><span class="tm-mu"></span><b>${n}</b><small>${t}</small></label>`;
  showDlg(`<form id="admTema"><h3>Tema de la web</h3>
    <p class="muted">Pulsa uno y lo verás detrás de esta ventana. Nadie más lo ve hasta que guardes.</p>
    <div class="tm-lista" role="radiogroup" aria-label="Tema de la web">${op('auto', 'Automático', 'Cada tema sale solo en sus fechas. Hoy toca: ' + (hoy ? M.lista[hoy].n : 'ninguno') + '.', hoy ? 'tm-' + hoy : 'tm-nada')}${op('no', 'Sin tema', 'La web normal, sin adornos.', 'tm-nada')}${Object.entries(M.lista).map(([k, t]) => op(k, t.n, 'En automático: ' + t.f[0].toLowerCase() + t.f.slice(1) + '.', 'tm-' + k)).join('')}</div>
    <p class="muted">Si eliges uno a mano, se queda puesto hasta que lo cambies.</p>
    <div class="row"><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" data-close>Cancelar</button></div></form>`);
}
document.addEventListener('change', e => { if (e.target.name === 'tema' && e.target.closest('#admTema')) window.C49_TEMAS.prueba(e.target.value); });
$('#dlg').addEventListener('close', () => window.C49_TEMAS?.prueba());
document.addEventListener('submit', async e => {
  if (e.target.id !== 'admTema') return; e.preventDefault();
  BORR = BORR || { textos: {}, imagenes: {} }; BORR.textos['tema-web'] = e.target.elements.tema.value; window.C49_TEMAS.limpia();
  await guardaCfg(e.target.querySelector('button[type=submit]')); window.C49_TEMAS.prueba();
});
async function dlgPedidos(){
  showDlg('<h3>Pedidos de la tienda</h3><p class="muted">Cargando…</p>');
  try { await window.C49_pedidosAdmin($('#dlgBody'));
  } catch { $('#dlgBody').innerHTML = '<h3>Pedidos</h3><p>No se han podido cargar.</p><button class="btn" data-close>Cerrar</button>'; }
}

/* ---------- Mensajes privados ---------- */
let CHATS = [], msgOpen = null, chatsLoaded = false, pendiente = null;
const msgBtn = a => a.demo || !a.id ? '' : (SES && esMio(a.id)) ? '' : !a.cuenta ? '' :
  `<button type="button" class="btn sm msg-go" data-msg-ad="${esc(a.id)}">✉️ Mensaje privado a ${esc(a.nombre)}</button>`;
async function loadChats(){
  if (!SES || !API) return;
  try { const j = await post({ tipo:'chats', token: SES.token }); CHATS = j.chats || []; chatsLoaded = true; }
  catch (err) { if (err.message === 'cuenta') setSes(null); return; }
  paintChats();
}
function paintChats(){
  const nav = $('#navMsg'), n = $('#msgN'); if (!nav) return;
  nav.hidden = !SES;
  const sin = CHATS.reduce((t, c) => t + (c.conv === msgOpen && document.querySelector('#v-mensajes.on') ? 0 : c.sinLeer), 0);
  n.hidden = !sin; n.textContent = sin > 9 ? '9+' : sin;
  const mn = $('#menuN'); if (mn) { mn.hidden = !sin; mn.textContent = n.textContent; }
  if (document.querySelector('#v-mensajes.on')) renderMsgs();
}
function renderMsgs(){
  const list = $('#msgList'), chat = $('#msgChat'); if (!list) return;
  if (!SES) { list.innerHTML = ''; chat.innerHTML = ''; return; }
  const all = pendiente && !CHATS.some(c => c.conv === pendiente.conv) ? [pendiente, ...CHATS] : CHATS;
  $('#msgApp').classList.toggle('has-open', !!msgOpen);
  list.innerHTML = !chatsLoaded ? '<p class="muted">Cargando…</p>' : all.length ? all.map(c => { const u = c.mensajes[c.mensajes.length - 1];
    return `<button type="button" class="msg-it${c.conv === msgOpen ? ' on' : ''}" data-conv="${esc(c.conv)}">
      ${c.foto ? `<img src="${esc(c.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="fo-noimg" aria-hidden="true">🏷️</span>'}
      <span class="msg-it-b"><b>${esc(c.con)}</b><span class="muted">${esc(corto(c.titulo, 40))}</span><span class="msg-last">${u ? (u.mio ? 'Tú: ' : '') + esc(corto(u.texto, 50)) : 'Nueva conversación'}</span></span>
      ${c.sinLeer && c.conv !== msgOpen ? `<span class="nbadge">${c.sinLeer}</span>` : ''}</button>`; }).join('')
    : '<p class="muted">Todavía no tienes mensajes. Entra en un anuncio del <a href="#mercadillo">Mercadillo</a> y pulsa «✉️ Mensaje privado».</p>';
  const c = all.find(x => x.conv === msgOpen);
  if (!c) { chat.innerHTML = all.length ? '<p class="muted msg-empty">Elige una conversación.</p>' : ''; return; }
  const keep = $('#msgText')?.value || '';
  chat.innerHTML = `<div class="msg-head"><button type="button" class="fo-back msg-back" data-msg-back>← Conversaciones</button>
      <a class="msg-ad" href="#mercadillo/${esc(c.anuncio)}">${c.foto ? `<img src="${esc(c.foto)}" alt="" referrerpolicy="no-referrer">` : ''}<span><b>${esc(c.titulo)}</b><span class="muted">${c.precio ? esc(c.precio) + ' € · ' : ''}${c.soyDueno ? 'Tu anuncio' : 'Anuncio de ' + esc(c.con)}${c.estado && c.estado !== 'Disponible' ? ' · ' + esc(c.estado) : ''}</span></span></a></div>
    <div class="msg-body" id="msgBody">${c.mensajes.length ? c.mensajes.map(m => `<div class="msg-b${m.mio ? ' mio' : ''}"><div>${texto(m.texto)}</div><small>${hace(m.fecha)}${m.mio && m.leido ? ' · Visto' : ''}</small></div>`).join('')
      : `<p class="muted">Escribe a ${esc(c.con)} sobre «${esc(c.titulo)}». Lo veréis vosotros dos, no es público.</p>`}</div>
    <form id="msgForm" class="msg-form" novalidate><textarea id="msgText" rows="2" maxlength="1500" placeholder="Escribe un mensaje…" aria-label="Mensaje"></textarea><button class="btn" type="submit">Enviar</button><div id="msgMsg" role="status"></div></form>
    <p class="muted msg-safe">Consejo: queda en un sitio público para ver la moto o la pieza y no pagues por adelantado a desconocidos.</p>`;
  $('#msgText').value = keep;
  const b = $('#msgBody'); b.scrollTop = b.scrollHeight;
  if (c.sinLeer) { c.sinLeer = 0; post({ tipo:'leido', token: SES.token, conv: c.conv }).catch(() => {}); paintChats(); }
}
addEventListener('c49:route', e => { const [v, id] = String(e.detail || '').split('/'); if (v !== 'mensajes') return;
  msgOpen = id || null; renderMsgs(); loadChats(); });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-msg-ad]');
  if (g) { if (!SES) { location.hash = '#cuenta'; return; }
    const a = findAd(g.dataset.msgAd); if (!a) return; const conv = a.id + '_' + SES.id;
    if (!CHATS.some(c => c.conv === conv)) pendiente = { conv, nuevo: true, anuncio: a.id, titulo: a.titulo, foto: a.fotos[0] || '', precio: a.precio, estado: a.estado, soyDueno: false, con: a.nombre, mensajes: [], sinLeer: 0 };
    location.hash = '#mensajes/' + conv; setTimeout(() => $('#msgText')?.focus(), 200); return; }
  const it = e.target.closest('[data-conv]'); if (it) { msgOpen = it.dataset.conv; setHash('mensajes/' + msgOpen); renderMsgs(); return; }
  if (e.target.closest('[data-msg-back]')) { msgOpen = null; setHash('mensajes'); renderMsgs(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'msgForm') return; e.preventDefault();
  const t = $('#msgText').value.trim(), m = $('#msgMsg'), b = e.target.querySelector('button'); if (!t) return;
  const c = (pendiente && pendiente.conv === msgOpen) ? pendiente : CHATS.find(x => x.conv === msgOpen); if (!c) return;
  if (prohibido(t)) { say(m, 'err', PROHIBIDO_MSG); return; }
  b.disabled = true;
  try {
    await post({ tipo:'mensaje', token: SES.token, anuncio: c.anuncio, conv: c.nuevo ? '' : c.conv, texto: t });
    $('#msgText').value = ''; if (c.nuevo) pendiente = null; await loadChats();
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); return; }
    say(m, 'err', errTxt(err) || (err.message === 'sin-cuenta' ? 'Este anuncio es antiguo y su autor no tiene cuenta. Usa el contacto del anuncio.' : 'No se ha podido enviar. Prueba otra vez.'));
  } finally { b.disabled = false; }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'msgText' && matchMedia('(hover:hover)').matches) { e.preventDefault(); $('#msgForm').requestSubmit(); } });
setInterval(() => { if (SES && document.visibilityState === 'visible' && (document.querySelector('#v-mensajes.on') || Date.now() % 60000 < 20000)) loadChats(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && SES) loadChats(); });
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
  if (t) { if (!SES && mkOpen !== 'ejemplo') { document.querySelector('#mkAd .acc-gate')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
    const a = findAd(mkOpen); if (a?.demo) { document.querySelector('#mkAd .demo-nota:last-child, #mkAd .demo-nota')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; } const c = a && a.comentarios.find(x => x.id === t.dataset.mcTo);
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
    say(m, 'err', errTxt(err) || 'No se ha podido publicar. Prueba otra vez en un rato.'); b.disabled = false; b.textContent = 'Publicar comentario';
  }
});
document.addEventListener('click', e => { const f = e.target.closest('#mkFilt button[data-f]'); if (!f) return;
  mkFilter = f.dataset.f; document.querySelectorAll('#mkFilt button[data-f]').forEach(x => x.setAttribute('aria-pressed', x === f)); renderAds(); });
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
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline : 'No se ha podido publicar en la web.') + ` Puedes mandarlo al grupo igualmente: <a href="${wa(txt)}" target="_blank" rel="noopener">abrir WhatsApp</a>.`);
  } finally { b.disabled = false; b.textContent = 'Publicar anuncio'; }
});
loadAds();

/* ---------- Cuentas ---------- */
const SKEY = 'c49_sesion';
let SES = null; try { SES = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch {}
function setSes(x){ SES = x; pintaAdmin(); if (!x) { MIS = []; paintMis(); MIST = null; paintMisTemas(); CHATS = []; paintChats(); } else if (!CHATS.length) loadChats(); if (x) localStorage.setItem(SKEY, JSON.stringify(x)); else localStorage.removeItem(SKEY); paintSes(); miraRuta(); }
function paintSes(){
  document.body.classList.toggle('con-sesion', !!SES);
  const n = $('#navCuenta'); if (n) n.textContent = SES ? SES.nombre.split(' ')[0] : 'Entrar';
  if ($('#acOut')) { $('#acOut').hidden = !!SES; $('#acIn').hidden = !SES; }
  if (SES) { $('#acName').textContent = SES.nombre; $('#acEmail').textContent = SES.email; }
  document.querySelectorAll('[data-gate]').forEach(g => { g.hidden = !!SES; const f = document.getElementById(g.dataset.gate); if (f) f.hidden = !SES; });
  document.querySelectorAll('.acc-who').forEach(p => { p.innerHTML = SES ? `Como <b>${esc(SES.nombre)}</b> · <a href="#cuenta">no soy yo</a>` : ''; });
  if (foOpen) renderForo();
  if (typeof mkOpen !== 'undefined' && mkOpen) renderAds();
  paintChats();
  dispatchEvent(new CustomEvent('c49:sesion'));
}
const MODELOS = { al:'Vespino AL', alx:'Vespino ALX', xe:'Vespino XE', nl:'Vespino NL', nlx:'Vespino NLX', f9:'Vespino F9', f18:'Vespino F18',
  velo:'Vespino Velofax', l:'Vespino L', gl:'Vespino GL', sc:'Vespino SC', sca:'Vespino SCA', fds:'Derbi FDS 50', variant:'Derbi Variant Start', box:'Derbi Variant Box', rojo:'Derbi Variant Botón Rojo',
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
    setSes({ ...SES, id: j.usuario.id, nombre: j.usuario.nombre, email: j.usuario.email, admin: !!j.usuario.admin });
    if ($('#acTel') && document.activeElement !== $('#acTel')) $('#acTel').value = j.usuario.telefono || '';
    if ($('#acAvisos')) $('#acAvisos').checked = !!j.usuario.avisos;
    if ($('#acAvisosMk')) $('#acAvisosMk').checked = j.usuario.avisosMerca !== false;
    paintMotos(j.motos); loadMis(); loadMisTemas();
  } catch (err) { if (err.message === 'sesion') setSes(null); }
}
async function acceder(form, data, msgSel){
  const m = $(msgSel), b = form.querySelector('button[type=submit]'), t = b.textContent;
  b.disabled = true; b.textContent = 'Un momento…';
  try {
    const j = await post(data); if (j.disp) localStorage.setItem('c49_disp', JSON.stringify([j.usuario.email, j.disp])); $('#inCodBox').hidden = true;
    setSes({ token: j.token, id: j.usuario.id, nombre: j.usuario.nombre, email: j.usuario.email });
    form.reset(); m.innerHTML = ''; loadMe();
    const back = sessionStorage.getItem('c49_volver'); sessionStorage.removeItem('c49_volver');
    if (back && back !== '#cuenta') location.hash = back; else window.scrollTo(0, 0);
  } catch (err) {
    if (err.message === 'codigo') { $('#inCodBox').hidden = false; $('#inCod').value = ''; $('#inCod').focus(); say(m, 'ok', esc(err.msg)); return; } // administrador en un aparato nuevo
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline : esc(err.message)));
  } finally { b.disabled = false; b.textContent = t; }
}
$('#inForm')?.addEventListener('submit', e => { e.preventDefault();
  const email = $('#inEmail').value.trim(), clave = $('#inPass').value;
  if (!email || !clave) { say($('#inMsg'), 'err', 'Pon tu correo y tu contraseña.'); return; }
  let disp = ''; try { const x = JSON.parse(localStorage.getItem('c49_disp') || '[]'); if (x[0] === email.toLowerCase()) disp = x[1]; } catch {}
  acceder(e.target, { tipo:'entrar', email, clave, disp, codigo: $('#inCodBox').hidden ? '' : $('#inCod').value.trim() }, '#inMsg'); });
$('#upAcc')?.addEventListener('submit', e => { e.preventDefault();
  const nombre = $('#regName').value.trim(), email = $('#regEmail').value.trim(), clave = $('#regPass').value, telefono = $('#regTel').value.trim();
  if (!nombre || !email || clave.length < 8) { say($('#regMsg'), 'err', 'Rellena tu nombre, tu correo y una contraseña de al menos 8 caracteres.'); return; }
  if (!telOk(telefono)) { say($('#regMsg'), 'err', TEL_MAL); $('#regTel').focus(); return; }
  acceder(e.target, { tipo:'registro', nombre, email, clave, telefono, web: $('#regWeb').value }, '#regMsg'); });
/* contraseña olvidada: código por correo */
const olv = on => { $('#inForm').hidden = on; $('#olvForm').hidden = !on; $('#olvPaso2').hidden = true; $('#olvEmail').readOnly = false; $('#olvMsg').innerHTML = ''; $('#olvCod').value = $('#olvPass').value = '';
  $('#olvTxt').textContent = 'Pon tu correo y te mandamos un código para cambiarla.'; $('#olvForm button[type=submit]').textContent = 'Mandarme el código'; };
$('#olvBtn')?.addEventListener('click', () => { olv(true); $('#olvEmail').value = $('#inEmail').value; $('#olvEmail').focus(); });
$('#olvNo')?.addEventListener('click', () => { olv(false); $('#inEmail').focus(); });
$('#olvForm')?.addEventListener('submit', async e => { e.preventDefault(); const m = $('#olvMsg'), b = e.target.querySelector('button[type=submit]'), email = $('#olvEmail').value.trim();
  if ($('#olvPaso2').hidden) {
    if (!/^\S+@\S+\.\S{2,}$/.test(email)) { say(m, 'err', 'Pon tu correo.'); return; }
    b.disabled = true; b.textContent = 'Un momento…'; let ok = false;
    try { await post({ tipo:'olvido', email }); ok = true; } catch (err) { say(m, 'err', errTxt(err) || esc(err.message)); }
    b.disabled = false; b.textContent = ok ? 'Cambiar la contraseña' : 'Mandarme el código'; if (!ok) return;
    m.innerHTML = ''; $('#olvPaso2').hidden = false; $('#olvEmail').readOnly = true; $('#olvTxt').textContent = 'Si ese correo tiene cuenta, te acaba de llegar un código. Mira también en Spam. Vale 30 minutos.'; $('#olvCod').focus(); return; }
  const codigo = $('#olvCod').value.replace(/\s/g, ''), clave = $('#olvPass').value;
  if (!/^\d{6}$/.test(codigo)) { say(m, 'err', 'Pon el código de 6 cifras que te hemos mandado.'); return; }
  if (clave.length < 8) { say(m, 'err', 'La contraseña tiene que tener al menos 8 caracteres.'); return; }
  await acceder(e.target, { tipo:'nuevaClave', email, codigo, clave }, '#olvMsg'); if (SES) olv(false); });
/* borrar la cuenta */
$('#borraForm')?.addEventListener('submit', async e => { e.preventDefault(); const m = $('#borraMsg'), b = e.target.querySelector('button'), clave = $('#borraPass').value;
  if (!clave) { say(m, 'err', 'Escribe tu contraseña.'); return; }
  b.disabled = true; b.textContent = 'Borrando…';
  try { await post({ tipo:'borrarCuenta', token: SES?.token || '', clave }); e.target.reset(); $('#acBorra').open = false; $('#acTel').value = ''; setSes(null); say($('#inMsg'), 'ok', 'Tu cuenta está borrada. Gracias por haber estado.'); loadList(); scrollTo(0, 0); }
  catch (err) { if (err.message === 'cuenta') setSes(null); else say(m, 'err', errTxt(err) || esc(err.message)); }
  finally { b.disabled = false; b.textContent = 'Borrar mi cuenta para siempre'; } });
const sal = todas => { const t = SES?.token; if (t) post({ tipo:'salir', token: t, todas }).catch(() => {}); setSes(null); $('#acTel').value = ''; }; // también se anula en el servidor
$('#acOutBtn')?.addEventListener('click', () => sal(false));
$('#acOutAll')?.addEventListener('click', () => sal(true));
$('#telForm')?.addEventListener('submit', async e => { e.preventDefault(); const m = $('#telMsg'), b = e.target.querySelector('button'), v = $('#acTel').value.trim();
  if (!telOk(v)) { say(m, 'err', TEL_MAL); return; }
  b.disabled = true;
  try { const j = await post({ tipo:'telefono', token: SES?.token || '', telefono: v }); $('#acTel').value = j.telefono; say(m, 'ok', 'Teléfono guardado.'); }
  catch (err) { if (err.message === 'cuenta') setSes(null); else say(m, 'err', errTxt(err) || 'No se ha podido guardar. Prueba otra vez en un rato.'); }
  finally { b.disabled = false; } });
document.addEventListener('click', e => { if (e.target.closest('[data-volver]')) sessionStorage.setItem('c49_volver', location.hash || '#inicio'); }, true);
document.querySelectorAll('#acAvisos,#acAvisosMk').forEach(cb => cb.addEventListener('change', async e => {
  const on = e.target.checked, campo = e.target.dataset.campo, que = campo === 'merca' ? 'del Mercadillo' : 'de Mecánica';
  try { await post({ tipo:'avisos', token: SES.token, campo, avisos: on }); say($('#acMsg'), 'ok', on ? `Avisos ${que} activados.` : `Ya no te mandaremos avisos ${que}.`); }
  catch { e.target.checked = !on; say($('#acMsg'), 'err', 'No se ha podido cambiar. Prueba otra vez.'); }
}));
addEventListener('c49:route', e => { if (e.detail === 'cuenta') loadMe(); });
addEventListener('storage', e => { if (e.key === SKEY) { try { SES = JSON.parse(e.newValue || 'null'); } catch { SES = null; } paintSes(); miraRuta(); } });
miraRuta();

/* ---------- Mecánica: foro ---------- */
let TEMAS = [], foCat = '', foQ = '', foOpen = null, foLoaded = false, foTo = null, foWant = null;
const NAME_KEY = 'c49_nombre';
const hace = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const s = (Date.now() - d) / 1000;
  if (s < 3600) return 'hace ' + Math.max(1, Math.round(s / 60)) + ' min'; if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h';
  if (s < 86400 * 7) { const n = Math.round(s / 86400); return n === 1 ? 'hace 1 día' : 'hace ' + n + ' días'; } return d.toLocaleDateString('es-ES', { day:'numeric', month:'short', year:'numeric' }); };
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
    const t = findTema(foOpen);
    if (t) {
      const keep = $('#frText')?.value || '';
      list.hidden = true; tema.hidden = false; $('#foNew').hidden = true; document.querySelector('.fo-tools').hidden = true;
      const byId = {}; t.respuestas.forEach(r => { if (r.id) byId[r.id] = r; });
      tema.innerHTML = `<button type="button" class="fo-back" data-fo-back>← Todos los temas</button>${t.demo ? demoNota(' un tema de Mecánica') : ''}
        <article class="fo-post"><span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><h3>${esc(t.titulo)}</h3>
        <p class="muted">${esc(t.nombre)}${t.modelo ? ' · ' + esc(t.modelo) : ''} · ${hace(t.fecha)}</p>
        <div class="fo-txt">${texto(t.texto)}</div>${fotosHtml(t.fotos, 'fo-pics')}
        <div class="fo-acts"><button type="button" class="fo-rbtn" data-to="">↩ Responder a ${esc(t.nombre)}</button>${denBtn('tema', t.id, t.demo)}</div></article>
        <h4>${t.respuestas.length ? t.respuestas.length + (t.respuestas.length === 1 ? ' respuesta' : ' respuestas') : 'Todavía sin respuestas'}</h4>
        ${t.respuestas.map(r => { const q = r.responde && byId[r.responde];
          return `<div class="fo-rep" id="rep-${esc(r.id)}">${q ? `<a class="fo-quote" href="#rep-${esc(q.id)}" data-jump="rep-${esc(q.id)}">↪ En respuesta a <b>${esc(q.nombre)}</b>: «${esc(corto(q.texto, 80))}»</a>` : ''}
          <p class="muted"><b>${esc(r.nombre)}</b> · ${hace(r.fecha)}</p><div class="fo-txt">${texto(r.texto)}</div>${fotosHtml(r.fotos, 'fo-pics sm')}
          <div class="fo-acts">${r.id ? `<button type="button" class="fo-rbtn" data-to="${esc(r.id)}">↩ Responder a ${esc(r.nombre)}</button>` : ''}${denBtn('respuesta', r.id, t.demo)}</div></div>`; }).join('')}
        ${t.demo ? demoNota(' un tema de Mecánica') : SES ? '' : `<div class="acc-gate fo-repform"><p>Para responder tienes que entrar con tu cuenta.</p><a class="btn" href="#cuenta" data-volver>Entrar o crear cuenta</a><span class="muted">Es gratis y tardas un minuto.</span></div>`}
        <form id="foRep" class="fo-repform" novalidate ${SES && !t.demo ? '' : 'hidden'}><h4>Responder</h4>
          <div class="fo-to" id="frTo" hidden></div>
          <label>Tu respuesta<textarea id="frText" required rows="4" maxlength="2000"></textarea></label>
          <label>Fotos (hasta 3)<input id="frFotos" type="file" accept="image/*" multiple></label>
          <p class="muted">Respondes como <b>${esc(SES?.nombre || '')}</b>. Te avisaremos por correo cuando te contesten.</p>
          <input id="frWeb" name="web" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button class="btn" type="submit">Publicar respuesta</button><div id="frMsg" role="status"></div></form>`;
      if ($('#frText')) $('#frText').value = keep; toBar();
      return;
    }
    if (!foLoaded) { list.innerHTML = '<p class="muted">Cargando tema…</p>'; return; }
    foOpen = null;
  }
  list.hidden = false; tema.hidden = true; $('#foNew').hidden = false; document.querySelector('.fo-tools').hidden = false;
  const q = foQ.toLowerCase();
  const l = (TEMAS.length ? TEMAS : [DEMO_TEMA]).filter(t => (!foCat || t.cat === foCat) && (!q || (t.titulo + ' ' + t.modelo + ' ' + t.texto).toLowerCase().includes(q)));
  list.innerHTML = !foLoaded ? '<p class="muted">Cargando temas…</p>' : l.length ? l.map(t => {
    const last = t.respuestas.length ? t.respuestas[t.respuestas.length - 1].fecha : t.fecha;
    return `<button type="button" class="fo-item${t.demo ? ' is-demo' : ''}" data-fo="${esc(t.id)}">
      ${t.fotos[0] ? `<img src="${esc(t.fotos[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="fo-noimg" aria-hidden="true">🔧</span>'}
      <span class="fo-main">${t.demo ? '<span class="demo-tag">Ejemplo</span>' : ''}<span class="fo-cat" data-c="${esc(t.cat)}">${esc(t.cat)}</span><b>${esc(t.titulo)}</b>
      <span class="muted">${esc(t.nombre)}${t.modelo ? ' · ' + esc(t.modelo) : ''} · ${hace(last)}</span></span>
      <span class="fo-n"><b>${t.respuestas.length}</b>${t.respuestas.length === 1 ? 'respuesta' : 'respuestas'}</span></button>`; }).join('')
    : `<p class="muted">No hay temas con ese filtro.</p>`;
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
  if (to) { if (foOpen === 'ejemplo') { document.querySelector('#foTema .demo-nota:last-of-type')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
    if (!SES) { document.querySelector('#foTema .acc-gate')?.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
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
    await loadForo(); loadMisTemas(); if (j.id) openTema(j.id);
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); renderForo(); return; }
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.'));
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
    await loadForo(); loadMisTemas();
    const el = j.id && document.getElementById('rep-' + j.id); if (el) { el.scrollIntoView({ block:'center' }); el.classList.add('fo-flash'); }
  } catch (err) {
    if (err.message === 'cuenta') { setSes(null); renderForo(); return; }
    say(m, 'err', errTxt(err) || (err.message === 'sin-servidor' ? offline : 'No se ha podido publicar. Prueba otra vez en un rato.'));
    b.disabled = false; b.textContent = 'Publicar respuesta';
  }
});

// ===== Botones «¿Cómo funciona?» =====
const AYUDA = {
  rutas: ['¿Cómo funcionan las rutas?', ['Arriba eliges tu provincia y ves las próximas rutas.', 'Pulsa <b>Apuntarme</b> en la ruta que quieras. Necesitas tu cuenta (es gratis).', 'Pon cuántos vais y qué moto llevas. Te sale en la lista de inscritos.', 'El día de la ruta, sé puntual en el punto de salida y lleva casco, papeles y depósito lleno.']],
  mecanica: ['¿Cómo funciona Mecánica?', ['Cada tema es una avería, una pregunta, un truco o un dato curioso.', 'Pulsa un tema para leerlo entero con sus respuestas y fotos.', 'Con <b>↩ Responder a…</b> contestas a esa persona en concreto, y le llega un correo avisándole.', 'Para abrir un tema pulsa <b>Abrir un tema</b>, cuenta el modelo y lo que pasa, y sube fotos si puedes.', 'Para escribir hace falta entrar con tu cuenta. Leer es libre.', 'Si ves algo que no debería estar, pulsa <b>⚑ Denunciar</b> y lo revisamos.'], 'mecanica/ejemplo', 'Ver un tema de ejemplo'],
  mercadillo: ['¿Cómo funciona el Mercadillo?', ['Aquí se venden y se buscan motos y piezas entre la comunidad.', 'Filtra por tipo o por provincia. Cada anuncio dice el pueblo o la zona.', 'Pulsa <b>💬 Preguntar</b> para comentar en un anuncio. Al anunciante le llega un correo.', 'Dentro de un anuncio, <b>✉️ Mensaje privado</b> abre un chat solo entre tú y el vendedor (pestaña <b>Mensajes</b>).', 'Tus anuncios los gestionas en <b>Tu cuenta</b> o dentro del propio anuncio: editar, ocultar y marcar como reservado o vendido.', 'Para poner tu anuncio rellena el formulario de abajo con foto, precio y zona. Después puedes mandarlo al grupo de WhatsApp.', 'Para publicar o comentar hace falta tu cuenta. Nunca pagues por adelantado a desconocidos.', 'Si un anuncio parece una estafa o algo ilegal, pulsa <b>⚑ Denunciar</b>.'], 'mercadillo/ejemplo', 'Ver un anuncio de ejemplo'],
  cuenta: ['¿Para qué sirve tu cuenta?', ['Crea tu cuenta con un nombre o apodo, tu correo y una contraseña. Es gratis.', 'Con ella puedes publicar en Mecánica, el Mercadillo y apuntarte a rutas.', 'En <b>Mis motos</b> se guardan las motos que añades en el Taller 3D.', 'En <b>Avisos</b> eliges si quieres un correo cuando te respondan en Mecánica o en el Mercadillo.']],
  mensajes: ['¿Cómo funcionan los mensajes?', ['En un anuncio del Mercadillo, pulsa <b>✉️ Mensaje privado</b> para escribir al vendedor sin que lo vea nadie más.', 'Aquí te salen todas tus conversaciones. El número rojo de arriba son los mensajes sin leer.', 'Cuando te escriban, te llega un correo con el mensaje (lo puedes quitar en Tu cuenta, Avisos).', 'Respeto siempre. Si alguien te molesta o intenta estafarte, avísanos y lo revisamos.']],
  unete: ['¿Cómo me uno?', ['Rellena tus datos y entras directamente en la comunidad de WhatsApp.', 'Dentro tienes los grupos de Mercadillo, Mecánica y el de tu provincia.', 'Preséntate con una foto de tu moto antes de escribir.', 'Y síguenos en Instagram para ver las rutas y las motos de la gente.']]
};
document.addEventListener('click', e => {
  const h = e.target.closest('[data-help]'); if (!h) return;
  const a = AYUDA[h.dataset.help]; if (!a) return;
  showDlg(`<h3>${esc(a[0])}</h3><ol class="help-steps">${a[1].map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="row">${a[2] ? `<a class="btn" href="#${a[2]}" data-close>${a[3]}</a>` : ''}<button class="btn ghost" data-close>Entendido</button></div>`);
});
{ const [v, id] = location.hash.slice(1).split('/'); if (v === 'mecanica' && id) foOpen = id; if (v === 'mercadillo' && id) mkOpen = id; if (v === 'mensajes') msgOpen = id || null; }
paintSes(); pintaAdmin(); cargaCfg(); renderForo(); loadForo(); loadMe();

// En ruta: aviso de avería y calculadora de mezcla
$('#sosForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#sosMsg'), b = e.target.querySelector('button[type=submit]'), t = b.textContent;
  const que = $('#sosQue').value, moto = $('#sosMoto').value.trim(), donde = $('#sosDonde').value.trim();
  b.disabled = true; b.textContent = 'Buscando tu ubicación…'; m.innerHTML = '';
  const pos = await new Promise(ok => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords), () => ok(null), { enableHighAccuracy: true, timeout: navigator.onLine ? 12000 : 30000, maximumAge: 30000 }) : ok(null));
  b.disabled = false; b.textContent = t;
  if (!pos && !donde) { say(m, 'err', 'No hemos podido saber dónde estás. Activa la ubicación del móvil o escribe el sitio en «Dónde estás».'); $('#sosDonde').focus(); return; }
  const txt = ['*Me he quedado tirado y necesito ayuda*', `Avería: ${que}`, moto && `Moto: ${moto}`, donde && `Sitio: ${donde}`,
    pos && `Ubicación: https://www.google.com/maps?q=${pos.latitude.toFixed(5)},${pos.longitude.toFixed(5)}`].filter(Boolean).join('\n');
  const sms = `<a class="btn ghost" style="margin-top:10px" href="sms:?&body=${encodeURIComponent(txt.replace(/\*/g, ''))}">Mandar por SMS</a>`;
  if (!navigator.onLine) { say(m, 'ok', `No tienes internet, así que WhatsApp no saldrá hasta que vuelva.${pos ? `<br>Tus coordenadas: <b>${pos.latitude.toFixed(5)}, ${pos.longitude.toFixed(5)}</b>. Si llamas al 112, díctalas.` : ''}<br>${sms}`); return; }
  say(m, 'ok', `${pos ? 'Ubicación lista.' : 'No tenemos tu ubicación exacta, va solo el sitio que has escrito.'} Todavía no se ha enviado nada: abre WhatsApp y elige el grupo.<br><a class="btn" style="margin-top:10px" href="${wa(txt)}" target="_blank" rel="noopener">Mandar por WhatsApp</a> ${sms}`);
});
(() => {
  const f = $('#mezForm'), r = $('#mezRes'); if (!f) return;
  const calc = () => { const l = parseFloat($('#mezL').value.replace(',', '.')), p = +f.elements.mezP.value;
    r.innerHTML = l > 0 && l <= 100 ? `<b>${Math.round(l * p * 10).toLocaleString('es-ES')} ml</b> de aceite para ${l.toLocaleString('es-ES')} ${l === 1 ? 'litro' : 'litros'} de gasolina` : 'Pon los litros, por ejemplo 3 o 2,5.'; };
  f.addEventListener('input', calc); f.addEventListener('submit', e => e.preventDefault()); calc();
})();
})();

// Sin internet: la web se abre con la copia guardada en el móvil (sw.js)
if ('serviceWorker' in navigator && location.pathname.startsWith('/clasicas49cc/')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
(() => { let x; const pon = () => { if (navigator.onLine) { x?.remove(); x = null; return; } if (x) return;
  x = document.createElement('div'); x.className = 'sin-red'; x.setAttribute('role', 'status'); x.innerHTML = 'Sin internet. Puedes usar <a href="#en-ruta">En ruta y la calculadora de mezcla</a>.'; document.body.prepend(x); };
  addEventListener('online', pon); addEventListener('offline', pon); pon(); })();

// Menú en móvil
(() => {
  const b = document.getElementById('menuBtn'), n = document.getElementById('mainNav'); if (!b || !n) return;
  const set = o => { n.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.firstElementChild.textContent = o ? '✕' : '☰'; };
  b.addEventListener('click', () => set(!n.classList.contains('open')));
  n.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('hashchange', () => set(false));
})();

// Botones de elegir fotos en español y más grandes
(() => {
  const txt = i => i.files.length ? (i.files.length === 1 ? '1 archivo elegido: ' + i.files[0].name : i.files.length + ' archivos elegidos') : 'Ningún archivo elegido todavía';
  document.querySelectorAll('input[type=file]').forEach(i => {
    if (i.closest('.fpick')) return;
    const w = document.createElement('span'); w.className = 'fpick';
    i.parentNode.insertBefore(w, i); w.appendChild(i);
    const b = document.createElement('span'); b.className = 'fpick-b'; b.setAttribute('aria-hidden', 'true'); b.textContent = '📷 Elegir ' + (/video/.test(i.accept) ? 'fotos o vídeos' : 'fotos');
    const s = document.createElement('span'); s.className = 'fpick-s'; s.textContent = txt(i);
    w.append(b, s);
    i.addEventListener('change', () => s.textContent = txt(i));
    i.form?.addEventListener('reset', () => setTimeout(() => s.textContent = txt(i)));
  });
})();
