// Historial y seguimiento de pedidos: en «Tu cuenta» (cada uno ve los suyos) y en el botón «Pedidos» del administrador.
(() => {
const $ = s => document.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ses = () => { try { return JSON.parse(localStorage.getItem('c49_sesion') || 'null'); } catch { return null; } };
const eu = n => (+n).toFixed(2).replace('.', ',') + ' €';
const dia = f => { const d = new Date(f); return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
const FIN = { Cancelado: 'Cancelado. No se te ha cobrado nada.', Caducado: 'Anulado: no se pudo encargar a tiempo. No se te ha cobrado nada.' };
const pasos = p => [...(p.medida ? [['Reservado', 'Recibido']] : []), ['Cobrado', p.medida ? 'Encargado' : 'Pagado'], ['Enviado', p.recoge ? 'Listo para recoger' : 'Enviado'], ['Entregado', 'Entregado']];
const DICE = p => FIN[p.estado] && (p.medida || p.estado !== 'Cancelado') ? FIN[p.estado] : p.estado === 'Cancelado' ? 'Cancelado.' : { Reservado: 'Lo tenemos. El importe está reservado y se cobrará cuando encarguemos tu prenda.', Cobrado: p.medida ? 'Encargado al taller. Lo están haciendo.' : 'Pagado. Lo estamos preparando.', Enviado: p.recoge ? 'Ya lo tenemos. Lo recoges en la próxima quedada.' : 'Va de camino.', Entregado: 'Entregado.' }[p.estado] || p.estado;
const sigue = s => !s ? '' : /^https:\/\//i.test(s) ? `<a href="${e(s)}" target="_blank" rel="noopener noreferrer">Seguir el envío</a>` : `Nº de seguimiento: <b>${e(s)}</b>`;
function linea(p) {
  const P = pasos(p), i = P.findIndex(x => x[0] === p.estado); if (i < 0) return '';
  return `<ol class="pe-pasos">${P.map(([k, n], j) => `<li class="${j < i ? 'ya' : j === i ? 'ya es' : ''}"${j === i ? ' aria-current="step"' : ''}><b>${n}</b><span>${j <= i ? dia(p.fechas[k]) : ''}</span></li>`).join('')}</ol>`;
}

/* ---------- en la cuenta ---------- */
let LISTA = null, dueno = null, error = false; const fotos = {};
function pinta() {
  const c = $('#acPedidos'); if (!c) return;
  if (!LISTA) { c.innerHTML = `<p class="muted">${error ? 'No se han podido cargar. Prueba otra vez en un momento.' : 'Cargando…'}</p>`; return; }
  c.closest('.ac-box').classList.toggle('sin-ped', !LISTA.length);
  c.innerHTML = LISTA.length ? LISTA.map(p => `<article class="pe"><div class="pe-cab"><b>${e(p.que).replace(/\n/g, '<br>')}</b><span>${eu(p.total)}</span></div>
    <span class="muted">Pedido ${e(p.n)} · ${dia(p.fecha)}</span>${linea(p)}<p class="pe-dice">${e(DICE(p))} ${p.estado === 'Enviado' && !p.recoge ? sigue(p.seguimiento) : ''}</p>
    ${p.medida ? fotos[p.n] ? `<div class="pe-fotos">${fotos[p.n].map(f => `<img src="${e(f.src)}" alt="Tu diseño, ${e(f.n)}">`).join('')}</div>` : `<button type="button" class="btn ghost sm" data-pe-foto="${e(p.n)}">Ver mi diseño</button>` : ''}</article>`).join('')
    : `<p class="muted">Todavía no has hecho ningún pedido con tu cuenta.${window.C49_TIENDA ? ' <a href="#tienda">Ir a la Tienda</a>' : ''}</p>`;
}
async function carga() {
  const s = ses(); if (!s) { LISTA = dueno = null; return; }
  if (dueno !== s.id) { LISTA = null; dueno = s.id; error = false; pinta(); }
  try { const j = await window.C49_post({ tipo: 'disMios', token: s.token }); if (ses()?.id !== s.id) return; const antes = JSON.stringify(LISTA); LISTA = j.pedidos; if (JSON.stringify(LISTA) !== antes) pinta(); }
  catch { if (!LISTA) { error = true; pinta(); } }
}
const visible = () => !document.hidden && $('#v-cuenta')?.classList.contains('on') && ses();
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-pe-foto]'); if (!b) return;
  b.disabled = true; b.textContent = 'Cargando…';
  try { fotos[b.dataset.peFoto] = (await window.C49_post({ tipo: 'disFoto', token: ses()?.token, n: b.dataset.peFoto })).fotos; pinta(); }
  catch { b.disabled = false; b.textContent = 'No se ha podido cargar. Probar otra vez'; }
});
new MutationObserver(() => { if (visible()) carga(); }).observe($('#v-cuenta'), { attributes: true, attributeFilter: ['class'] });
new MutationObserver(() => { if (visible()) carga(); }).observe($('#acIn'), { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', () => { if (visible()) carga(); });
setInterval(() => { if (visible()) carga(); }, 60000);
if (visible()) carga();

/* ---------- administrador ---------- */
window.C49_pedidosAdmin = async caja => {
  const pide = async () => (await window.C49_post({ tipo: 'disTodos', token: ses()?.token })).pedidos;
  const est = p => p.estado === 'Reservado' ? 'Reservado, sin cobrar' : pasos(p).find(x => x[0] === p.estado)?.[1] || p.estado;
  const botones = p => p.estado === 'Cobrado' ? `<form data-pe-env="${e(p.n)}" class="pe-env">${p.recoge ? '' : '<label>Enlace o número de seguimiento (opcional)<input name="seg" maxlength="300"></label>'}<button class="btn sm">${p.recoge ? 'Marcar como listo para recoger' : 'Marcar como enviado'}</button></form>`
    : p.estado === 'Enviado' ? `<button type="button" class="btn sm" data-pe-ent="${e(p.n)}">Marcar como entregado</button>` : '';
  const pon = l => { caja.innerHTML = `<h3>Pedidos de la tienda</h3><div id="peMsg" role="status"></div>${l.length ? `<div class="adm-ped">${l.map(p => `<div><b>${e(p.n)}</b> · ${eu(p.total)} · ${dia(p.fecha)}<br>${e(p.nombre)} · ${p.recoge ? 'Recogida en quedada' : 'Envío a casa'}<br><span class="muted">${e(p.que).replace(/\n/g, '<br>')}</span><br><b>${e(est(p))}</b> ${sigue(p.seguimiento)}${p.ficha ? ` · <a href="${e(p.ficha)}" target="_blank" rel="noopener">Abrir ficha${p.estado === 'Reservado' ? ' para cobrar o cancelar' : ''}</a>` : ''}${botones(p)}</div>`).join('')}</div>` : '<p>Todavía no hay pedidos.</p>'}
    <p class="muted">Al marcarlo como enviado o listo para recoger, el cliente recibe un correo y lo ve en su cuenta.</p><button class="btn" data-close>Cerrar</button>`; };
  const mueve = async (n, estado, seguimiento, b) => { b.disabled = true;
    try { await window.C49_post({ tipo: 'disEstado', token: ses()?.token, n, estado, seguimiento }); pon(await pide()); }
    catch (x) { b.disabled = false; caja.querySelector('#peMsg').innerHTML = `<div class="err">${e(x.message.length > 12 ? x.message : 'No se ha podido guardar. Prueba otra vez.')}</div>`; caja.querySelector('#peMsg').scrollIntoView({ block: 'nearest' }); } };
  caja.onsubmit = ev => { const f = ev.target.closest('[data-pe-env]'); if (!f) return; ev.preventDefault(); mueve(f.dataset.peEnv, 'Enviado', f.seg?.value.trim() || '', f.querySelector('button')); };
  caja.onclick = ev => { const b = ev.target.closest('[data-pe-ent]'); if (b) mueve(b.dataset.peEnt, 'Entregado', '', b); };
  pon(await pide());
};
})();
