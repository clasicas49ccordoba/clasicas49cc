// Pasaporte de rutas y moto del mes. Aparecen solos cuando el servidor los tiene (backend/Club.gs).
(() => {
const $ = s => document.querySelector(s), X = window.C49_X; if (!X) return;
const { post, get, photos, say, esc, errTxt, denBtn } = X;
const dlg = h => { $('#dlgBody').innerHTML = h; if (!$('#dlg').open) $('#dlg').showModal(); };
const mesN = m => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).toLocaleDateString('es-ES', { month: 'long' });
const fecha = f => { const [y, m, d] = f.split('-').map(Number); return y ? new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
let D = null, YO = { voto: '', mia: '' }, SELLOS = null, dueno = null;

/* ---------- moto del mes ---------- */
const alt = m => esc([m.moto, m.modelo].filter(Boolean).join(', '));
function pinta() {
  document.querySelectorAll('.club-on').forEach(e => e.hidden = !D);
  const h = $('#mmHome'); h.hidden = !D; if (!D) return;
  const g = D.ganadora, n = D.motos.length, mes = mesN(D.mes);
  h.className = 'mm-home' + (g ? '' : ' sin');
  h.innerHTML = g
    ? `<a class="mm-foto" href="#moto-del-mes"><img src="${esc(g.foto)}" alt="${alt(g)}" loading="lazy" referrerpolicy="no-referrer"></a><div class="mm-dice"><span class="mm-k">Moto del mes de ${mesN(D.mesGanadora)}</span><h2>${esc(g.moto || g.modelo)}</h2><p><b>${g.moto ? esc(g.modelo) + ', de ' : 'De '}${esc(g.nombre)}</b></p>${g.historia ? `<p>${esc(g.historia.length > 240 ? g.historia.slice(0, 239) + '…' : g.historia)}</p>` : ''}<a class="btn" href="#moto-del-mes">${n ? 'Votar la de ' + mes : 'Apuntar la tuya'}</a></div>`
    : `<div class="mm-dice"><span class="mm-k">La moto del mes</span><h2>${n ? `Vota la moto de ${mes}` : `¿Será la tuya la moto de ${mes}?`}</h2><p>${n ? (n === 1 ? 'Ya hay una apuntada.' : `Ya hay ${n} apuntadas.`) : 'Sube una foto y cuenta su historia.'} La más votada sale aquí todo el mes siguiente.</p></div><a class="btn" href="#moto-del-mes">${n ? 'Ver y votar' : 'Apuntar mi moto'}</a>`;
  $('#mmGana').innerHTML = g ? `<p class="mm-ult">La de ${mesN(D.mesGanadora)} fue <b>${esc(g.moto || g.modelo)}</b>, de ${esc(g.nombre)}, con ${g.votos} ${g.votos === 1 ? 'voto' : 'votos'}.</p>` : '';
  const s = X.ses();
  $('#mmLista').innerHTML = n ? `<h2 class="mm-h">Las de ${mes}</h2><div class="mm-grid">${D.motos.map(m => { const mia = m.id === YO.mia, v = m.id === YO.voto;
    return `<article class="mm-c${v ? ' votada' : ''}"><img src="${esc(m.foto)}" alt="${alt(m)}" loading="lazy" referrerpolicy="no-referrer"><div><h3>${esc(m.moto || m.modelo)}</h3><p class="muted">${m.moto ? esc(m.modelo) + ' · ' : ''}${esc(m.nombre)}</p>${m.historia ? `<p>${esc(m.historia).replace(/\n/g, '<br>')}</p>` : ''}
      <div class="mm-v"><b>${m.votos} ${m.votos === 1 ? 'voto' : 'votos'}</b>${mia ? '<span class="pill">Es la tuya</span>' : `<button type="button" class="btn sm" data-voto="${esc(m.id)}" ${v ? 'disabled' : ''}>${v ? 'Tu voto' : YO.voto ? 'Cambiar mi voto' : 'Votar'}</button>`}</div>
      ${mia || s?.admin ? `<button type="button" class="den-btn" data-mm-quita="${esc(m.id)}">Quitar esta moto</button>` : denBtn('motomes', m.id)}</div></article>`; }).join('')}</div>` : `<p class="mm-vacio">Todavía no hay ninguna moto de ${mes}. Sé quien estrene la lista.</p>`;
  $('#mmNew').hidden = !!YO.mia;
}
async function carga() {
  try { const j = await get({ list: 'motomes' }); D = j.ok && j.mes ? j : null; } catch { return; }
  if (D && X.ses()) try { YO = await post({ tipo: 'miVoto', token: X.ses().token }); } catch {} else YO = { voto: '', mia: '' };
  pinta(); if (D) sellos();
}
$('#mmForm').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#mmMsg'), b = e.target.querySelector('button[type=submit]'), s = X.ses(); if (!s) return;
  if (!$('#mmModelo').value.trim() || !$('#mmFoto').files.length) { say(m, 'err', 'Pon el modelo y una foto de la moto.'); return; }
  b.disabled = true; b.textContent = 'Subiendo la foto…';
  try { const [foto] = await photos($('#mmFoto'), 1); if (!foto) throw new Error('Falta la foto');
    await post({ tipo: 'motoMes', token: s.token, modelo: $('#mmModelo').value.trim(), moto: $('#mmMoto').value.trim(), historia: $('#mmHist').value.trim(), foto });
    e.target.reset(); m.innerHTML = ''; await carga(); $('#mmLista').scrollIntoView({ block: 'start' });
  } catch (err) { say(m, 'err', errTxt(err) || ({ 'ya-moto': 'Ya has apuntado una moto este mes. El mes que viene puedes apuntar otra.', cuenta: 'Vuelve a entrar con tu cuenta.', 'Falta la foto': 'Esa foto no se puede leer. Prueba con otra.' })[err.message] || 'No se ha podido subir. Prueba otra vez en un momento.'); }
  finally { b.disabled = false; b.textContent = 'Apuntar mi moto'; }
});
document.addEventListener('click', async e => {
  const v = e.target.closest('[data-voto]');
  if (v) { const s = X.ses(); if (!s) { $('#mmNew').scrollIntoView({ block: 'center' }); return; }
    v.disabled = true; v.textContent = 'Votando…';
    try { await post({ tipo: 'votar', token: s.token, id: v.dataset.voto }); } catch (err) { dlg(`<h3>No se ha podido votar</h3><p>${err.message === 'propia' ? 'No puedes votar tu propia moto.' : 'Prueba otra vez en un momento.'}</p><button class="btn" data-close>Vale</button>`); }
    carga(); return; }
  const q = e.target.closest('[data-mm-quita]');
  if (q) { dlg(`<h3>¿Quitar esta moto?</h3><p>Desaparece de la lista de este mes y pierde los votos.</p><div class="row"><button class="btn" data-mm-si="${esc(q.dataset.mmQuita)}">Quitarla</button><button class="btn ghost" data-close>Cancelar</button></div>`); return; }
  const q2 = e.target.closest('[data-mm-si]');
  if (q2) { q2.disabled = true; try { await post({ tipo: 'quitarMoto', token: X.ses()?.token, id: q2.dataset.mmSi }); $('#dlg').close(); carga(); } catch { q2.disabled = false; q2.textContent = 'No se ha podido. Probar otra vez'; } }
});

