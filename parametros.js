// Configuración del auditor: conceptos y sus parámetros, reglas de carga, cajas y usuarios.
// La usan panel.html (Administración › Configuración) y carga.html (Operario › Configuración).
// Uso: Parametros.montar(elemento, { api, token, alGuardar }) — necesita usuarios.js cargado antes.
(function () {
  const css = `
  .pm{font:13px/1.45 Inter,system-ui,sans-serif;color:#111322}
  .pm-tabs{display:flex;gap:4px;background:#f1f2f5;border-radius:11px;padding:3px;margin-bottom:14px;overflow-x:auto;scrollbar-width:none}
  .pm-tabs::-webkit-scrollbar{display:none}
  .pm-tabs button{border:0;background:none;padding:8px 14px;border-radius:9px;font:inherit;font-size:13px;color:#7a7f8c;cursor:pointer;white-space:nowrap}
  .pm-tabs button.on{background:#fff;color:#5b4ee6;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
  .pm-sec{display:none}.pm-sec.on{display:block}
  .pm-hint{font-size:12px;color:#7a7f8c;margin:0 0 10px}
  .pm-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
  .pm-in,.pm label.f input,.pm label.f select,.pm label.f textarea{border:1px solid #e8e9ee;border-radius:10px;padding:9px 11px;font:inherit;font-size:14px;background:#fff;color:#111322;width:100%;min-width:0}
  .pm-bar .pm-in{width:auto;padding:7px 10px;font-size:13px}
  .pm label.f{display:flex;flex-direction:column;gap:5px;font-size:12px;color:#7a7f8c;min-width:0}
  .pm label.f textarea{resize:vertical}
  .pm .req::after{content:' *';color:#e5484d}
  .pm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #e8e9ee;background:#fff;border-radius:9px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer;color:#3a3f4b}
  .pm-btn.g{background:#5b4ee6;border-color:#5b4ee6;color:#fff;font-weight:600}
  .pm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pm-grid>*{min-width:0}.pm-full{grid-column:1/-1}
  .pm-chk{display:flex;gap:8px;align-items:flex-start;font-size:13px;color:#111322;cursor:pointer}
  .pm-chk input{width:18px;height:18px;margin:0;accent-color:#5b4ee6;flex-shrink:0}
  .pm-scroll{overflow:auto}
  .pm table{width:100%;border-collapse:collapse;font-size:12.5px}
  .pm th{text-align:left;font-family:ui-monospace,Menlo,monospace;font-weight:500;font-size:10.5px;text-transform:uppercase;color:#7a7f8c;padding:7px 8px;border-bottom:1px solid #e8e9ee;white-space:nowrap}
  .pm td{padding:8px;border-bottom:1px solid #f1f2f5;vertical-align:top}
  .pm tr[data-c]{cursor:pointer}.pm tr[data-c]:hover td{background:#fafafb}
  .pm .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
  .pm .mono{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;color:#7a7f8c}
  .pm-ch{display:inline-block;font-size:10.5px;padding:1px 7px;border-radius:5px;font-weight:600;white-space:nowrap}
  .pm-ch.up{background:#e9f9ef;color:#16a34a}.pm-ch.nt{background:#f1f0ff;color:#5b4ee6}.pm-ch.wn{background:#fff6e5;color:#b45309}.pm-ch.gr{background:#f1f2f5;color:#7a7f8c}
  .pm-res{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px}
  .pm-res div{border:1px solid #e8e9ee;border-radius:10px;padding:8px 10px}.pm-res b{display:block;font-size:16px}.pm-res small{color:#7a7f8c;font-size:11.5px}
  .pm-it{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #f1f2f5;cursor:pointer}.pm-it:last-child{border:0}
  .pm-it b{display:block}.pm-it small{color:#7a7f8c;font-size:11.5px}.pm-it>:last-child{margin-left:auto}
  .pm-bg{display:none;position:fixed;inset:0;background:rgba(17,19,34,.35);z-index:200}.pm-bg.on{display:block}
  .pm-modal{display:none;position:fixed;z-index:201;background:#fff;overflow:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(640px,calc(100vw - 30px));max-height:88vh;border-radius:16px;padding:16px;box-shadow:0 20px 60px rgba(17,19,34,.25)}
  .pm-modal.on{display:block}
  .pm-modal h3{margin:0 0 12px;font-size:16px;display:flex;align-items:center}.pm-modal h3 button{margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#7a7f8c}
  .pm-sub{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;text-transform:uppercase;color:#5b4ee6;margin:6px 0 -2px}
  .pm-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111322;color:#fff;padding:11px 16px;border-radius:12px;font-size:13.5px;z-index:210;display:none;max-width:calc(100vw - 30px)}
  .pm-toast.on{display:block}.pm-toast.er{background:#e5484d}
  @media (max-width:760px){
    .pm-grid{grid-template-columns:minmax(0,1fr)}.pm-res{grid-template-columns:repeat(2,minmax(0,1fr))}
    .pm-in,.pm label.f input,.pm label.f select,.pm label.f textarea,.pm-bar .pm-in{font-size:16px}
    .pm-modal{left:0;right:0;top:auto;bottom:0;transform:none;width:auto;border-radius:18px 18px 0 0;max-height:90vh;padding:14px 14px calc(16px + env(safe-area-inset-bottom))}
    .pm-toast{bottom:calc(84px + env(safe-area-inset-bottom))}
    .pm table.pm-conc tr:first-child{display:none}
    .pm table.pm-conc tr{display:block;padding:10px 0;border-bottom:1px solid #f1f2f5}
    .pm table.pm-conc td{display:inline-block;border:0;padding:2px 6px 2px 0}
    .pm table.pm-conc td:first-child{display:block}
    .pm table.pm-conc td.n{text-align:left}
  }`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f$ = n => '$ ' + Math.abs(+n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  function parseImporte(s) {
    s = String(s || '').replace(/[$\s]/g, ''); if (!s) return NaN;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
    return /^\d+(\.\d{1,2})?$/.test(s) ? +s : NaN;
  }
  const ETQ = {
    tipo: { ingreso: 'Ingreso', egreso: 'Egreso', interno: 'Mov. de caja' },
    comportamiento: { fijo: 'Costo fijo', variable: 'Costo variable', semivariable: 'Semivariable', no_aplica: 'No aplica' },
    naturaleza: { operativo: 'Operativo', administrativo: 'Administrativo', comercial: 'Comercial', financiero: 'Financiero', impositivo: 'Impositivo', inversion: 'Inversión', interno: 'Interno' },
    frecuencia: { diaria: 'Diaria', semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual', bimestral: 'Bimestral', anual: 'Anual', eventual: 'Cuando ocurre' },
  };
  const CENTROS = ['Playa', 'Refishop', 'Administración', 'General'];
  const LINEAS = ['Ventas en efectivo', 'Ventas tienda/lubricantes', 'Otros ingresos', 'Compra combustible', 'Compra tienda/lubricantes', 'Sueldos + Cargas Sociales', 'Servicios (luz,agua,teléfono)', 'Flete', 'Camión propio', 'Honorarios', 'Mantenimiento', 'Seguro', 'Varios', 'Gastos bancarios', 'Proyecto de Inversión', 'Cambio de Imagen REFIPLUS', 'Impuestos', 'Préstamos recibidos', 'Pago préstamo BANCARIO', 'Pago préstamo NO BANCARIO', 'Aportes / Retiros socios'];
  const opts = (obj, v) => Object.entries(obj).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');

  function montar(el, cfg) {
    if (!document.getElementById('pm-css')) { const st = document.createElement('style'); st.id = 'pm-css'; st.textContent = css; document.head.appendChild(st); }
    let bg = document.getElementById('pm-bg'), modal, toastEl;
    if (!bg) {
      document.body.insertAdjacentHTML('beforeend', '<div class="pm-bg" id="pm-bg"></div><div class="pm-modal pm" id="pm-modal"></div><div class="pm-toast" id="pm-toast"></div>');
      bg = document.getElementById('pm-bg');
    }
    modal = document.getElementById('pm-modal'); toastEl = document.getElementById('pm-toast');
    const cerrar = () => { modal.classList.remove('on'); bg.classList.remove('on'); };
    const abrir = html => { modal.innerHTML = html; modal.classList.add('on'); bg.classList.add('on'); modal.querySelector('[data-cerrar]').onclick = cerrar; };
    bg.onclick = cerrar;
    let tt; const toast = (t, er) => { toastEl.textContent = t; toastEl.className = 'pm-toast on' + (er ? ' er' : ''); clearTimeout(tt); tt = setTimeout(() => toastEl.className = 'pm-toast', er ? 4500 : 2500); };
    const api = async (ruta, datos, get) => {
      const o = { headers: { Authorization: 'Bearer ' + cfg.token } };
      if (datos && !get) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(datos); }
      else if (datos) ruta += '?' + new URLSearchParams(datos);
      try { const r = await fetch(cfg.api + ruta, o); if (r.status === 401) { location.replace('./'); return {}; } return await r.json(); }
      catch (e) { return { ok: false, error: 'Sin conexión' }; }
    };

    el.classList.add('pm');
    el.innerHTML = `
      <div class="pm-tabs"><button data-t="conc" class="on">Conceptos y parámetros</button><button data-t="reglas">Reglas de carga</button><button data-t="cajas">Cajas y cuentas</button><button data-t="usr">Usuarios</button></div>
      <div class="pm-sec on" data-s="conc">
        <p class="pm-hint">Cada concepto define cómo se carga y cómo se analiza: si es costo fijo o variable, cada cuánto se carga (diario, semanal, mensual…), su naturaleza y centro de costo, el vencimiento, el monto esperado, el tope que dispara una alerta y qué datos se le piden al operario. Tocá uno para cambiarlo.</p>
        <div class="pm-res" data-r></div>
        <div class="pm-bar">
          <input class="pm-in" data-f="q" placeholder="Buscar…" style="min-width:140px">
          <select class="pm-in" data-f="tipo"><option value="">Todos los tipos</option>${opts(ETQ.tipo)}<option value="inactivo">Desactivados</option></select>
          <select class="pm-in" data-f="comp"><option value="">Fijo y variable</option>${opts(ETQ.comportamiento)}</select>
          <select class="pm-in" data-f="frec"><option value="">Toda frecuencia</option>${opts(ETQ.frecuencia)}</select>
          <button class="pm-btn g" data-nuevo style="margin-left:auto">＋ Nuevo concepto</button>
        </div>
        <div class="pm-scroll"><table class="pm-conc" data-tabla></table></div>
      </div>
      <div class="pm-sec" data-s="reglas">
        <p class="pm-hint">Reglas que valen para todas las cargas de los operarios.</p>
        <form class="pm-grid" data-reglas>
          <label class="f"><span>Días para atrás que puede cargar el operario</span><input type="number" min="0" max="365" name="dias_retroactivos"></label>
          <label class="f"><span>Horas para anular su propia carga</span><input type="number" min="0" max="365" name="horas_edicion"></label>
          <label class="f pm-full"><span>¿Qué cargas revisa el auditor?</span><select name="revision"><option value="alertas">Solo las que tienen alertas (tope, duplicadas, atrasadas, fuera de referencia)</option><option value="todas">Todas: quedan pendientes hasta aprobarlas</option><option value="ninguna">Ninguna: se aprueban solas</option></select></label>
          <label class="f"><span>Medios de pago (uno por renglón)</span><textarea name="medios_pago" rows="7"></textarea></label>
          <label class="f"><span>Turnos (uno por renglón)</span><textarea name="turnos" rows="7"></textarea></label>
          <button class="pm-btn g pm-full" type="submit">Guardar reglas</button>
        </form>
      </div>
      <div class="pm-sec" data-s="cajas">
        <div class="pm-bar"><p class="pm-hint" style="margin:0">Cajas, bancos y billeteras donde se registran los movimientos.</p><button class="pm-btn" data-nueva style="margin-left:auto">＋ Nueva</button></div>
        <div data-cajas></div>
      </div>
      <div class="pm-sec" data-s="usr"><div data-usr></div></div>`;
    const $ = s => el.querySelector(s);
    let D, usr;

    el.querySelector('.pm-tabs').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      el.querySelectorAll('.pm-tabs button').forEach(x => x.classList.toggle('on', x === b));
      el.querySelectorAll('.pm-sec').forEach(s => s.classList.toggle('on', s.dataset.s === b.dataset.t));
      if (b.dataset.t === 'usr') { if (!usr && window.Usuarios) usr = Usuarios.montar($('[data-usr]'), cfg); else if (usr) usr.recargar(); }
    };

    async function cargar() {
      D = await api('/api/carga/inicio', { todos: true }, true);
      if (!D.ok) { $('[data-tabla]').innerHTML = `<tr><td>${esc(D.error || 'No se pudo cargar')}</td></tr>`; return; }
      tabla();
      const act = D.conceptos.filter(c => c.activo && c.tipo === 'egreso');
      const n = k => act.filter(c => c.comportamiento === k).length;
      $('[data-r]').innerHTML = [['Conceptos activos', D.conceptos.filter(c => c.activo).length, `${D.conceptos.filter(c => !c.activo).length} desactivados`],
        ['Costos fijos', n('fijo'), 'gastos que no dependen de las ventas'], ['Variables y semivariables', n('variable') + n('semivariable'), 'se mueven con la actividad'],
        ['Con vencimiento', D.conceptos.filter(c => c.activo && c.dia_vencimiento).length, 'se controlan cada mes']]
        .map(([t, v, s]) => `<div><small>${t}</small><b>${v}</b><small>${s}</small></div>`).join('');
      const F = $('[data-reglas]'), P = D.parametros;
      F.dias_retroactivos.value = P.dias_retroactivos; F.horas_edicion.value = P.horas_edicion; F.revision.value = P.revision;
      F.medios_pago.value = (P.medios_pago || []).join('\n'); F.turnos.value = (P.turnos || []).join('\n');
      $('[data-cajas]').innerHTML = D.fuentes.map(x => `<div class="pm-it" data-f="${x.id}"><div><b>${esc(x.nombre)}</b><small>${esc(x.tipo)} · ${esc(x.centro)}${x.solo_auditor ? ' · solo auditor' : ''}</small></div><span class="pm-ch ${x.activo ? 'up' : 'gr'}">${x.activo ? 'Activa' : 'Desactivada'}</span></div>`).join('');
    }
    function tabla() {
      const q = $('[data-f=q]').value.trim().toLowerCase(), t = $('[data-f=tipo]').value, cp = $('[data-f=comp]').value, fr = $('[data-f=frec]').value;
      const L = D.conceptos.filter(c => (!q || (c.nombre + ' ' + c.categoria).toLowerCase().includes(q)) && (t === 'inactivo' ? !c.activo : (!t || c.tipo === t)) && (!cp || c.comportamiento === cp) && (!fr || c.frecuencia === fr));
      $('[data-tabla]').innerHTML = '<tr><th>Concepto</th><th>Tipo</th><th>Costo</th><th>Frecuencia</th><th>Naturaleza</th><th>Centro</th><th class="n">Vence</th><th class="n">Referencia</th><th class="n">Tope</th><th>Pide</th><th>Carga</th></tr>' +
        L.map(c => `<tr data-c="${c.id}" style="${c.activo ? '' : 'opacity:.5'}"><td><b>${esc(c.nombre)}</b><br><span class="mono">${esc(c.categoria)}${c.linea_cf ? ' → ' + esc(c.linea_cf) : ''}</span></td>
          <td>${ETQ.tipo[c.tipo]}</td><td>${c.tipo === 'egreso' ? `<span class="pm-ch ${c.comportamiento === 'fijo' ? 'nt' : c.comportamiento === 'no_aplica' ? 'gr' : 'wn'}">${ETQ.comportamiento[c.comportamiento]}</span>` : '<span class="mono">–</span>'}</td>
          <td>${ETQ.frecuencia[c.frecuencia]}</td><td>${ETQ.naturaleza[c.naturaleza]}${c.controlable ? '' : ' <span class="mono">· no controlable</span>'}</td><td>${esc(c.centro)}</td>
          <td class="n">${c.dia_vencimiento ? 'día ' + c.dia_vencimiento : '–'}</td><td class="n">${c.monto_referencia ? f$(c.monto_referencia) : '–'}</td><td class="n">${c.tope_alerta ? f$(c.tope_alerta) : '–'}</td>
          <td class="mono">${[c.pide_comprobante && 'comprob.', c.pide_observacion && 'observ.', c.pide_turno && 'turno'].filter(Boolean).join(', ') || '–'}</td><td>${c.quien_carga === 'auditor' ? 'Auditor' : 'Operario'}</td></tr>`).join('') +
        (L.length ? '' : '<tr><td colspan="11" class="mono" style="text-align:center;padding:20px">No hay conceptos con esos filtros</td></tr>');
    }
    el.querySelectorAll('[data-f]').forEach(i => i.oninput = tabla);
    $('[data-tabla]').onclick = e => { const tr = e.target.closest('tr[data-c]'); if (tr) concepto(D.conceptos.find(c => c.id === +tr.dataset.c)); };
    $('[data-nuevo]').onclick = () => concepto({ tipo: 'egreso', comportamiento: 'variable', naturaleza: 'operativo', frecuencia: 'eventual', centro: 'General', controlable: true, quien_carga: 'operario', activo: true, orden: 100 });

    function concepto(c) {
      const ck = (n, t) => `<label class="pm-chk"><input type="checkbox" name="${n}" ${c[n] ? 'checked' : ''}> ${t}</label>`;
      const imp = v => v != null && v !== '' ? (+v).toLocaleString('es-AR') : '';
      abrir(`<h3>${c.id ? 'Editar concepto' : 'Nuevo concepto'}<button type="button" data-cerrar>✕</button></h3>
       <form class="pm-grid" autocomplete="off">
        <div class="pm-sub pm-full">Identificación</div>
        <label class="f"><span class="req">Nombre</span><input name="nombre" maxlength="60" value="${esc(c.nombre || '')}" required></label>
        <label class="f"><span class="req">Categoría</span><input name="categoria" maxlength="60" value="${esc(c.categoria || '')}" required list="pm-cat"></label>
        <label class="f"><span>Tipo</span><select name="tipo">${opts(ETQ.tipo, c.tipo)}</select></label>
        <label class="f"><span>Línea del cash flow</span><select name="linea_cf"><option value="">— ninguna —</option>${LINEAS.map(x => `<option ${x === c.linea_cf ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        <div class="pm-sub pm-full">Para la toma de decisión</div>
        <label class="f"><span>Comportamiento del costo</span><select name="comportamiento">${opts(ETQ.comportamiento, c.comportamiento)}</select></label>
        <label class="f"><span>Naturaleza</span><select name="naturaleza">${opts(ETQ.naturaleza, c.naturaleza)}</select></label>
        <label class="f"><span>Centro de costo</span><select name="centro">${CENTROS.map(x => `<option ${x === c.centro ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="f"><span>Monto de referencia por mes</span><input name="monto_referencia" inputmode="decimal" value="${imp(c.monto_referencia)}" placeholder="Lo esperado / presupuesto"></label>
        <div class="pm-full">${ck('controlable', 'Gasto controlable: la gestión lo puede reducir')}</div>
        <div class="pm-sub pm-full">Temporalidad y control</div>
        <label class="f"><span>Frecuencia de carga</span><select name="frecuencia">${opts(ETQ.frecuencia, c.frecuencia)}</select></label>
        <label class="f"><span>Día de vencimiento (1–31)</span><input name="dia_vencimiento" type="number" min="1" max="31" value="${c.dia_vencimiento || ''}"></label>
        <label class="f"><span>Tope de alerta por carga</span><input name="tope_alerta" inputmode="decimal" value="${imp(c.tope_alerta)}" placeholder="Si se supera, va a revisión"></label>
        <label class="f"><span>¿Quién lo carga?</span><select name="quien_carga"><option value="operario" ${c.quien_carga === 'operario' ? 'selected' : ''}>Operario (y auditor)</option><option value="auditor" ${c.quien_carga === 'auditor' ? 'selected' : ''}>Solo el auditor</option></select></label>
        <div class="pm-sub pm-full">Formulario del operario</div>
        <label class="f"><span>Caja sugerida</span><select name="fuente_id"><option value="">— ninguna —</option>${D.fuentes.map(x => `<option value="${x.id}" ${x.id === c.fuente_id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>
        <label class="f"><span>Orden en la lista</span><input name="orden" type="number" value="${c.orden || 100}"></label>
        <label class="f pm-full"><span>Ayuda que ve el operario</span><input name="ayuda" maxlength="200" value="${esc(c.ayuda || '')}" placeholder="Ej.: cargá el número de remito"></label>
        <div class="pm-full" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">${ck('pide_comprobante', 'Pide n° de comprobante')}${ck('pide_observacion', 'Pide observación')}${ck('pide_turno', 'Pide turno')}${ck('activo', 'Activo')}</div>
        <button class="pm-btn g pm-full" type="submit">Guardar</button>
       </form>
       <datalist id="pm-cat">${[...new Set(D.conceptos.map(x => x.categoria))].sort().map(x => `<option value="${esc(x)}">`).join('')}</datalist>`);
      modal.querySelector('form').onsubmit = async e => {
        e.preventDefault();
        const F = e.target, d = { id: c.id || '' };
        ['nombre', 'categoria', 'tipo', 'comportamiento', 'frecuencia', 'naturaleza', 'centro', 'linea_cf', 'dia_vencimiento', 'fuente_id', 'quien_carga', 'orden', 'ayuda'].forEach(k => d[k] = F[k].value);
        for (const k of ['monto_referencia', 'tope_alerta']) { const v = F[k].value.trim(); if (v) { d[k] = parseImporte(v); if (isNaN(d[k])) return toast('Revisá el importe de ' + k.replace('_', ' '), true); } else d[k] = ''; }
        ['pide_comprobante', 'pide_observacion', 'pide_turno', 'controlable', 'activo'].forEach(k => d[k] = F[k].checked);
        const r = await api('/api/param/concepto', d);
        if (!r.ok) return toast(r.error || 'No se pudo guardar', true);
        toast('Concepto guardado'); cerrar(); cargar(); cfg.alGuardar && cfg.alGuardar();
      };
    }
    $('[data-reglas]').onsubmit = async e => {
      e.preventDefault(); const F = e.target, lista = t => t.split('\n').map(x => x.trim()).filter(Boolean);
      const r = await api('/api/param/general', { dias_retroactivos: +F.dias_retroactivos.value, horas_edicion: +F.horas_edicion.value, revision: F.revision.value, medios_pago: lista(F.medios_pago.value), turnos: lista(F.turnos.value) });
      if (!r.ok) return toast(r.error || 'No se pudo guardar', true);
      toast('Reglas guardadas'); cfg.alGuardar && cfg.alGuardar();
    };
    function caja(x) {
      abrir(`<h3>${x.id ? 'Editar caja / cuenta' : 'Nueva caja / cuenta'}<button type="button" data-cerrar>✕</button></h3>
       <form class="pm-grid">
        <label class="f pm-full"><span class="req">Nombre</span><input name="nombre" maxlength="60" value="${esc(x.nombre || '')}" required></label>
        <label class="f"><span>Tipo</span><select name="tipo">${['caja', 'banco', 'billetera'].map(t => `<option ${t === x.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="f"><span>Centro</span><select name="centro">${CENTROS.map(t => `<option ${t === x.centro ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="pm-chk"><input type="checkbox" name="activo" ${x.activo !== false ? 'checked' : ''}> Activa</label>
        <label class="pm-chk"><input type="checkbox" name="solo_auditor" ${x.solo_auditor ? 'checked' : ''}> Solo la usa el auditor</label>
        <button class="pm-btn g pm-full" type="submit">Guardar</button></form>`);
      modal.querySelector('form').onsubmit = async e => {
        e.preventDefault(); const F = e.target;
        const r = await api('/api/param/fuente', { id: x.id || '', nombre: F.nombre.value, tipo: F.tipo.value, centro: F.centro.value, activo: F.activo.checked, solo_auditor: F.solo_auditor.checked });
        if (!r.ok) return toast(r.error || 'No se pudo guardar', true);
        toast('Guardado'); cerrar(); cargar(); cfg.alGuardar && cfg.alGuardar();
      };
    }
    $('[data-cajas]').onclick = e => { const it = e.target.closest('[data-f]'); if (it) caja(D.fuentes.find(x => x.id === +it.dataset.f)); };
    $('[data-nueva]').onclick = () => caja({ tipo: 'caja', centro: 'General' });

    cargar();
    return { recargar: cargar };
  }
  window.Parametros = { montar };
})();
