// DDJJ Res. 1104 · precios y volúmenes de combustibles (Secretaría de Energía). Panel del auditor en panel.html.
// Uso: DDJJ1104.montar(elemento, { api, token, anio, mes }).
// La declaración y el TXT no se guardan: se arman acá con los litros y precios de la base y los impuestos que se cargan.
(function () {
  const NOMBRES = { 2: 'Nafta (súper) entre 92 y 95 Ron', 19: 'Gas Oil Grado 2', 21: 'Gas Oil Grado 3', 3: 'Nafta (premium) de más de 95 Ron' };
  // impuestos por litro, en el orden en que van en el TXT (el IVA va entre iibb y fdo)
  const IMP = [['icl', 'Imp. comb. líquidos'], ['co2', 'Dióxido de carbono'], ['mun', 'Tasa municipal'], ['vial', 'Tasa vial'], ['iibb', 'Ingresos brutos'], ['fdo', 'Fdo. fiduciario']];
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const red = (n, d) => Number(Math.round(Number(n.toFixed(8) + 'e' + d)) + 'e-' + d);

  // Misma cuenta que la planilla: sin impuestos = (precio − impuestos) / 1,21; el IVA es lo que queda.
  function calcular(precio, imp) {
    const otros = IMP.reduce((s, [k]) => s + imp[k], 0);
    const si = red((precio - otros) / 1.21, 3);
    return { si, iva: red(precio - otros - si, 4) };
  }
  // filas: [{codigo, litros, precio, imp}]. El precio promedio ponderado es el del último día. Punto decimal, volumen en m³ y CRLF.
  function armarTxt(cfg, anio, mes, filas) {
    return filas.map((x, i) => {
      const { si, iva } = calcular(x.precio, x.imp), t = x.imp;
      return [cfg.cuit, cfg.operador, anio + String(mes).padStart(2, '0'), 'o', x.codigo, NOMBRES[x.codigo], 4, 'Al público',
        si, x.precio, red(x.litros / 1000, 5), x.precio, i + 1, 'F', t.icl, t.co2, t.mun, t.vial, t.iibb, iva, t.fdo].join(';') + '\r\n';
    }).join('');
  }
  // miles: en litros y precios "190.993" son miles; en los impuestos "335.7508" es decimal
  function num(s, miles) {
    s = String(s == null ? '' : s).replace(/[$\s]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (miles && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^\d+(\.\d+)?$/.test(s) ? +s : NaN;
  }

  const css = `
  .dj{display:flex;flex-direction:column;gap:10px}
  .dj .dj-in{border:1px solid #e8e9ee;border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;width:104px;text-align:right;background:#fff;color:#111322}
  .dj .dj-in[data-k=icl],.dj .dj-in[data-k=co2]{width:84px}.dj .dj-in[data-k=mun],.dj .dj-in[data-k=vial],.dj .dj-in[data-k=iibb],.dj .dj-in[data-k=fdo]{width:60px}
  .dj .dj-in.mal{border-color:#e5484d}
  .dj th,.dj td{padding-left:6px;padding-right:6px}.dj td{vertical-align:middle}.dj td small{display:block;color:#7a7f8c;font-size:11px;margin-top:2px;white-space:nowrap}
  .dj pre{margin:0;background:#f6f6f9;border-radius:10px;padding:11px 12px;font:11.5px/1.6 ui-monospace,Menlo,monospace;overflow:auto;white-space:pre}
  .dj .dj-av{background:#fff6e5;color:#8a4b08;border-radius:9px;padding:8px 11px;font-size:12.5px;margin-top:8px}
  .dj .dj-av:empty{display:none}
  .dj .dj-fal{color:#b45309;font-size:12.5px;margin:0 0 8px}.dj .dj-fal:empty{display:none}
  .dj .dj-cfg{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.dj .dj-cfg label{width:190px;display:flex;flex-direction:column;gap:5px;font-size:12px;color:#7a7f8c}
  .dj .dj-cfg input{border:1px solid #e8e9ee;border-radius:8px;padding:7px 9px;font:inherit;font-size:13px;color:#111322;width:100%}
  .dj .dj-cfg .btn{padding:8px 12px}
  .dj .btn:disabled{opacity:.5;cursor:default}
  @media (max-width:760px){.dj .dj-in{font-size:16px}.dj .dj-cfg input{font-size:16px}.dj .dj-cfg label{width:100%}.dj .ph .btn{display:inline-flex}}`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = (n, d) => n.toLocaleString('es-AR', { maximumFractionDigits: d });
  const dia = f => f.slice(8, 10) + '/' + f.slice(5, 7);

  function montar(el, cfg) {
    if (!document.getElementById('dj-css')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'dj-css', textContent: css }));
    let anio = cfg.anio, mes = cfg.mes, conf = { cuit: '', operador: '' }, prods = [], pedido = 0;
    const api = async (ruta, datos) => {
      const o = { headers: { Authorization: 'Bearer ' + cfg.token } };
      if (datos) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(datos); }
      try { const r = await fetch(cfg.api + ruta, o); if (r.status === 401) { location.replace('./'); return {}; } return await r.json(); }
      catch (e) { return { ok: false, error: 'Sin conexión' }; }
    };
    const hoy = new Date(Date.now() - 3 * 36e5), ops = [];
    for (let i = 0; i < 24; i++) { const d = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - i, 1)); ops.push([d.getUTCFullYear(), d.getUTCMonth() + 1]); }
    if (!ops.some(o => o[0] === anio && o[1] === mes)) [anio, mes] = ops[0];

    el.innerHTML = `<div class="dj">
      <div class="pn"><div class="ph">Datos del operador</div>
        <div class="dj-cfg"><label>CUIT<input data-c="cuit" inputmode="numeric" autocomplete="off"></label>
          <label>Número de operador<input data-c="operador" inputmode="numeric" autocomplete="off"></label>
          <button type="button" class="btn" data-guardar>Guardar</button><span class="mu" data-msg role="status"></span></div></div>
      <div class="pn"><div class="ph">Precios y volúmenes del mes <span class="r"><select data-per aria-label="Período">${ops.map(o =>
        `<option value="${o[0]}-${o[1]}"${o[0] === anio && o[1] === mes ? ' selected' : ''}>${MESES[o[1] - 1]} ${o[0]}</option>`).join('')}</select></span></div>
        <p class="mu" style="margin:0 0 10px">Litros de los cierres de turno y precio del último turno del mes. Todo se puede corregir. Los impuestos van en pesos por litro.</p>
        <div style="overflow-x:auto" data-tabla></div><div class="dj-av" data-av></div></div>
      <div class="pn"><div class="ph">Archivo para presentar <span class="r"><button type="button" class="btn g" data-bajar disabled>Descargar TXT</button></span></div>
        <p class="dj-fal" data-fal></p><pre data-txt hidden></pre></div></div>`;
    const $ = s => el.querySelector(s);

    const leer = () => prods.map((p, i) => {
      const v = k => $(`[data-i="${i}"][data-k="${k}"]`).value;
      return { codigo: p.codigo, nombre: p.nombre, litros: num(v('litros'), true), precio: num(v('precio'), true), imp: Object.fromEntries(IMP.map(([k]) => [k, num(v(k))])) };
    });
    function armar() {
      const falta = [], filas = leer();
      if (!conf.operador) falta.push('guardar el número de operador');
      if (!conf.cuit) falta.push('guardar el CUIT');
      filas.forEach((x, i) => {
        const r = x.litros > 0 && x.precio > 0 && IMP.every(([k]) => x.imp[k] >= 0) ? calcular(x.precio, x.imp) : null;
        $(`[data-si="${i}"]`).textContent = r ? ar(r.si, 3) : '—'; $(`[data-iva="${i}"]`).textContent = r ? ar(r.iva, 4) : '—';
        $(`[data-m3="${i}"]`).textContent = x.litros >= 0 ? ar(x.litros / 1000, 5) + ' m³' : '';
        el.querySelectorAll(`[data-i="${i}"]`).forEach(e => e.classList.toggle('mal', e.value.trim() !== '' && isNaN(num(e.value, /litros|precio/.test(e.dataset.k)))));
        if (x.litros === 0) return;                       // sin ventas: no va en el archivo
        if (!(x.litros > 0)) falta.push('litros de ' + x.nombre);
        if (!(x.precio > 0)) falta.push('precio de ' + x.nombre);
        const fi = IMP.filter(([k]) => isNaN(x.imp[k])).map(([, t]) => t.toLowerCase());
        if (fi.length) falta.push(fi.join(' y ') + ' de ' + x.nombre);
        else if (r && r.si <= 0) falta.push('revisar los impuestos de ' + x.nombre + ' (superan el precio)');
      });
      const van = filas.filter(x => x.litros !== 0);
      if (prods.length && !van.length) falta.push('litros vendidos: no hay ninguno en el mes');
      const ok = prods.length && !falta.length, txt = ok ? armarTxt(conf, anio, mes, van) : '';
      $('[data-fal]').textContent = falta.length ? 'Falta: ' + falta.join(' · ') + '.' : '';
      $('[data-txt]').hidden = !ok; $('[data-txt]').textContent = txt; $('[data-bajar]').disabled = !ok;
      return txt;
    }
    async function cargar() {
      const n = ++pedido; prods = []; $('[data-av]').textContent = ''; $('[data-tabla]').innerHTML = '<p class="mu">Cargando…</p>';
      $('[data-bajar]').disabled = true; $('[data-txt]').hidden = true; $('[data-fal]').textContent = '';
      const d = await api(`/api/ddjj1104?anio=${anio}&mes=${mes}`);
      if (n !== pedido) return;                           // ya se eligió otro mes
      if (!d.ok) { $('[data-tabla]').innerHTML = `<p style="color:#e5484d">${esc(d.error || 'No se pudo cargar')}</p>`; return; }
      conf = d.config || conf;
      ['cuit', 'operador'].forEach(k => { $(`[data-c="${k}"]`).value = conf[k] || ''; });
      prods = d.productos || [];
      const av = [], t = d.turnos;
      if (t.con_litros < t.esperados) av.push(`Hay litros en ${t.con_litros} de los ${t.esperados} turnos del mes: completá los litros con el total real antes de presentar.`);
      prods.forEach(p => { const c = p.cierre, l = p.lista;
        if (c && l && l.fecha > c.fecha && Math.round(l.precio) !== +c.precio) av.push(`${p.nombre}: la lista de precios tiene $ ${ar(+l.precio, 2)} desde el ${dia(l.fecha)}, posterior al último cierre. Revisá cuál corresponde.`); });
      $('[data-av]').innerHTML = av.map(esc).join('<br>');
      const inp = (i, k, v, et) => `<input class="dj-in" inputmode="decimal" autocomplete="off" data-i="${i}" data-k="${k}" value="${esc(v)}" aria-label="${esc(et)}">`;
      $('[data-tabla]').innerHTML = `<table><tr><th>Producto</th><th>Litros</th><th>Precio último día</th>${IMP.map(x => `<th>${x[1]}</th>`).join('')}<th class="n">Sin impuestos</th><th class="n">IVA</th></tr>` +
        prods.map((p, i) => {
          const c = p.cierre, l = p.lista, pr = c || l;
          const de = c ? `${c.ultimo ? '' : 'último cierre: '}${dia(c.fecha)} · ${esc(String(c.turno).replace(/ \(.*/, ''))}` : l ? `lista de precios del ${dia(l.fecha)}/${l.fecha.slice(0, 4)}` : 'sin precio cargado';
          return `<tr><td><b>${esc(p.nombre)}</b><small>${p.codigo} · ${esc(NOMBRES[p.codigo])}</small></td>
            <td>${inp(i, 'litros', +p.litros ? ar(+p.litros, 2) : '', 'Litros de ' + p.nombre)}<small data-m3="${i}"></small></td>
            <td>${inp(i, 'precio', pr ? ar(+pr.precio, 2) : '', 'Precio de ' + p.nombre)}<small>${de}</small></td>
            ${IMP.map(([k, et]) => `<td>${inp(i, k, k === 'icl' || k === 'co2' ? '' : '0', et + ' de ' + p.nombre)}</td>`).join('')}
            <td class="n" data-si="${i}"></td><td class="n" data-iva="${i}"></td></tr>`;
        }).join('') + '</table>';
      armar();
    }

    el.addEventListener('input', e => { if (e.target.matches('.dj-in')) armar(); });
    $('[data-per]').onchange = e => { [anio, mes] = e.target.value.split('-').map(Number); cargar(); };
    $('[data-guardar]').onclick = async e => {
      const b = e.target, m = $('[data-msg]'); b.disabled = true; m.style.color = ''; m.textContent = 'Guardando…';
      const r = await api('/api/ddjj1104', { cuit: $('[data-c="cuit"]').value, operador: $('[data-c="operador"]').value });
      b.disabled = false; m.textContent = r.ok ? 'Guardado' : r.error || 'No se pudo guardar'; m.style.color = r.ok ? '#16a34a' : '#e5484d';
      if (r.ok) { conf = r.config; $('[data-c="cuit"]').value = conf.cuit; if (prods.length) armar(); }
    };
    $('[data-bajar]').onclick = () => {
      const txt = armar(); if (!txt) return;
      const u = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
      const a = Object.assign(document.createElement('a'), { href: u, download: `EXPORT${anio}${String(mes).padStart(2, '0')}.txt` });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    };
    cargar();
  }
  window.DDJJ1104 = { montar, armarTxt, calcular, num };
})();