/* ---------- pasaporte ---------- */
// Dibujos de los sellos, a una tinta. Cada ruta tiene siempre el mismo.
const DIB = [
  '<path d="M-34 20 L-12 -14 L0 2 L14 -20 L36 20Z"/><path d="M-19 -3 L-12 -14 L-6 -5M7 -9 L14 -20 L20 -9"/><path d="M-40 27H40"/>',
  '<path d="M-38 20V-6H38V20M-38 -13H38M-28 20V12a8 8 0 0 1 16 0V20M-8 20V12a8 8 0 0 1 16 0V20M12 20V12a8 8 0 0 1 16 0V20"/><path d="M-36 28q9 -5 18 0t18 0t18 0t18 0"/>',
  '<circle cx="0" cy="-7" r="17"/><circle cx="0" cy="-7" r="11"/><path d="M-36 -20q12 -6 21 5M36 -20q-12 -6 -21 5M-8 11V28M8 11V28M-6 -7H6M0 -13V-1"/>',
  '<path d="M0 26C-2 12 -3 6 0 -4M0 8L-12 -2M0 4L12 -6"/><ellipse cx="-17" cy="-7" rx="13" ry="10"/><ellipse cx="17" cy="-11" rx="13" ry="10"/><ellipse cx="0" cy="-17" rx="15" ry="11"/><path d="M-30 27H30"/>',
  '<path d="M-7 -28H7V-20H-7ZM-10 -20H10V-8H-10ZM-14 -8H14V4H-14ZM-9 4H9V20H-9ZM-9 9H9M-9 14H9M0 20V26M-9 20V30H3"/>'];
