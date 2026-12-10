/* Indicadores de gestión · CPN² · El Portal de Cafayate
 * - Página "Indicadores" del tablero: Liquidez de corto plazo, Punto de equilibrio (m³) y Pesos constantes (IPC),
 *   cada uno con gráfico, los datos que lo componen, la fórmula y cómo leerlo.
 * - "Cargar datos" (sólo auditor): IPC, deudas y créditos del cierre, m³ vendidos y qué costos son fijos o variables.
 * - Botones rápidos del chat: muestran un resumen del indicador en el chat, piden a CPN² IA que lo explique
 *   y ofrecen abrir el panel completo.
 * Usa del tablero: API, TOK, Chart, window.go, window.ask, window.cpn2Ayuda, CPN2X (explicador.js).
 * Todo en pesos; para comparar meses se usan pesos constantes (IPC INDEC) a pesos del mes analizado.
 */
(() => {
  if (window.CPN2IND) return;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MC = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const C1 = '#5b4ee6', C2 = '#0ea5e9', C3 = '#f59e0b', GR = '#e8e9ee';   // paleta validada (claro): sólo identidad de series
  const per = { anio: 2026, mes: 9 };                                       // mismo período que el tablero
  const cache = {}, graf = {};
  let montado = false, cargaAbierta = false;

  // ---------- formato ----------
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nn = v => v != null && v !== '' && isFinite(+v);
  const f$ = v => !nn(v) ? 's/d' : (+v < 0 ? '-' : '') + '$ ' + Math.abs(Math.round(+v)).toLocaleString('es-AR');
  const fM = v => !nn(v) ? 's/d' : (+v < 0 ? '-' : '') + '$ ' + (Math.abs(+v) / 1e6).toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' M';
  const fn = (v, d = 2) => !nn(v) ? 's/d' : (+v).toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fp = v => !nn(v) ? 's/d' : (100 * v).toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const mesTxt = (m, a = per.anio) => MESES[m - 1] + ' ' + a;
  // semáforo: estado + ícono + palabra (nunca sólo color)
  function estado(v, u) {
    if (!nn(v) || !Array.isArray(u)) return { k: 'gr', t: 'Sin datos', i: '·' };
    return +v < u[0] ? { k: 'dn', t: 'Alerta', i: '✕' } : +v >= u[1] ? { k: 'up', t: 'Bien', i: '✓' } : { k: 'wn', t: 'Vigilar', i: '⚠' };
  }
  const chip = e => `<span class="chip ${e.k === 'gr' ? 'nt' : e.k}">${e.i} ${e.t}</span>`;

  const css = `
  .ind-g{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}
  .ind-g .box{height:270px}
  .ind-f{margin-top:12px;border-top:1px solid var(--bd,#e8e9ee);padding-top:10px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .ind-f div{background:#f7f7fb;border-radius:10px;padding:9px 11px;font-size:12px}.ind-f b{display:block;font-size:12.5px;margin-bottom:2px}
  .ind-f code{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#5b4ee6}
  .ind-lee{margin:10px 0 0;font-size:12.5px;color:#3a3f4b;background:#f1f0ff;border-radius:10px;padding:9px 12px}
  .ind-falt{display:flex;gap:10px;align-items:flex-start;}.ind-falt>cpn-i{width:28px;height:28px;padding:5px;border-radius:9px}.ind-falt{background:#fff6e5;border-radius:10px;padding:10px 12px;margin-top:8px;font-size:12.5px}
  .ind-falt ul{margin:4px 0 0;padding-left:18px}
  .ind-vacio{display:grid;place-items:center;text-align:center;height:100%;min-height:200px;color:#7a7f8c;font-size:12.5px;padding:10px;border:1px dashed #e8e9ee;border-radius:12px}
  .ind-t td,.ind-t th{padding:5px 6px}.ind-t tr.l td{color:#7a7f8c}
  .ind-sub{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;color:#5b4ee6;text-transform:uppercase;padding:8px 6px 2px}
  .ind-acc{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
  .ind-card{white-space:normal!important;max-width:94%!important;background:#fff!important;border:1px solid #e8e9ee}
  .ind-card h5{margin:0 0 6px;font-size:13px;display:flex;gap:6px;align-items:center}
  .ind-card .kv2{display:grid;grid-template-columns:1fr auto;gap:3px 12px;font-size:12.5px;font-variant-numeric:tabular-nums}
  .ind-card .kv2 span:nth-child(odd){color:#7a7f8c}.ind-card .kv2 span:nth-child(even){text-align:right;font-weight:600}
  .ind-card .fx{margin-top:6px;font-size:11.5px;color:#5b4ee6;font-family:ui-monospace,Menlo,monospace}
  .ind-card .ind-acc button{border:1px solid #bfe3cb;background:#fff;color:#15803d;border-radius:999px;padding:4px 10px;font:inherit;font-size:11.5px;cursor:pointer}
  .ind-card .ind-acc button.s{border-color:#d9d5ff;background:#f1f0ff;color:#5b4ee6}
  .askq{display:flex;gap:6px;margin:0 0 6px;overflow-x:auto;scrollbar-width:none}.askq::-webkit-scrollbar{display:none}
  .askq button{flex:0 0 auto;border:1px solid #d9d5ff;background:#f1f0ff;color:#5b4ee6;border-radius:999px;padding:4px 10px;font:inherit;font-size:11.5px;cursor:pointer;white-space:nowrap}
  .askq button:hover{background:#5b4ee6;color:#fff}
  .ind-tabs{display:flex;gap:4px;background:#f1f2f5;border-radius:10px;padding:3px;margin-bottom:12px;overflow-x:auto}
  .ind-tabs button{border:0;background:none;padding:7px 12px;border-radius:8px;font:inherit;font-size:12.5px;color:#7a7f8c;cursor:pointer;white-space:nowrap}
  .ind-tabs button.on{background:#fff;color:#5b4ee6;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
  .ind-in{border:1px solid #e8e9ee;border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;width:100%;min-width:0;text-align:right;font-variant-numeric:tabular-nums}
  .ind-in.t{text-align:left}
  .ind-msg{font-size:12.5px;margin-left:8px}.ind-msg.ok{color:#16a34a}.ind-msg.err{color:#e5484d}
  .ind-ipc{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
  .ind-ipc label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:#7a7f8c}
  @media (max-width:760px){.ind-g{grid-template-columns:1fr}.ind-f{grid-template-columns:1fr}.ind-g .box{height:240px!important}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  // ---------- datos ----------
  async function datos(forzar) {
    const k = per.anio + '-' + per.mes;
    if (cache[k] && !forzar) return cache[k];
    const r = await fetch(`${API}/api/indicadores?anio=${per.anio}&mes=${per.mes}`, { headers: { Authorization: 'Bearer ' + TOK } });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.ok === false) throw new Error((j && j.error) || 'No se pudieron traer los indicadores');
    return (cache[k] = j);
  }
  const U = d => d.umbrales || {};
  const L = d => (d.liquidez && d.liquidez.actual) || {};
  const E = d => (d.equilibrio && d.equilibrio.actual) || {};
  const K = d => (d.ciclo && d.ciclo.actual) || {};

  // ---------- textos fijos de cada indicador: qué es, fórmula y cómo se lee ----------
  const INFO = {
    liq: { titulo: 'Liquidez de corto plazo', id: 'indLiq', icono: 'liquidez',
      pregunta: 'Explicame la Liquidez de corto plazo de este mes: el dato, la cuenta, qué la compone, qué significa para el negocio y qué harías.' },
    pe: { titulo: 'Punto de equilibrio', id: 'indPE', icono: 'balanza',
      pregunta: 'Explicame el Punto de equilibrio en m³ de este mes: cuántos m³ hay que vender, la cuenta, qué costos lo forman, qué significa y qué harías.' },
    ciclo: { titulo: 'Ciclo de caja', id: 'indCiclo', icono: 'ciclo',
      pregunta: 'Explicame el Ciclo de caja de este mes: días de pago a Refinor y SSR, días de cobro de tarjetas y remitos, días de stock, el ciclo resultante y la cobertura de cuotas de préstamos. La cuenta de cada uno, qué significa para el negocio y qué harías.' },
    ipc: { titulo: 'Pesos constantes', id: 'indIPC', icono: 'evolucion',
      pregunta: 'Explicame la evolución del año en Pesos constantes (ajustada por IPC): qué cambia contra los pesos nominales, qué meses fueron mejores en términos reales y qué conclusión sacás.' },
  };

  // ---------- página ----------
  function esqueleto(box) {
    box.innerHTML = `
    <div class="pn"><div class="ph">Indicadores de gestión <span class="r" style="display:flex;gap:8px;align-items:center"><select id="indMes" aria-label="Mes a analizar">${MESES.map((m, i) => `<option value="${i + 1}">${m[0].toUpperCase() + m.slice(1)} ${per.anio}</option>`).join('')}</select></span></div>
     <p class="mu" style="margin:0">Todo en pesos. Para comparar meses, los importes se llevan a <b id="indBase">pesos del mes</b> con el IPC del INDEC. Cada panel muestra el dato, la cuenta, lo que lo compone y cómo leerlo.</p>
     <div id="indFalt"></div></div>
    <div class="row c4" id="indK"></div>
    <div class="pn" id="indLiq"><div class="ph">Liquidez de corto plazo <span class="r mono" id="indLiqR"></span></div><div id="indLiqB"></div></div>
    <div class="pn" id="indPE"><div class="ph">Punto de equilibrio <span class="r mono">en m³ de combustible</span></div><div id="indPEB"></div></div>
    <div class="pn" id="indCiclo"><div class="ph">Ciclo de caja y cobertura de cuotas <span class="r mono" id="indCicloR"></span></div><div id="indCicloB"></div></div>
    <div class="pn" id="indIPC"><div class="ph">Pesos constantes <span class="r mono" id="indIPCR"></span></div><div id="indIPCB"></div></div>
    <div class="pn" id="indCarga" style="display:none"><div class="ph">Cargar datos <span class="r mono">sólo estudio</span></div><div id="indCargaB"></div></div>`;
    const sel = box.querySelector('#indMes'); sel.value = per.mes;
    sel.onchange = () => { per.mes = +sel.value; pintar(); if (cargaAbierta) abrirCarga(); };
  }

  async function pintar() {
    const box = document.getElementById('indBox'); if (!box) return;
    if (!montado) { esqueleto(box); montado = true; }
    let d;
    try { d = await datos(); } catch (e) {
      box.querySelector('#indK').innerHTML = `<div class="pn" style="grid-column:1/-1"><span class="chip dn">✕ ${esc(e.message)}</span></div>`; return;
    }
    const base = d.ipc && d.ipc.base;
    box.querySelector('#indBase').textContent = base ? base.texto : 'pesos corrientes (falta el IPC)';
    pintarFaltantes(d); pintarKpis(d); pintarLiq(d); pintarPE(d); pintarCiclo(d); pintarIPC(d);
    const aud = document.body.classList.contains('es-aud');
    box.querySelector('#indCarga').style.display = aud ? '' : 'none';
    if (aud && !cargaAbierta) box.querySelector('#indCargaB').innerHTML =
      '<p class="mu" style="margin:0 0 8px">IPC del INDEC, deudas y créditos al cierre, m³ vendidos por producto y qué costos son fijos o variables.</p><button class="btn g" type="button" id="indAbrirCarga"><cpn-i n="lapiz"></cpn-i> Cargar datos del mes</button>';
    const b = box.querySelector('#indAbrirCarga'); if (b) b.onclick = () => abrirCarga();
    window.CPN2X && CPN2X.decorar && CPN2X.decorar();
  }

  function pintarFaltantes(d) {
    const el = document.getElementById('indFalt'), f = d.faltantes || [];
    if (!f.length) { el.innerHTML = '<div class="ind-falt" style="background:#e9f9ef"><span>✓</span><div>Los indicadores de ' + esc(mesTxt(d.mes)) + ' están completos.</div></div>'; return; }
    const aud = document.body.classList.contains('es-aud');
    el.innerHTML = `<div class="ind-falt"><cpn-i n="documento" t></cpn-i><div><b>Para completar los indicadores de ${esc(mesTxt(d.mes))} falta cargar:</b><ul>${f.map(x => `<li>${esc(x.texto)}</li>`).join('')}</ul>
      <div class="ind-acc">${aud ? '<button class="btn g" type="button" data-x="carga"><cpn-i n="lapiz"></cpn-i> Cargar ahora</button>' : '<button class="btn" type="button" data-x="pedir"><cpn-i n="mail"></cpn-i> Pedírselo al estudio</button>'}</div></div></div>`;
    const b = el.querySelector('[data-x]'); if (!b) return;
    b.onclick = () => b.dataset.x === 'carga' ? (abrirCarga(), document.getElementById('indCarga').scrollIntoView({ behavior: 'smooth' }))
      : window.cpn2Ayuda && cpn2Ayuda.abrir({ origen: 'manual', consulta: `Hola, ¿pueden cargar en el tablero los datos que faltan para los indicadores de ${mesTxt(d.mes)}?\n- ` + f.map(x => x.texto).join('\n- ') });
  }

  const kpi = (letra, col, titulo, cod, valor, sub, e) => `<div class="pn"><div class="tk"><span class="lg" style="background:${col}">${letra}</span><span>${titulo}</span><span class="cd">${cod}</span></div>
    <div class="val"><b>${valor}</b>${e ? chip(e) : ''}</div><div class="mono" style="margin-top:4px">${sub}</div></div>`;
  function pintarKpis(d) {
    const l = L(d), e = E(d), u = U(d);
    document.getElementById('indK').innerHTML =
      kpi('L', C1, 'Liquidez corriente', '.LIQ', l.completo ? fn(l.liquidez_corriente) : 'falta cargar', l.completo ? `$ ${fn(l.liquidez_corriente)} para cada $ 1 a pagar` : 'deudas y créditos del cierre', l.completo && estado(l.liquidez_corriente, u.liquidez_corriente)) +
      kpi('A', C2, 'Prueba ácida', '.ACID', l.completo ? fn(l.prueba_acida) : 'falta cargar', 'liquidez sin contar el stock', l.completo && estado(l.prueba_acida, u.prueba_acida)) +
      kpi('D', '#111322', 'Días de caja', '.DIAS', nn(l.dias_caja) ? fn(l.dias_caja, 1) + ' días' : 's/d', nn(l.egreso_diario) ? `pagos de ${fm0(l.egreso_diario)} por día` : 'falta el cash flow', estado(l.dias_caja, u.dias_caja)) +
      kpi('E', C3, 'Equilibrio diario', '.PE', e.hay_volumen && nn(e.pe_m3_dia) ? fn(e.pe_m3_dia) + ' m³/día' : 'falta cargar', e.hay_volumen && nn(e.m3_dia) ? `se vendieron ${fn(e.m3_dia)} m³/día` : 'm³ vendidos del mes', e.hay_volumen && estado(e.margen_seguridad, u.margen_seguridad));
  }
  const fm0 = v => fM(v);

  // ---------- Liquidez ----------
  function pintarLiq(d) {
    const l = L(d), u = U(d), serie = (d.liquidez && d.liquidez.meses) || [];
    document.getElementById('indLiqR').textContent = 'al cierre de ' + mesTxt(d.mes);
    const comp = serie.filter(x => x.completo);
    const rub = Array.isArray(l.rubros) ? l.rubros : [];
    const filas = lado => rub.filter(r => r.lado === lado).map(r => `<tr><td>${esc(r.nombre)}${r.automatico ? ' <span class="chip nt">auto</span>' : ''}</td><td class="n">${f$(r.importe)}</td></tr>`).join('') || '<tr class="l"><td colspan=2>Sin cargar</td></tr>';
    document.getElementById('indLiqB').innerHTML = `<div class="ind-g">
      <div><div class="mono" style="margin-bottom:6px">${comp.length ? 'Activo corriente y pasivo corriente por mes' : 'Días de caja por mes (se calcula solo con el cash flow)'}</div><div class="box"><canvas id="cIndLiq"></canvas></div></div>
      <div class="scroll" style="max-height:310px"><table class="ind-t">
        <tr><th>Composición al cierre</th><th class="n">Importe</th></tr>
        <tr><td colspan=2 class="ind-sub">Activo corriente · lo que se cobra o se usa en 12 meses</td></tr>${filas('activo')}
        <tr class="tot"><td>Activo corriente</td><td class="n">${f$(l.activo_corriente)}</td></tr>
        <tr><td colspan=2 class="ind-sub">Pasivo corriente · lo que hay que pagar en 12 meses</td></tr>${filas('pasivo')}
        <tr class="tot"><td>Pasivo corriente</td><td class="n">${l.completo ? f$(l.pasivo_corriente) : 'falta cargar'}</td></tr>
        <tr class="tot"><td>Capital de trabajo (AC − PC)</td><td class="n" style="${nn(l.capital_trabajo) && l.capital_trabajo < 0 ? 'color:var(--dn)' : ''}">${l.completo ? f$(l.capital_trabajo) : 's/d'}</td></tr>
      </table></div></div>
      <div class="ind-f">
        <div><b>Liquidez corriente ${l.completo ? fn(l.liquidez_corriente) + ' ' + chip(estado(l.liquidez_corriente, u.liquidez_corriente)) : ''}</b><code>activo corriente / pasivo corriente</code><br>Cuántos pesos hay para cada peso que vence en el año. Sano: 1,5 o más.</div>
        <div><b>Prueba ácida ${l.completo ? fn(l.prueba_acida) + ' ' + chip(estado(l.prueba_acida, u.prueba_acida)) : ''}</b><code>(AC − stock) / PC</code><br>Lo mismo pero sin el combustible en tanques, que primero hay que vender. Sano: 1 o más.</div>
        <div><b>Liquidez inmediata ${l.completo ? fn(l.liquidez_inmediata) + ' ' + chip(estado(l.liquidez_inmediata, u.liquidez_inmediata)) : ''}</b><code>caja y bancos / PC</code><br>Qué parte de las deudas del año se podría pagar hoy con lo disponible.</div>
      </div>
      <p class="ind-lee"><cpn-i n="idea"></cpn-i> ${l.completo
        ? `Por cada <b>$ 1</b> que hay que pagar en el corto plazo, el negocio tiene <b>$ ${fn(l.liquidez_corriente)}</b> para hacerlo${l.liquidez_corriente < 1 ? ': no alcanza con lo que hay y lo que se va a cobrar, la diferencia se tiene que cubrir con lo que genere la operación o con financiación.' : '.'} Con la caja de hoy se cubren <b>${fn(l.dias_caja, 1)} días</b> de pagos.`
        : 'Sin las deudas y créditos del cierre no se puede medir la liquidez. ' + (nn(l.dias_caja) ? `Lo que ya se sabe: con la caja de hoy se cubren <b>${fn(l.dias_caja, 1)} días</b> de pagos del mes.` : 'Tampoco está cargado el cash flow del mes.')}</p>`;
    dibujar('cIndLiq', comp.length ? {
      type: 'bar', data: { labels: comp.map(x => MC[x.mes - 1]), datasets: [
        { label: 'Activo corriente', data: comp.map(x => x.activo_corriente), backgroundColor: C1, borderRadius: 4, barPercentage: .6 },
        { label: 'Pasivo corriente', data: comp.map(x => x.pasivo_corriente), backgroundColor: C2, borderRadius: 4, barPercentage: .6 }] },
      options: opciones(c => ` ${c.dataset.label}   ${fM(c.raw)}`, v => fM(v), c => { const x = comp[c[0].dataIndex]; return `${MC[x.mes - 1]} · liquidez ${fn(x.liquidez_corriente)}`; })
    } : {
      type: 'bar', data: { labels: serie.map(x => MC[x.mes - 1]), datasets: [{ label: 'Días de caja', data: serie.map(x => x.dias_caja), backgroundColor: C1, borderRadius: 4, barPercentage: .6 }] },
      options: { ...opciones(c => ` ${fn(c.raw, 1)} días`, v => v + ' d'), plugins: { legend: { display: false }, tooltip: tooltip(c => ` ${fn(c.raw, 1)} días`) } }
    });
  }

  // ---------- Punto de equilibrio ----------
  function pintarPE(d) {
    const e = E(d), u = U(d), el = document.getElementById('indPEB');
    const lin = Array.isArray(e.lineas) ? e.lineas : [];
    const grupo = (k, t) => { const g = lin.filter(x => x.comportamiento === k); return g.length ? `<tr><td colspan=2 class="ind-sub">${t}</td></tr>` + g.map(x => `<tr class="l"><td>${esc(x.linea)}</td><td class="n">${f$(x.importe)}</td></tr>`).join('') : ''; };
    const ok = e.hay_volumen && nn(e.margen_contribucion_m3) && e.margen_contribucion_m3 > 0;
    el.innerHTML = `<div class="ind-g">
      <div><div class="mono" style="margin-bottom:6px">${ok ? 'Lo que dejan los m³ vendidos vs los costos fijos del mes' : 'Gráfico de equilibrio'}</div><div class="box">${ok ? '<canvas id="cIndPE"></canvas>' : `<div class="ind-vacio">${e.hay_volumen ? 'El margen por m³ no alcanza a cubrir los costos variables: no hay punto de equilibrio.' : 'Falta cargar los m³ vendidos del mes por producto, con su venta y costo de compra.<br>' + (e.hay_cash_flow ? 'Ya se conocen los costos fijos (' + fM(e.costos_fijos) + ') y las cuotas de préstamos (' + fM(e.servicio_deuda) + ').' : 'Tampoco está cargado el cash flow del mes, de donde salen los costos fijos.')}</div>`}</div></div>
      <div class="scroll" style="max-height:330px"><table class="ind-t">
        <tr><th>Cómo se arma</th><th class="n">Importe</th></tr>
        <tr><td colspan=2 class="ind-sub">Por cada m³ vendido</td></tr>
        <tr><td>Precio promedio de venta</td><td class="n">${f$(e.precio_m3)}</td></tr>
        <tr><td>− Costo de compra</td><td class="n">${f$(e.costo_m3)}</td></tr>
        <tr><td>− Otros variables (comisiones, impuestos, flete)</td><td class="n">${f$(e.variables_otros_m3)}</td></tr>
        <tr class="tot"><td>= Margen de contribución por m³</td><td class="n">${f$(e.margen_contribucion_m3)}</td></tr>
        <tr><td colspan=2 class="ind-sub">Costos del mes a cubrir</td></tr>
        <tr><td>Costos fijos</td><td class="n">${f$(e.costos_fijos)}</td></tr>
        <tr><td>− Margen de tienda y lubricantes</td><td class="n">${f$(e.otro_margen)}</td></tr>
        <tr class="tot"><td>= Fijos netos</td><td class="n">${f$(e.costos_fijos_netos)}</td></tr>
        <tr><td>Cuotas de préstamos</td><td class="n">${f$(e.servicio_deuda)}</td></tr>
        ${grupo('fijo', 'Detalle de fijos (cash flow)')}${grupo('variable', 'Detalle de variables (cash flow)')}${grupo('deuda', 'Detalle de cuotas')}${grupo('otro_margen', 'Tienda y lubricantes')}
        ${(e.productos || []).length ? '<tr><td colspan=2 class="ind-sub">Por producto · m³ y margen bruto por m³</td></tr>' + e.productos.map(p => `<tr class="l"><td>${esc(p.producto)} · ${fn(p.m3, 1)} m³</td><td class="n">${f$(p.margen_m3)}</td></tr>`).join('') : ''}
      </table></div></div>
      <div class="ind-f">
        <div><b>Equilibrio operativo: ${ok ? fn(e.pe_m3, 1) + ' m³' : 's/d'}</b><code>fijos netos / margen por m³</code><br>${ok ? `${fn(e.pe_m3_dia)} m³ por día · ${fM(e.pe_pesos)} de venta.` : 'Lo mínimo a vender para no perder plata.'}</div>
        <div><b>Con cuotas de préstamos: ${ok ? fn(e.pe_m3_con_deuda, 1) + ' m³' : 's/d'}</b><code>(fijos netos + cuotas) / margen por m³</code><br>${ok ? `${fn(e.pe_m3_dia_con_deuda)} m³ por día · ${fM(e.pe_pesos_con_deuda)} de venta.` : 'Lo mínimo para además pagar las cuotas.'}</div>
        <div><b>Margen de seguridad ${ok ? fp(e.margen_seguridad) + ' ' + chip(estado(e.margen_seguridad, u.margen_seguridad)) : ''}</b><code>1 − equilibrio / vendido</code><br>Cuánto pueden caer las ventas antes de perder plata.${ok ? ` Con cuotas: ${fp(e.margen_seguridad_con_deuda)}.` : ''}</div>
      </div>
      <p class="ind-lee"><cpn-i n="idea"></cpn-i> ${ok
        ? `Cada m³ vendido deja <b>${f$(e.margen_contribucion_m3)}</b> después de pagar el combustible y los gastos que se mueven con la venta. Para cubrir los fijos hay que despachar <b>${fn(e.pe_m3_dia)} m³ por día</b> (${fn(e.pe_m3_dia_con_deuda)} con las cuotas); en ${esc(MESES[d.mes - 1])} se vendieron <b>${fn(e.m3_dia)} m³ por día</b>. Al estar en m³, este número no lo deforma la inflación.`
        : 'El punto de equilibrio dice cuántos m³ hay que vender en el mes para cubrir todos los costos. Se calcula apenas se cargan los m³ vendidos con su venta y su costo de compra.'}</p>`;
    if (!ok) { if (graf.cIndPE) { graf.cIndPE.destroy(); delete graf.cIndPE; } return; }
    // gráfico de margen de contribución: la recta "lo que dejan los m³" cruza a los costos fijos en el punto de equilibrio
    const mc = +e.margen_contribucion_m3, F = +e.costos_fijos_netos, D = +e.servicio_deuda;
    const xmax = Math.ceil(Math.max(+e.m3, +e.pe_m3_con_deuda || 0, +e.pe_m3) * 1.2 / 10) * 10, pasos = 24;
    const xs = [...Array(pasos + 1)].map((_, i) => xmax * i / pasos);
    const marcas = [{ x: +e.pe_m3, t: 'Equilibrio ' + fn(e.pe_m3, 0) + ' m³' }, { x: +e.pe_m3_con_deuda, t: 'Con cuotas ' + fn(e.pe_m3_con_deuda, 0) + ' m³' }, { x: +e.m3, t: 'Vendido ' + fn(e.m3, 0) + ' m³', fuerte: true }].filter(m => nn(m.x));
    dibujar('cIndPE', {
      type: 'line', data: { datasets: [
        { label: 'Lo que dejan los m³ vendidos', data: xs.map(x => ({ x, y: mc * x })), borderColor: C1, backgroundColor: C1 },
        { label: 'Costos fijos netos', data: xs.map(x => ({ x, y: F })), borderColor: C2, backgroundColor: C2 },
        { label: 'Fijos + cuotas', data: xs.map(x => ({ x, y: F + D })), borderColor: C3, backgroundColor: C3, borderDash: [6, 4] }].map(s => ({ ...s, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5, tension: 0 })) },
      options: { ...opciones(c => ` ${c.dataset.label}   ${fM(c.raw.y)}`, v => fM(v), c => { const x = c[0].raw.x, r = mc * x - F; return `${fn(x, 0)} m³ vendidos · ${r >= 0 ? 'gana' : 'pierde'} ${fM(Math.abs(r))}`; }),
        scales: { x: { type: 'linear', min: 0, max: xmax, grid: { color: GR, drawTicks: false }, border: { display: false }, ticks: { callback: v => v + ' m³' } },
          y: { min: 0, grid: { color: GR, drawTicks: false }, border: { display: false }, ticks: { callback: v => fM(v) } } } },
      plugins: [{ id: 'marcas', afterDatasetsDraw(c) {
        const g = c.ctx, { top, bottom } = c.chartArea; g.save(); g.font = '10.5px Inter, system-ui, sans-serif';
        marcas.forEach((m, i) => { const x = c.scales.x.getPixelForValue(m.x); g.strokeStyle = m.fuerte ? '#111322' : '#9aa0ad'; g.setLineDash(m.fuerte ? [] : [3, 3]); g.lineWidth = 1;
          g.beginPath(); g.moveTo(x, top); g.lineTo(x, bottom); g.stroke(); g.fillStyle = '#3a3f4b'; g.textAlign = x > c.chartArea.right - 90 ? 'right' : 'left';
          g.fillText(m.t, x + (g.textAlign === 'right' ? -4 : 4), top + 10 + i * 13); });
        g.restore(); } }]
    });
  }

  // ---------- Ciclo de caja y cobertura de cuotas ----------
  const fd = v => nn(v) ? fn(v, 1) + ' días' : 's/d';
  function pintarCiclo(d) {
    const k = K(d), u = U(d), serie = ((d.ciclo && d.ciclo.meses) || []).filter(x => nn(x.ciclo_caja));
    document.getElementById('indCicloR').textContent = 'al cierre de ' + mesTxt(d.mes);
    const ok = nn(k.ciclo_caja), cob = estado(k.cobertura_cuotas, u.cobertura_cuotas);
    const base = k.base_costo === 'volumen' ? 'costo de compra de los m³ vendidos' : k.base_costo === 'cash_flow' ? 'lo pagado en "Compra combustible" (faltan los m³)' : 'sin dato';
    document.getElementById('indCicloB').innerHTML = `<div class="ind-g">
      <div><div class="mono" style="margin-bottom:6px">${serie.length ? 'Días de stock, de cobro y de pago por mes' : 'Ciclo de caja'}</div><div class="box">${serie.length ? '<canvas id="cIndCiclo"></canvas>'
        : `<div class="ind-vacio">Para los días de pago, cobro y stock falta cargar las deudas y créditos al cierre de ${esc(MESES[d.mes - 1])} (Refinor, SSR, tarjetas y remitos a cobrar, stock en tanques).${nn(k.cobertura_cuotas) ? '<br>La cobertura de cuotas ya se calcula con el cash flow: está abajo.' : ''}</div>`}</div></div>
      <div class="scroll" style="max-height:330px"><table class="ind-t">
        <tr><th>Cómo se arma</th><th class="n">Importe</th></tr>
        <tr><td colspan=2 class="ind-sub">Base diaria del mes (${k.dias || 's/d'} días)</td></tr>
        <tr><td>Costo del combustible del mes<br><small class="mu">${esc(base)}</small></td><td class="n">${f$(k.costo_combustible)}</td></tr>
        <tr><td>÷ días = costo diario</td><td class="n">${f$(k.costo_diario)}</td></tr>
        <tr><td>Cobranzas con demora (tarjetas, QR, remitos)</td><td class="n">${f$(k.cobros_diferidos)}</td></tr>
        <tr><td>÷ días = cobranza diaria</td><td class="n">${f$(k.cobro_diario)}</td></tr>
        <tr><td colspan=2 class="ind-sub">Saldos al cierre</td></tr>
        <tr><td>Deuda con Refinor y SSR</td><td class="n">${k.hay_posicion ? f$(k.deuda_combustible) : 'falta cargar'}</td></tr>
        <tr><td>Tarjetas y remitos a cobrar</td><td class="n">${k.hay_posicion ? f$(k.a_cobrar) : 'falta cargar'}</td></tr>
        <tr><td>Stock de combustible en tanques</td><td class="n">${k.hay_posicion ? f$(k.stock_combustible) : 'falta cargar'}</td></tr>
        <tr class="tot"><td>Ciclo de caja</td><td class="n">${fd(k.ciclo_caja)}</td></tr>
        <tr><td colspan=2 class="ind-sub">Cobertura de cuotas (cash flow del mes)</td></tr>
        <tr><td>Resultado operativo</td><td class="n">${f$(k.resultado_operativo)}</td></tr>
        <tr><td>Inversiones incluidas (imagen, proyecto)</td><td class="n">${f$(k.inversiones)}</td></tr>
        <tr><td>Cuotas de préstamos pagadas</td><td class="n">${f$(k.cuotas)}</td></tr>
        <tr class="tot"><td>Cobertura de cuotas</td><td class="n">${nn(k.cobertura_cuotas) ? fn(k.cobertura_cuotas) + ' veces' : 's/d'}</td></tr>
      </table></div></div>
      <div class="ind-f">
        <div><b>Días de pago: ${fd(k.dias_pago)}</b><code>deuda Refinor + SSR / costo diario</code><br>Cuántos días de compras de combustible le debe el Portal a sus proveedores: es el crédito que le dan.</div>
        <div><b>Días de cobro: ${fd(k.dias_cobro)}</b><code>tarjetas y remitos a cobrar / cobranza diaria</code><br>Cuántos días de ventas con tarjeta, QR y remito están vendidos pero todavía no entraron.</div>
        <div><b>Días de stock: ${fd(k.dias_stock)}</b><code>stock en tanques / costo diario</code><br>Para cuántos días de venta alcanza el combustible que hay en los tanques.</div>
      </div>
      <div class="ind-f" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div><b>Ciclo de caja: ${fd(k.ciclo_caja)}</b><code>días de stock + días de cobro − días de pago</code><br>Cuántos días tiene que poner plata propia el negocio entre que paga el combustible y lo cobra. Negativo: lo financian los proveedores.</div>
        <div><b>Cobertura de cuotas: ${nn(k.cobertura_cuotas) ? fn(k.cobertura_cuotas) + ' ' + chip(cob) : 's/d'}</b><code>resultado operativo / cuotas de préstamos</code><br>Cuántas veces la operación del mes paga las cuotas. Menos de 1: las cuotas se pagan con otra plata.${nn(k.cobertura_sin_inversiones) ? ` Sin las inversiones del mes: ${fn(k.cobertura_sin_inversiones)}.` : ''}</div>
      </div>
      <p class="ind-lee"><cpn-i n="idea"></cpn-i> ${ok
        ? `El combustible pasa <b>${fd(k.dias_stock)}</b> en los tanques y, una vez vendido, la plata de tarjetas y remitos tarda <b>${fd(k.dias_cobro)}</b> en entrar. Refinor y SSR dan <b>${fd(k.dias_pago)}</b> de plazo. ${k.ciclo_caja > 0 ? `Quedan <b>${fd(k.ciclo_caja)}</b> que el negocio financia con su propia caja: cada día menos de ciclo libera unos <b>${fM(k.costo_diario)}</b>.` : `El ciclo es negativo: los proveedores financian la operación, por eso cualquier atraso en sus pagos pega enseguida en la caja.`}`
        : 'El ciclo de caja dice cuántos días hay que financiar el combustible entre que se paga y se cobra. Se calcula apenas se cargan las deudas y créditos al cierre del mes.'}
        ${nn(k.cobertura_cuotas) ? ` La operación del mes ${k.cobertura_cuotas >= 1 ? `cubre las cuotas de préstamos <b>${fn(k.cobertura_cuotas)} veces</b>.` : `<b>no alcanza</b> para pagar las cuotas de préstamos (cobertura ${fn(k.cobertura_cuotas)}): se pagaron con préstamos nuevos, aportes o caja acumulada.`}` : ''}</p>`;
    if (!serie.length) { if (graf.cIndCiclo) { graf.cIndCiclo.destroy(); delete graf.cIndCiclo; } return; }
    dibujar('cIndCiclo', { type: 'bar', data: { labels: serie.map(x => MC[x.mes - 1]), datasets: [
      { label: 'Días de stock', data: serie.map(x => x.dias_stock), backgroundColor: C1 },
      { label: 'Días de cobro', data: serie.map(x => x.dias_cobro), backgroundColor: C2 },
      { label: 'Días de pago', data: serie.map(x => x.dias_pago), backgroundColor: C3 }].map(s => ({ ...s, borderRadius: 4, barPercentage: .7 })) },
      options: opciones(c => ` ${c.dataset.label}   ${fn(c.raw, 1)}`, v => v + ' d', c => { const x = serie[c[0].dataIndex]; return `${MC[x.mes - 1]} · ciclo ${fn(x.ciclo_caja, 1)} días`; }) });
  }

  // ---------- Pesos constantes ----------
  function pintarIPC(d) {
    const base = d.ipc && d.ipc.base, ev = (d.evolucion || []).filter(x => x.real), ipc = (d.ipc && d.ipc.meses) || [];
    document.getElementById('indIPCR').textContent = base ? 'en ' + base.texto : 'sin IPC cargado';
    const conFactor = ev.filter(x => nn(x.factor));
    const mm = ipc.find(x => x.mes === d.mes) || {};
    document.getElementById('indIPCB').innerHTML = `<div class="ind-g">
      <div><div class="mono" style="margin-bottom:6px">Resultado mensual: pesos de cada mes vs ${base ? esc(base.texto) : 'pesos constantes'}</div><div class="box"><canvas id="cIndIPC"></canvas></div></div>
      <div class="scroll" style="max-height:310px"><table class="ind-t">
        <tr><th>Mes</th><th class="n">Inflación</th><th class="n">Coef.</th><th class="n">Resultado</th><th class="n">En $ const.</th></tr>
        ${ev.map(x => { const i = ipc.find(y => y.mes === x.mes) || {}; return `<tr><td>${MC[x.mes - 1]}</td><td class="n">${fp(i.variacion)}</td><td class="n">${nn(x.factor) ? fn(x.factor, 3) : 's/d'}</td><td class="n">${fM(x.resultado)}</td><td class="n"><b>${fM(x.resultado_const)}</b></td></tr>`; }).join('')}
        <tr class="tot"><td>Total</td><td></td><td></td><td class="n">${fM(ev.reduce((a, x) => a + (+x.resultado || 0), 0))}</td><td class="n">${conFactor.length === ev.length && ev.length ? fM(ev.reduce((a, x) => a + (+x.resultado_const || 0), 0)) : 's/d'}</td></tr>
      </table></div></div>
      <div class="ind-f">
        <div><b>Coeficiente de ajuste</b><code>IPC ${base ? esc(MESES[base.mes - 1]) : 'base'} / IPC del mes</code><br>Lleva los pesos de cada mes al poder de compra de ${base ? esc(base.texto) : 'hoy'}.</div>
        <div><b>Inflación de ${esc(MESES[d.mes - 1])}: ${fp(mm.variacion)}</b><code>IPC del mes / IPC del mes anterior − 1</code><br>Acumulada del año: ${fp(mm.acumulada)}.</div>
        <div><b>Por qué importa</b>Con inflación, ganar más pesos que el año pasado no siempre es ganar más. Comparando en pesos constantes se ve si el negocio creció de verdad.</div>
      </div>
      ${base ? '' : '<p class="ind-lee"><cpn-i n="idea"></cpn-i> Todavía no hay IPC cargado: el gráfico muestra pesos de cada mes, sin ajustar. Apenas se cargue el IPC del INDEC aparece la línea en pesos constantes.</p>'}`;
    dibujar('cIndIPC', { type: 'line', data: { labels: ev.map(x => MC[x.mes - 1]), datasets: [
      { label: 'Pesos de cada mes', data: ev.map(x => x.resultado), borderColor: C2, backgroundColor: C2, borderDash: [6, 4] },
      ...(conFactor.length ? [{ label: base ? 'En ' + base.texto : 'Pesos constantes', data: ev.map(x => x.resultado_const), borderColor: C1, backgroundColor: C1 }] : [])]
      .map(s => ({ ...s, borderWidth: 2, pointRadius: 3, pointHoverRadius: 5, tension: .3 })) },
      options: opciones(c => ` ${c.dataset.label}   ${fM(c.raw)}`, v => fM(v)) });
  }

  // ---------- gráficos ----------
  const tooltip = (label, title) => ({ backgroundColor: '#fff', titleColor: '#111322', bodyColor: '#3a3f4b', borderColor: GR, borderWidth: 1, padding: 10, usePointStyle: true,
    callbacks: { label, ...(title ? { title } : {}) } });
  const opciones = (label, ytick, title) => ({ maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'top', align: 'end', labels: { boxWidth: 8, usePointStyle: true } }, tooltip: tooltip(label, title) },
    scales: { x: { grid: { color: GR, drawTicks: false }, border: { display: false } }, y: { grid: { color: GR, drawTicks: false }, border: { display: false }, ticks: { callback: ytick } } } });
  function dibujar(id, cfg) {
    const cv = document.getElementById(id); if (!cv || !window.Chart) return;
    if (graf[id]) graf[id].destroy();
    graf[id] = new Chart(cv, cfg);
  }

  // ---------- carga (auditor) ----------
  async function api(ruta, cuerpo) {
    const r = await fetch(API + ruta, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOK }, body: JSON.stringify(cuerpo) }
      : { headers: { Authorization: 'Bearer ' + TOK } });
    return r.json().catch(() => ({ ok: false, error: 'No se pudo conectar con el servidor' }));
  }
  const numIn = v => { const s = String(v ?? '').trim(); if (!s) return ''; const n = +s.replace(/\./g, '').replace(',', '.'); return isFinite(n) ? n : NaN; };
  const valIn = v => nn(v) ? String(+v).replace('.', ',') : '';

  async function abrirCarga(tab) {
    cargaAbierta = true;
    const el = document.getElementById('indCargaB'); el.innerHTML = '<p class="mu">Cargando…</p>';
    const c = await api(`/api/indicadores/carga?anio=${per.anio}&mes=${per.mes}`);
    if (!c || !c.ok) { el.innerHTML = `<span class="chip dn">✕ ${esc((c && c.error) || 'Sin permiso')}</span>`; return; }
    const tabs = [['pos', 'Deudas y créditos'], ['vol', 'm³ vendidos'], ['ipc', 'IPC'], ['cls', 'Fijo o variable']];
    el.innerHTML = `<p class="mu" style="margin:0 0 10px">Período: <b>${esc(mesTxt(per.mes))}</b> (cambialo arriba). Los importes en pesos, sin puntos de miles o con coma decimal.</p>
      <div class="ind-tabs">${tabs.map(([k, t]) => `<button type="button" data-t="${k}">${t}</button>`).join('')}</div><div id="indTab"></div>`;
    const ver = k => { el.querySelectorAll('.ind-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === k)); ({ pos: tabPos, vol: tabVol, ipc: tabIpc, cls: tabCls })[k](c, el.querySelector('#indTab')); };
    el.querySelector('.ind-tabs').onclick = e => { const b = e.target.closest('button'); if (b) ver(b.dataset.t); };
    ver(tab || 'pos');
  }
  async function guardar(btn, cuerpo, tab) {
    const m = btn.nextElementSibling; btn.disabled = true; m.className = 'ind-msg'; m.textContent = 'Guardando…';
    const r = await api('/api/indicadores/cargar', cuerpo); btn.disabled = false;
    if (!r.ok) { m.className = 'ind-msg err'; m.textContent = r.error || 'No se pudo guardar'; return false; }
    m.className = 'ind-msg ok'; m.textContent = '✓ Guardado';
    Object.keys(cache).forEach(k => delete cache[k]); await pintar(); setTimeout(() => abrirCarga(tab), 900);
    return true;
  }
  const pie = t => `<div style="margin-top:10px;display:flex;align-items:center"><button class="btn g" type="button" data-g>Guardar</button><span class="ind-msg"></span></div>${t ? `<p class="mu" style="font-size:12px;margin:8px 0 0">${t}</p>` : ''}`;

  function tabPos(c, el) {
    const fila = r => `<tr><td>${esc(r.nombre)}${r.ayuda ? `<br><small class="mu">${esc(r.ayuda)}</small>` : ''}</td>
      <td style="width:150px"><input class="ind-in" inputmode="decimal" data-r="${esc(r.codigo)}" value="${valIn(r.importe)}" placeholder="${r.automatico ? 'automático' : '0'}"></td>
      <td style="width:200px"><input class="ind-in t" data-o="${esc(r.codigo)}" value="${esc(r.observacion || '')}" placeholder="De dónde sale (opcional)"></td></tr>`;
    el.innerHTML = `<p class="mu" style="font-size:12px;margin:0 0 8px">Saldos al último día del mes, en positivo. Caja y bancos sale sola del cash flow${nn(c.saldo_cash_flow) ? ` (${f$(c.saldo_cash_flow)})` : ''}. Dejá vacío lo que no corresponde.</p>
      <div class="scroll"><table class="ind-t"><tr><th>Activo corriente</th><th class="n">Saldo</th><th>Observación</th></tr>${c.rubros.filter(r => r.lado === 'activo').map(fila).join('')}
      <tr><th>Pasivo corriente</th><th class="n">Saldo</th><th>Observación</th></tr>${c.rubros.filter(r => r.lado === 'pasivo').map(fila).join('')}</table></div>${pie('Fuentes: resumen de cuenta de Refinor y SSR, liquidaciones de PAYWAY, saldo de remitos DATANET, medición de tanques, cronograma de préstamos.')}`;
    el.querySelector('[data-g]').onclick = e => {
      const filas = [...el.querySelectorAll('[data-r]')].map(i => ({ rubro: i.dataset.r, importe: numIn(i.value), observacion: el.querySelector(`[data-o="${i.dataset.r}"]`).value }));
      if (filas.some(x => Number.isNaN(x.importe))) return (e.target.nextElementSibling.className = 'ind-msg err', e.target.nextElementSibling.textContent = 'Hay un importe mal escrito');
      guardar(e.target, { tipo: 'posicion', anio: per.anio, mes: per.mes, filas }, 'pos');
    };
  }

  function tabVol(c, el) {
    const prods = [...new Set([...(c.productos || []), ...c.volumen.map(v => v.producto)])];
    const v = p => c.volumen.find(x => x.producto === p) || {};
    el.innerHTML = `<p class="mu" style="font-size:12px;margin:0 0 8px">Por producto: m³ vendidos en el mes, cuánto se vendió en pesos y cuánto costó comprar esos m³ (los dos con el mismo criterio de IVA).</p>
      <div class="scroll"><table class="ind-t"><tr><th>Producto</th><th class="n">m³ vendidos</th><th class="n">Venta $</th><th class="n">Costo de compra $</th></tr>
      ${prods.map(p => `<tr data-p="${esc(p)}"><td>${esc(p)}</td><td><input class="ind-in" inputmode="decimal" data-k="m3" value="${valIn(v(p).m3)}"></td>
        <td><input class="ind-in" inputmode="decimal" data-k="venta" value="${valIn(v(p).venta)}"></td><td><input class="ind-in" inputmode="decimal" data-k="costo_compra" value="${valIn(v(p).costo_compra)}"></td></tr>`).join('')}
      </table></div>${pie('Fuentes: controlador de surtidores o cierre de turnos (m³), ventas por producto y facturas de Refinor/SSR (costo). Dejá en blanco los m³ de un producto para borrarlo.')}`;
    el.querySelector('[data-g]').onclick = e => {
      const filas = [...el.querySelectorAll('tr[data-p]')].map(tr => ({ producto: tr.dataset.p, m3: numIn(tr.querySelector('[data-k=m3]').value),
        venta: numIn(tr.querySelector('[data-k=venta]').value), costo_compra: numIn(tr.querySelector('[data-k=costo_compra]').value) }))
        .filter(x => x.m3 !== '' || c.volumen.some(v => v.producto === x.producto));
      if (filas.some(x => [x.m3, x.venta, x.costo_compra].some(Number.isNaN))) return (e.target.nextElementSibling.className = 'ind-msg err', e.target.nextElementSibling.textContent = 'Hay un número mal escrito');
      guardar(e.target, { tipo: 'volumen', anio: per.anio, mes: per.mes, filas }, 'vol');
    };
  }

  function tabIpc(c, el) {
    const val = (a, m) => (c.ipc.find(x => x.anio === a && x.mes === m) || {}).indice;
    const meses = [[per.anio - 1, 12], ...MESES.map((_, i) => [per.anio, i + 1])];
    el.innerHTML = `<p class="mu" style="font-size:12px;margin:0 0 8px">IPC nivel general del INDEC (índice, base dic-2016 = 100), tal como lo publica cada mes. Diciembre del año anterior sirve para la inflación acumulada.</p>
      <div class="ind-ipc">${meses.map(([a, m]) => `<label>${MC[m - 1]} ${a}<input class="ind-in" inputmode="decimal" data-a="${a}" data-m="${m}" data-v="${valIn(val(a, m))}" value="${valIn(val(a, m))}"></label>`).join('')}</div>${pie('Se guardan sólo los meses que cambiaste.')}`;
    el.querySelector('[data-g]').onclick = async e => {
      const cambios = [...el.querySelectorAll('[data-a]')].filter(i => i.value.trim() !== i.dataset.v);
      if (!cambios.length) return (e.target.nextElementSibling.className = 'ind-msg', e.target.nextElementSibling.textContent = 'No hay cambios');
      for (const i of cambios.slice(0, -1)) {
        const r = await api('/api/indicadores/cargar', { tipo: 'ipc', anio: +i.dataset.a, mes: +i.dataset.m, indice: numIn(i.value) });
        if (!r.ok) return (e.target.nextElementSibling.className = 'ind-msg err', e.target.nextElementSibling.textContent = `${MC[i.dataset.m - 1]} ${i.dataset.a}: ${r.error}`);
      }
      const u = cambios[cambios.length - 1];
      guardar(e.target, { tipo: 'ipc', anio: +u.dataset.a, mes: +u.dataset.m, indice: numIn(u.value) }, 'ipc');
    };
  }

  function tabCls(c, el) {
    const sin = (E(cache[per.anio + '-' + per.mes] || {}).sin_clasificar) || [];
    const opts = v => ['fijo', 'variable', 'deuda', 'otro_margen', 'excluir'].map(o => `<option value="${o}"${o === v ? ' selected' : ''}>${{ fijo: 'Fijo', variable: 'Variable', deuda: 'Cuota de préstamo', otro_margen: 'Tienda / lubricantes', excluir: 'No entra' }[o]}</option>`).join('');
    el.innerHTML = `<p class="mu" style="font-size:12px;margin:0 0 8px">Cómo entra cada línea del cash flow en el punto de equilibrio. <b>Fijo</b>: se paga igual venda lo que venda. <b>Variable</b>: sube con los m³ vendidos. El combustible no se toca acá: su costo sale de los m³ cargados.</p>
      ${sin.length ? `<div class="ind-falt" style="margin:0 0 10px"><cpn-i n="alerta" t></cpn-i><div><b>Líneas de este mes sin clasificar:</b> ${sin.map(x => `<button class="btn" type="button" data-n="${esc(x.linea)}" style="margin:3px">${esc(x.linea)} · ${fM(x.importe)}</button>`).join('')}</div></div>` : ''}
      <div class="scroll"><table class="ind-t"><tr><th>Línea del cash flow (patrón)</th><th>Tratamiento</th><th>Nota</th><th></th></tr>
      ${c.pe_lineas.map(l => `<tr data-pt="${esc(l.patron)}"><td class="mono">${esc(l.patron)}</td><td><select class="ind-in t" style="width:auto">${opts(l.comportamiento)}</select></td><td class="mu" style="font-size:12px">${esc(l.nota || '')}</td><td style="white-space:nowrap"><button class="btn" type="button" data-s>Guardar</button><span class="ind-msg"></span></td></tr>`).join('')}
      </table></div>`;
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const tr = b.closest('tr');
      guardar(b, { tipo: 'pe_linea', patron: tr.dataset.pt, comportamiento: tr.querySelector('select').value }, 'cls'); });
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const v = prompt(`¿Cómo se trata "${b.dataset.n}"? Escribí: fijo, variable, deuda, otro_margen o excluir`, 'fijo');
      if (!v) return; const m = document.createElement('span'); m.className = 'ind-msg'; b.after(m);
      guardar(b, { tipo: 'pe_linea', patron: b.dataset.n, comportamiento: v.trim().toLowerCase(), orden: 15, nota: 'Agregada desde Cargar datos' }, 'cls');
    });
  }

  // ---------- resumen para el chat (botones rápidos) ----------
  function resumenHTML(tipo, d) {
    const u = U(d), base = d.ipc && d.ipc.base;
    const kv = filas => `<div class="kv2">${filas.map(([k, v]) => `<span>${k}</span><span>${v}</span>`).join('')}</div>`;
    if (tipo === 'liq') { const l = L(d), e = estado(l.liquidez_corriente, u.liquidez_corriente);
      return `<h5><cpn-i n="liquidez"></cpn-i> Liquidez de corto plazo · ${esc(mesTxt(d.mes))} ${l.completo ? chip(e) : ''}</h5>` + (l.completo ? kv([
        ['Activo corriente', f$(l.activo_corriente)], ['Pasivo corriente', f$(l.pasivo_corriente)], ['Liquidez corriente', fn(l.liquidez_corriente)],
        ['Prueba ácida (sin stock)', fn(l.prueba_acida)], ['Liquidez inmediata (caja)', fn(l.liquidez_inmediata)], ['Capital de trabajo', f$(l.capital_trabajo)], ['Días de caja', fn(l.dias_caja, 1)]])
        + `<div class="fx">activo corriente / pasivo corriente = ${f$(l.activo_corriente)} / ${f$(l.pasivo_corriente)} = ${fn(l.liquidez_corriente)}</div>`
        : kv([['Caja y bancos', l.hay_cash_flow ? f$(l.disponible) : 'falta el cash flow'], ['Días de caja', fn(l.dias_caja, 1)], ['Pasivo corriente', 'falta cargar']]) + '<div class="fx">Falta cargar deudas y créditos al cierre para el resto.</div>'); }
    if (tipo === 'pe') { const e = E(d), ok = e.hay_volumen && nn(e.pe_m3);
      return `<h5><cpn-i n="balanza"></cpn-i> Punto de equilibrio · ${esc(mesTxt(d.mes))} ${ok ? chip(estado(e.margen_seguridad, u.margen_seguridad)) : ''}</h5>` + (ok ? kv([
        ['Vendido', `${fn(e.m3, 1)} m³ (${fn(e.m3_dia)}/día)`], ['Equilibrio operativo', `${fn(e.pe_m3, 1)} m³ (${fn(e.pe_m3_dia)}/día)`], ['Equilibrio con cuotas', `${fn(e.pe_m3_con_deuda, 1)} m³ (${fn(e.pe_m3_dia_con_deuda)}/día)`],
        ['Margen por m³', f$(e.margen_contribucion_m3)], ['Fijos netos del mes', f$(e.costos_fijos_netos)], ['Cuotas de préstamos', f$(e.servicio_deuda)], ['Margen de seguridad', fp(e.margen_seguridad)]])
        + `<div class="fx">fijos netos / margen por m³ = ${f$(e.costos_fijos_netos)} / ${f$(e.margen_contribucion_m3)} = ${fn(e.pe_m3, 1)} m³</div>`
        : kv([['Costos fijos del mes', e.hay_cash_flow ? f$(e.costos_fijos) : 'falta el cash flow'], ['Cuotas de préstamos', e.hay_cash_flow ? f$(e.servicio_deuda) : 'falta el cash flow'], ['m³ vendidos', 'falta cargar']]) + '<div class="fx">Falta cargar los m³ vendidos con su venta y costo.</div>'); }
    if (tipo === 'ciclo') { const k = K(d), ok = nn(k.ciclo_caja);
      return `<h5><cpn-i n="ciclo"></cpn-i> Ciclo de caja · ${esc(mesTxt(d.mes))} ${nn(k.cobertura_cuotas) ? chip(estado(k.cobertura_cuotas, u.cobertura_cuotas)) : ''}</h5>` + kv([
        ['Días de stock', ok ? fd(k.dias_stock) : 'falta cargar'], ['+ Días de cobro', ok ? fd(k.dias_cobro) : 'falta cargar'], ['− Días de pago a Refinor/SSR', ok ? fd(k.dias_pago) : 'falta cargar'],
        ['= Ciclo de caja', ok ? fd(k.ciclo_caja) : 's/d'], ['Cobertura de cuotas', nn(k.cobertura_cuotas) ? fn(k.cobertura_cuotas) + ' veces' : 's/d'], ['Sin inversiones del mes', nn(k.cobertura_sin_inversiones) ? fn(k.cobertura_sin_inversiones) + ' veces' : 's/d']])
        + `<div class="fx">${ok ? `${fn(k.dias_stock, 1)} + ${fn(k.dias_cobro, 1)} − ${fn(k.dias_pago, 1)} = ${fn(k.ciclo_caja, 1)} días` : 'Falta cargar deudas y créditos al cierre para los días.'}${nn(k.cobertura_cuotas) ? `<br>${f$(k.resultado_operativo)} / ${f$(k.cuotas)} = ${fn(k.cobertura_cuotas)}` : ''}</div>`; }
    const ev = (d.evolucion || []).filter(x => x.real), mm = ((d.ipc && d.ipc.meses) || []).find(x => x.mes === d.mes) || {};
    const t = ev.reduce((a, x) => a + (+x.resultado || 0), 0), tc = ev.every(x => nn(x.resultado_const)) ? ev.reduce((a, x) => a + +x.resultado_const, 0) : null;
    return `<h5><cpn-i n="evolucion"></cpn-i> Pesos constantes · ${base ? esc(base.texto) : 'sin IPC'}</h5>` + kv([['Inflación del mes', fp(mm.variacion)], ['Inflación acumulada del año', fp(mm.acumulada)],
      ['Resultado ene–' + MC[d.mes - 1].toLowerCase() + ' (pesos de cada mes)', fM(t)], ['Resultado en pesos constantes', tc == null ? 'falta IPC' : fM(tc)]])
      + `<div class="fx">importe del mes × IPC ${base ? esc(MESES[base.mes - 1]) : 'base'} / IPC del mes</div>`;
  }

  async function rapido(tipo) {
    const inf = INFO[tipo]; if (!inf) return;
    const msgs = document.getElementById('msgs'), chat = document.getElementById('chat');
    if (typeof window.openChat === 'function') window.openChat(); else chat && chat.classList.add('on');
    const sug = document.getElementById('sug'); if (sug) sug.style.display = 'none';
    const u = document.createElement('div'); u.className = 'm u'; u.textContent = inf.titulo; msgs.appendChild(u);
    const card = document.createElement('div'); card.className = 'm a ind-card'; card.innerHTML = '<span class="mu">Buscando el indicador…</span>'; msgs.appendChild(card);
    chat.scrollTop = 1e9;
    let d; try { d = await datos(); } catch (e) { card.innerHTML = `<span class="chip dn">✕ ${esc(e.message)}</span>`; return; }
    card.innerHTML = resumenHTML(tipo, d) + `<div class="ind-acc"><button type="button" data-a><cpn-i n="pin"></cpn-i> Abrir el panel con gráfico y datos</button>${(d.faltantes || []).length && !document.body.classList.contains('es-aud') ? '<button type="button" class="s" data-p>✉ Pedir datos al estudio</button>' : ''}</div>`;
    card.querySelector('[data-a]').onclick = () => abrir(tipo);
    const bp = card.querySelector('[data-p]'); if (bp) bp.onclick = () => window.cpn2Ayuda && cpn2Ayuda.abrir({ origen: 'manual', consulta: 'Hola, ¿pueden cargar los datos que faltan para los indicadores?\n- ' + d.faltantes.map(x => x.texto).join('\n- ') });
    chat.scrollTop = 1e9;
    // la explicación con la voz del estudio la da CPN² IA, con los mismos datos del período
    if (typeof window.ask === 'function') window.ask(inf.pregunta, { sinBurbuja: true, periodo: { anio: per.anio, mes: per.mes } });
  }

  async function abrir(tipo) {
    if (typeof window.go === 'function') window.go('ind');
    const chat = document.getElementById('chat'); if (chat) chat.classList.remove('on');   // se reabre con ⌃ desde la barra
    await pintar();
    const el = document.getElementById((INFO[tipo] || {}).id || 'indBox'); if (!el) return;
    setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.remove('xflash'); void el.offsetWidth; el.classList.add('xflash'); setTimeout(() => el.classList.remove('xflash'), 3400); }, 120);
  }

  // respuesta sin IA (si el asistente no está disponible), con lo que ya está en memoria
  function textoLocal(q) {
    const d = cache[per.anio + '-' + per.mes]; if (!d) return '';
    q = String(q || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const tipo = /liquidez|acida|capital de trabajo|corto plazo|pasivo corriente|activo corriente/.test(q) ? 'liq'
      : /equilibrio|m3|metros|break/.test(q) ? 'pe' : /ciclo|dias de (pago|cobro|stock)|cobertura|cuotas/.test(q) ? 'ciclo' : /ipc|inflacion|constantes|ajust/.test(q) ? 'ipc' : '';
    if (!tipo) return '';
    const div = document.createElement('div'); div.innerHTML = resumenHTML(tipo, d).replace(/<\/span><span>/g, ': ').replace(/<\/span>/g, '\n').replace(/<\/h5>|<\/div>/g, '\n');
    return div.textContent.replace(/\n{2,}/g, '\n').trim();
  }

  // botones rápidos sobre la barra del chat
  function botonesRapidos() {
    const bar = document.querySelector('.askbar'); if (!bar || bar.querySelector('.askq')) return;
    const q = document.createElement('div'); q.className = 'askq'; q.setAttribute('aria-label', 'Indicadores rápidos');
    q.innerHTML = Object.entries(INFO).map(([k, v]) => `<button type="button" data-q="${k}"><cpn-i n="${v.icono}"></cpn-i> ${v.titulo}</button>`).join('');
    q.onclick = e => { const b = e.target.closest('[data-q]'); if (b) rapido(b.dataset.q); };
    bar.insertBefore(q, bar.querySelector('.askrow'));
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', botonesRapidos) : botonesRapidos();

  window.CPN2IND = { pintar, rapido, abrir, textoLocal, periodo: () => ({ ...per }) };
})();
