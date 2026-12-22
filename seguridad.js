// Panel «🛡️ Seguridad» del administrador (backend/Guardia.gs) y protección contra páginas que meten esta dentro de otra.
(() => {
const $ = s => document.querySelector(s), X = window.C49_X; if (!X) return;
if (window.top !== window.self) { // alguien enseña la web dentro de la suya: no se deja pulsar nada
  const c = document.createElement('div'); c.className = 'seg-marco';
  c.innerHTML = `<p><b>Estás viendo Clásicas 49cc dentro de otra página.</b><br>Por seguridad, ábrela en su sitio.</p><a class="btn" href="${location.href.split('#')[0]}" target="_blank" rel="noopener">Abrir la web</a>`;
  document.body.replaceChildren(c); return;
}
const { post, esc } = X;
const cuando = f => { const d = new Date(f); return isNaN(d) ? '' : d.toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
const pinta = (j, aviso = '') => {
  const est = j.cierre ? ['La web está cerrada de urgencia', 'Se puede ver, pero nadie más que tú puede publicar ni crear cuentas.', 'mal']
    : j.registroParado || j.contrasenas ? ['Parando un ataque', [j.registroParado && 'Crear cuentas está parado media hora.', j.contrasenas && 'Hay menos intentos de contraseña en aparatos desconocidos.'].filter(Boolean).join(' ') + ' Se quita solo.', 'mal']
    : ['Todo en orden', j.graves ? `${j.graves} ${j.graves === 1 ? 'aviso importante' : 'avisos importantes'} en los últimos 7 días. Están abajo.` : 'Sin avisos importantes en los últimos 7 días.', 'bien'];
  $('#dlgBody').innerHTML = `<h3>Seguridad</h3><div id="segMsg" role="status">${aviso}</div>
    <div class="seg-est ${est[2]}"><b>${est[0]}</b><span>${est[1]}</span></div>
    <p class="muted">Última copia de los datos: ${j.copia ? new Date(j.copia + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) : 'todavía ninguna'}. Última comprobación: ${j.repaso ? cuando(j.repaso) : 'todavía ninguna'}.</p>
    <h4>Cuentas en pausa</h4>
    ${j.bloqueos.length ? `<div class="adm-ped">${j.bloqueos.map(b => `<div><b>${esc(b.nombre)}</b> hasta el ${cuando(b.hasta)}<br><span class="muted">${esc(b.motivo)}</span><br><button type="button" class="btn ghost sm" data-seg="desbloquear" data-id="${esc(b.id)}">Quitar la pausa</button></div>`).join('')}</div>` : '<p class="muted">Ninguna.</p>'}
    <form id="segBloq" class="seg-bloq"><label>Poner en pausa a alguien 30 días<input name="nombre" maxlength="40" placeholder="Su nombre en la web" required></label><button class="btn sm" type="submit">Poner en pausa</button></form>
    <h4>Lo último que ha pasado</h4>
    ${j.avisos.length ? `<div class="adm-ped seg-lista">${j.avisos.map(a => `<div${a.grave ? ' class="grave"' : ''}><b>${esc(a.que)}</b><br><span class="muted">${cuando(a.fecha)}${a.cuenta ? ' · ' + esc(a.cuenta) : ''}${a.detalle ? ' · ' + esc(a.detalle) : ''}</span><br>${esc(a.accion)}</div>`).join('')}</div>` : '<p class="muted">Nada por ahora.</p>'}
    <h4>Para una urgencia</h4>
    <div class="row"><button type="button" class="btn ghost sm" data-seg="cierre" data-valor="${j.cierre ? '' : 1}" data-seguro="${j.cierre ? '' : '¿Seguro? Pulsa otra vez para cerrar'}">${j.cierre ? 'Volver a abrir la web' : 'Cerrar la web de urgencia'}</button><button type="button" class="btn ghost sm" data-seg="cerrarSesiones" data-seguro="¿Seguro? Todos tendrán que volver a entrar">Cerrar la sesión de todos</button></div>
    <p><button type="button" class="btn" data-close>Cerrar</button></p>`;
};
const error = e => `<div class="err">${esc(e.message.length > 12 ? e.message : 'No se ha podido hacer. Prueba otra vez.')}</div>`;
async function haz(d, b) {
  if (b) b.disabled = true;
  try { pinta(await post({ tipo: 'segAccion', token: X.ses()?.token, ...d }), '<div class="ok">Hecho.</div>'); $('#dlg').scrollTop = 0; }
  catch (e) { if (b) b.disabled = false; $('#segMsg').innerHTML = error(e); $('#segMsg').scrollIntoView({ block: 'nearest' }); }
}
document.addEventListener('click', async e => {
  if (e.target.closest('[data-seguridad]')) {
    $('#dlgBody').innerHTML = '<h3>Seguridad</h3><p class="muted">Cargando…</p>'; if (!$('#dlg').open) $('#dlg').showModal();
    try { pinta(await post({ tipo: 'seguridad', token: X.ses()?.token })); }
    catch { $('#dlgBody').innerHTML = '<h3>Seguridad</h3><p>No se ha podido cargar. Prueba otra vez en un momento.</p><button class="btn" data-close>Cerrar</button>'; }
    return; }
  const b = e.target.closest('[data-seg]'); if (!b) return;
  if (b.dataset.seguro) { b.textContent = b.dataset.seguro; b.dataset.seguro = ''; return; }
  haz({ accion: b.dataset.seg, id: b.dataset.id, valor: !!b.dataset.valor }, b);
});
document.addEventListener('submit', e => { if (e.target.id !== 'segBloq') return; e.preventDefault(); haz({ accion: 'bloquear', nombre: e.target.nombre.value.trim() }, e.target.querySelector('button')); });
})();