const NAV = '<path d="M0 -29L7 -10L27 -10L11 2L17 21L0 9L-17 21L-11 2L-27 -10L-7 -10Z"/><path d="M-32 28H32"/>';
const TINTA = ['var(--ps1)', 'var(--ps2)', 'var(--ps3)'];
function sello(s) {
  const n = [...s.ruta].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), id = 'ps' + n, t = s.titulo.toUpperCase();
  return `<figure class="ps-s" style="--t:${TINTA[(Date.parse(s.fecha) / 6048e5 | 0) % 3] || TINTA[0]};--g:${n % 17 - 8}deg"><svg viewBox="-80 -80 160 160" role="img" aria-label="Sello: ${esc(s.titulo)}, ${fecha(s.fecha)}"><defs><path id="${id}a" d="M-57 0A57 57 0 0 1 57 0"/><path id="${id}b" d="M-66 0A66 66 0 0 0 66 0"/></defs>
    <circle r="76" stroke-width="4"/><circle r="47" stroke-width="2"/><g stroke-width="3">${/-12-(1[5-9]|2|3)/.test(s.fecha) ? NAV : DIB[(Date.parse(s.fecha) / 6048e5 | 0) % DIB.length] || DIB[0]}</g>
    <text font-size="${t.length > 20 ? 12 : 14.5}"${t.length > 17 ? ' textLength="168" lengthAdjust="spacingAndGlyphs"' : ''}><textPath href="#${id}a" startOffset="50%">${esc(t)}</textPath></text><text font-size="13"><textPath href="#${id}b" startOffset="50%">${fecha(s.fecha).toUpperCase()}</textPath></text></svg></figure>`;
}
function pintaPas() {
  const c = $('#pasaporte'); c.hidden = !D || !X.ses() || !SELLOS; if (c.hidden) return;
  const n = SELLOS.length, meta = n < 5 ? 5 : n < 10 ? 10 : Math.ceil((n + 1) / 5) * 5, val = $('#psCod')?.value || '', msg = $('#psMsg')?.innerHTML || '';
  c.innerHTML = `<div class="ps"><div class="ps-tapa"><img src="img/logo-256.webp" alt="" width="104" height="104"><h2>Pasaporte de rutas</h2><p>${esc(X.ses().nombre)}</p><p class="ps-n"><b>${n}</b> ${n === 1 ? 'sello' : 'sellos'}</p></div>
    <div class="ps-hoja"><div class="ps-grid">${SELLOS.map(sello).join('')}${Array.from({ length: meta - n }, (_, i) => `<span class="ps-v" aria-hidden="true">${n + i + 1}</span>`).join('')}</div>
    <p>${n < 5 ? `Con 5 sellos te llevas una pegatina del club. Te ${5 - n === 1 ? 'falta 1' : 'faltan ' + (5 - n)}.` : n < 10 ? `Ya tienes tu pegatina ganada: pídela en la próxima salida. Con 10 sellos, un parche.` : 'Pegatina y parche ganados. Pídelos en la próxima salida.'}</p>
    <form id="psForm" novalidate><label>Código de la ruta<input id="psCod" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="5 letras"></label><button class="btn" type="submit">Sellar</button></form><div id="psMsg" role="status"></div><p class="muted">El guía da el código el día de la salida.</p></div></div>`;
  $('#psCod').value = val; $('#psMsg').innerHTML = msg;
}
async function sellos() {
  const s = X.ses(); if (!s) { SELLOS = null; pintaPas(); return; }
  try { const j = await post({ tipo: 'misSellos', token: s.token }); if (X.ses()?.id === s.id) SELLOS = j.sellos; } catch {}
  pintaPas();
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'psForm') return; e.preventDefault();
  const b = e.target.querySelector('button'), cod = $('#psCod').value.trim(); if (!cod) { say($('#psMsg'), 'err', 'Escribe el código de la ruta.'); return; }
  b.disabled = true; b.textContent = 'Sellando…';
  try { const j = await post({ tipo: 'sellar', token: X.ses().token, codigo: cod }); $('#psCod').value = '';
    say($('#psMsg'), 'ok', j.ya ? `Ese sello ya lo tenías: ${esc(j.titulo)}.` : `Sellado: ${esc(j.titulo)}.`); await sellos();
  } catch (err) { say($('#psMsg'), 'err', ({ codigo: 'Ese código no es de ninguna ruta. Míralo otra vez o pregunta al guía.', pronto: 'Esa ruta todavía no se ha hecho. Podrás sellarla el mismo día.', intentos: 'Demasiados intentos. Prueba otra vez dentro de una hora.', cuenta: 'Vuelve a entrar con tu cuenta.' })[err.message] || 'No se ha podido sellar. Prueba otra vez en un momento.'); pintaPas(); }
  const b2 = $('#psForm button'); if (b2) { b2.disabled = false; b2.textContent = 'Sellar'; }
});

