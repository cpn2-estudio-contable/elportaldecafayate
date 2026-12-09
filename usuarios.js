// Mini panel de usuarios (solo auditor). Lo usan panel.html y carga.html.
// Uso: Usuarios.montar(elemento, { api: 'https://api...', token: '...' })
(function () {
  const css = `
  .us-form{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;align-items:end}
  .us-form label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:#7a7f8c}
  .us-form input,.us-form select{border:1px solid #e8e9ee;border-radius:9px;padding:9px 10px;font:inherit;font-size:14px;background:#fff;color:#111322;width:100%}
  .us-btn{border:1px solid #e8e9ee;background:#fff;border-radius:9px;padding:9px 12px;font:inherit;font-size:13px;cursor:pointer;color:#3a3f4b;white-space:nowrap}
  .us-btn.g{background:#5b4ee6;border-color:#5b4ee6;color:#fff;font-weight:600}
  .us-btn.r{color:#e5484d}.us-btn:disabled{opacity:.5;cursor:default}
  .us-msg{font-size:12.5px;margin-top:8px;min-height:18px}.us-msg.ok{color:#16a34a}.us-msg.er{color:#e5484d}
  .us-list{margin-top:14px;display:flex;flex-direction:column}
  .us-it{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid #f1f2f5}
  .us-it:last-child{border:0}.us-it.off{opacity:.55}
  .us-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#5b4ee6,#38bdf8);color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px}
  .us-it b{font-size:13.5px}.us-it small{display:block;color:#7a7f8c;font-size:11.5px}
  .us-ch{display:inline-block;font-size:10.5px;padding:1px 6px;border-radius:5px;font-weight:600;margin:3px 4px 0 0}
  .us-ch.up{background:#e9f9ef;color:#16a34a}.us-ch.dn{background:#fdecec;color:#e5484d}.us-ch.wn{background:#fff6e5;color:#b45309}.us-ch.nt{background:#f1f0ff;color:#5b4ee6}
  .us-acc{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
  .us-acc select{border:1px solid #e8e9ee;border-radius:8px;padding:6px 8px;font:inherit;font-size:12.5px;background:#fff}
  .us-acc .us-btn{padding:6px 9px;font-size:12px}
  .us-roles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:16px}
  .us-rol{border:1px solid #e8e9ee;border-radius:11px;padding:10px 12px}.us-rol b{font-size:13.5px}.us-rol small{color:#7a7f8c;font-size:11.5px;margin-left:4px}
  .us-rol ul{list-style:none;margin:6px 0 0;padding:0;font-size:12px}.us-rol li{padding:2px 0;color:#3a3f4b}.us-rol li.no{color:#b0b3bd;text-decoration:line-through}
  .us-tit{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;text-transform:uppercase;color:#7a7f8c;margin:0 0 8px}
  .us-nota{font-size:12px;color:#7a7f8c;background:#f6f6f9;border-radius:9px;padding:9px 11px;margin-top:10px}
  @media (max-width:760px){
    .us-form{grid-template-columns:1fr 1fr}.us-form label:first-child{grid-column:1/-1}.us-form .us-btn{grid-column:1/-1;padding:12px}
    .us-form input,.us-form select{font-size:16px}
    .us-roles{grid-template-columns:minmax(0,1fr)}
    .us-it{grid-template-columns:34px 1fr}.us-acc{grid-column:1/-1;justify-content:flex-start}
  }`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = s => s ? new Date(s).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'nunca';

  function montar(el, cfg) {
    if (!document.getElementById('us-css')) { const st = document.createElement('style'); st.id = 'us-css'; st.textContent = css; document.head.appendChild(st); }
    const api = async (ruta, datos) => {
      const r = await fetch(cfg.api + ruta, datos ? { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.token }, body: JSON.stringify(datos) }
        : { headers: { Authorization: 'Bearer ' + cfg.token } });
      if (r.status === 401) { location.replace('./'); return {}; }
      return r.json().catch(() => ({ ok: false, error: 'Error de conexión' }));
    };
    el.innerHTML = `
      <div class="us-tit">Roles y qué puede hacer cada uno</div>
      <div class="us-roles"></div>
      <div class="us-tit">Agregar persona</div>
      <form class="us-form" autocomplete="off">
        <label>Nombre y apellido<input name="nombre" required maxlength="80" placeholder="Ej.: Juan Pérez"></label>
        <label>DNI<input name="dni" required inputmode="numeric" maxlength="10" placeholder="Sin puntos"></label>
        <label>Rol<select name="rol"></select></label>
        <button class="us-btn g" type="submit">＋ Agregar</button>
      </form>
      <div class="us-msg"></div>
      <div class="us-nota">Ingresa con su DNI y la contraseña <b>12345</b>. En el primer ingreso el sistema le pide cambiarla.</div>
      <div class="us-tit" style="margin-top:16px">Personas</div>
      <div class="us-list"></div>`;
    const form = el.querySelector('form'), msg = el.querySelector('.us-msg'), list = el.querySelector('.us-list');
    const aviso = (t, ok) => { msg.textContent = t; msg.className = 'us-msg ' + (ok ? 'ok' : 'er'); };
    let roles = [];

    async function cargar() {
      const r = await api('/api/usuarios');
      if (!r.ok) { list.innerHTML = `<div class="us-msg er">${esc(r.error || 'No se pudo cargar')}</div>`; return; }
      roles = r.roles;
      const PERM = [['puede_cargar', 'Carga gastos e ingresos (panel Operario)'], ['puede_ver_reportes', 'Ve el tablero de Administración'],
        ['puede_ver_auditoria', 'Revisa y aprueba las cargas'], ['puede_gestionar_usuarios', 'Configura: usuarios, conceptos, reglas y cajas']];
      el.querySelector('.us-roles').innerHTML = roles.slice().reverse().map(x => `<div class="us-rol"><b>${esc(x.nombre)}</b>${x.usuarios != null ? `<small>${x.usuarios} activo${x.usuarios == 1 ? '' : 's'}</small>` : ''}
        <ul>${PERM.map(([k, t]) => x[k] === undefined ? '' : `<li class="${x[k] ? '' : 'no'}">${x[k] ? '✓' : '✕'} ${t}</li>`).join('')}</ul></div>`).join('');
      const sel = form.querySelector('select');
      if (!sel.options.length) sel.innerHTML = roles.map(x => `<option value="${esc(x.codigo)}">${esc(x.nombre)}</option>`).join('');
      list.innerHTML = r.usuarios.map(u => {
        const ini = u.nombre.split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
        const yo = u.id === r.yo;
        return `<div class="us-it ${u.activo ? '' : 'off'}" data-id="${u.id}">
          <div class="us-av">${esc(ini)}</div>
          <div><b>${esc(u.nombre)}</b>${yo ? ' <span class="us-ch nt">Vos</span>' : ''}
            <small>DNI ${esc(u.dni)} · último ingreso ${fecha(u.ultimo_login)}${u.cargas_mes ? ' · ' + u.cargas_mes + ' cargas este mes' : ''}</small>
            ${u.activo ? '' : '<span class="us-ch dn">Desactivado</span>'}${u.debe_cambiar_pass ? '<span class="us-ch wn">Clave inicial 12345</span>' : ''}${u.bloqueado ? '<span class="us-ch dn">Bloqueado por intentos</span>' : ''}${u.email_mascara ? `<span class="us-ch up">✉ ${esc(u.email_mascara)}</span>` : ''}
          </div>
          <div class="us-acc">${yo ? '' : `
            <select data-a="rol" title="Rol">${roles.map(x => `<option value="${esc(x.codigo)}" ${x.codigo === u.rol ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select>
            <button class="us-btn" data-a="blanquear" title="Vuelve la contraseña a 12345">↺ Clave 12345</button>
            <button class="us-btn ${u.activo ? 'r' : ''}" data-a="${u.activo ? 'desactivar' : 'activar'}">${u.activo ? 'Desactivar' : 'Activar'}</button>`}
          </div></div>`;
      }).join('');
    }

    form.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const b = form.querySelector('button'); b.disabled = true;
      const r = await api('/api/usuarios', d); b.disabled = false;
      if (r.ok) { aviso(`Listo: ${d.nombre.trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase())} ya puede entrar con su DNI y la clave 12345.`, true); form.reset(); form.querySelector('select').value = 'operario'; cargar(); }
      else aviso(r.error || 'No se pudo crear', false);
    };
    list.addEventListener('click', async e => {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      const it = b.closest('.us-it'), nom = it.querySelector('b').textContent, a = b.dataset.a;
      const preg = { blanquear: `¿Volver la contraseña de ${nom} a 12345? Va a tener que cambiarla al entrar.`, desactivar: `¿Desactivar a ${nom}? No va a poder entrar.`, activar: `¿Activar a ${nom}?` }[a];
      if (!confirm(preg)) return;
      b.disabled = true;
      const r = await api('/api/usuarios/actualizar', { id: +it.dataset.id, accion: a });
      aviso(r.ok ? 'Cambio guardado' : (r.error || 'No se pudo'), r.ok); cargar();
    });
    list.addEventListener('change', async e => {
      const s = e.target.closest('select[data-a="rol"]'); if (!s) return;
      const it = s.closest('.us-it');
      if (!confirm(`¿Cambiar el rol de ${it.querySelector('b').textContent} a ${s.options[s.selectedIndex].text}? Se le cierra la sesión.`)) { cargar(); return; }
      const r = await api('/api/usuarios/actualizar', { id: +it.dataset.id, accion: 'rol', rol: s.value });
      aviso(r.ok ? 'Rol actualizado' : (r.error || 'No se pudo'), r.ok); cargar();
    });
    form.querySelector('[name=dni]').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8); };
    cargar().then(() => { form.querySelector('select').value = 'operario'; });
    return { recargar: cargar };
  }
  window.Usuarios = { montar };
})();