/* ---------- códigos (administrador) ---------- */
async function codigos() {
  dlg('<h3>Sellos de las rutas</h3><p class="muted">Cargando…</p>');
  const N = window.C49_NEXT, rutas = [N, ...window.C49_ROUTES].map(r => ({ id: r.id, titulo: r.title, fecha: r.date }));
  try { const j = await post({ tipo: 'codigos', token: X.ses().token, rutas });
    dlg(`<h3>Sellos de las rutas</h3><p>Di el código en la salida, mejor al final. Cada persona lo escribe en «Tu cuenta» y se lleva el sello. No lo pongas en Instagram ni en el grupo.</p><div class="ps-cods">${j.codigos.map(c => `<div><span><b>${esc(c.titulo)}</b><span class="muted">${fecha(c.fecha)} · ${c.sellos} ${c.sellos === 1 ? 'sello puesto' : 'sellos puestos'}</span></span><code>${esc(c.codigo)}</code><label class="ac-check"><input type="checkbox" data-cod="${esc(c.ruta)}" ${c.activo ? 'checked' : ''}> Se puede usar</label></div>`).join('')}</div><button class="btn" data-close>Cerrar</button>`);
  } catch (err) { dlg(`<h3>Sellos de las rutas</h3><p>${/desconocido/i.test(err.message) ? 'Falta actualizar el servidor para usar los sellos.' : 'No se han podido cargar. Prueba otra vez en un momento.'}</p><button class="btn" data-close>Cerrar</button>`); }
}
document.addEventListener('click', e => { if (e.target.closest('[data-club-codigos]')) codigos(); });
document.addEventListener('change', async e => { const c = e.target.closest?.('[data-cod]'); if (!c) return;
  try { await post({ tipo: 'codigoActivo', token: X.ses().token, ruta: c.dataset.cod, activo: c.checked }); } catch { c.checked = !c.checked; } });

addEventListener('c49:sesion', () => { const id = X.ses()?.id || null; if (id === dueno) { if (D) { pinta(); pintaPas(); } return; } dueno = id; SELLOS = null; YO = { voto: '', mia: '' }; carga(); });
addEventListener('c49:route', e => { if (D && e.detail === 'moto-del-mes') carga(); if (D && e.detail === 'cuenta') sellos(); });
dueno = X.ses()?.id || null; carga();
})();
