/* Acciones del tablero · CPN²
 * Cada botón que se puede tocar hace algo:
 *  ★ Favoritos   guarda las páginas que más mirás (en este navegador) y te lleva a ellas
 *  🔔 Avisos     junta alertas del mes, informes nuevos, cargas para revisar, datos que faltan y diferencias con MVM
 *  ⇪ Compartir   copiar link, WhatsApp, mail, imprimir / PDF
 *  ◧             achica o agranda el menú lateral
 *  ›             en cada panel, lleva a la página con el detalle
 *  Comparar      MVM vs CPN² mes a mes y 2026 vs 2025 en USD
 *  Exportar / Excel   bajan los datos en CSV (abre en Excel)
 *  Alertas, "Analizar a fondo", "CPN² IA", ＋, tarjeta del cliente y avatar
 * Además: "Cargado por" en Movimientos y el informe mensual del estudio en Novedades.
 * Usa lo que dejan definido panel.html (API, TOK, go, ask, openChat, D) en el momento del clic.
 */
(() => {
  const g = n => { try { return eval(n); } catch (e) { return undefined; } };   // globales de panel.html (const/let)
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const nf = (v, d = 0) => v == null || v === '' || isNaN(+v) ? '–' : (+v).toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmt = (v, u) => v == null ? '–' : u === '%' ? nf(v, 2) + ' %' : u === 'USD' ? 'USD ' + nf(v) : u === 'USD/m3' ? 'USD ' + nf(v) + '/m³'
    : u === 'm3' ? nf(v, 1) + ' m³' : u === 'ARS/m3' ? '$ ' + nf(v) + '/m³' : '$ ' + nf(v);
  const usuario = () => ((window.__U && window.__U.nombre) || 'anon').replace(/\s+/g, '_');
  const LS = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('cpn2_' + k + '_' + usuario())) ?? d; } catch (e) { return d; } },
    set: (k, v) => localStorage.setItem('cpn2_' + k + '_' + usuario(), JSON.stringify(v)),
  };
  async function api(ruta) {
    const r = await fetch(g('API') + ruta, { headers: { Authorization: 'Bearer ' + g('TOK') } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error(j.error || 'Sin respuesta');
    return j;
  }
  const pagina = () => location.hash.slice(1) || 'resumen';
  const nombrePag = p => (g('NAMES') || {})[p] || p;
  const ir = p => { const go = g('go'); if (go) go(p); };
  const preguntar = q => { const ask = g('ask'); if (ask) ask(q); };

  // ---------------- estilos ----------------
  document.head.insertAdjacentHTML('beforeend', `<style>
  .cpop{position:fixed;z-index:80;background:#fff;border:1px solid #e8e9ee;border-radius:12px;box-shadow:0 14px 34px -12px rgba(16,24,40,.28);padding:10px;font-size:13px;max-height:70vh;overflow:auto}
  .cpop h4{margin:2px 4px 8px;font-size:13px;display:flex;align-items:center;gap:6px}.cpop h4 small{margin-left:auto;color:#7a7f8c;font-weight:400}
  .cpop .op{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:0;background:none;padding:8px;border-radius:8px;cursor:pointer;font:inherit;color:#111322}
  .cpop .op:hover{background:#f4f3ff}.cpop .op small{display:block;color:#7a7f8c;font-size:11.5px;margin-top:1px}
  .cpop .op .ic{width:22px;flex:none;text-align:center}.cpop .vacio{color:#7a7f8c;padding:8px;line-height:1.45}
  .cpop .op .dot{width:8px;height:8px;border-radius:50%;margin-top:5px;flex:none}
  .cpop .nuevo{font-size:10px;background:#5b4ee6;color:#fff;border-radius:6px;padding:1px 5px;margin-left:6px}
  .cpop form{display:flex;flex-direction:column;gap:6px;padding:4px}.cpop input{border:1px solid #e8e9ee;border-radius:8px;padding:7px 9px;font:inherit}
  .cpop .acc{display:flex;gap:6px;margin-top:6px}.cpop .bt{border:1px solid #e8e9ee;background:#fff;border-radius:8px;padding:6px 10px;cursor:pointer;font:inherit}
  .cpop .bt.p{background:#5b4ee6;color:#fff;border-color:#5b4ee6}
  .cmod-bg{position:fixed;inset:0;background:rgba(17,19,34,.35);z-index:90;display:grid;place-items:center;padding:16px}
  .cmod{background:#fff;border-radius:16px;max-width:980px;width:100%;max-height:88vh;overflow:auto;padding:18px 20px;box-shadow:0 24px 60px -20px rgba(16,24,40,.4)}
  .cmod h3{margin:0 0 4px;font-size:17px;display:flex;align-items:center;gap:8px}.cmod h3 button{margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#7a7f8c}
  .cmod .sub{color:#7a7f8c;font-size:12.5px;margin-bottom:12px}
  .cmod table{width:100%;border-collapse:collapse;font-size:13px}.cmod th,.cmod td{padding:7px 8px;border-bottom:1px solid #eef0f3;text-align:left;vertical-align:top}
  .cmod th{font-size:11px;color:#7a7f8c;font-weight:500;text-transform:uppercase;letter-spacing:.03em}.cmod td.n,.cmod th.n{text-align:right;white-space:nowrap}
  .cmod .kp{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:10px 0 14px}
  .cmod .kp div{border:1px solid #eef0f3;border-radius:10px;padding:9px 10px}.cmod .kp small{display:block;color:#7a7f8c;font-size:11.5px;line-height:1.3}
  .cmod .kp b{font-size:15px}.cmod .kp i{display:block;font-style:normal;color:#7a7f8c;font-size:11px;margin-top:2px}
  .cmod .sec{margin:12px 0}.cmod .sec b{display:block;margin-bottom:3px}.cmod .sec p{margin:0;color:#3a3f4b;line-height:1.5}
  .cmod .tabsm{display:flex;gap:6px;margin:6px 0 12px;flex-wrap:wrap}.cmod .tabsm button,.cmod select{border:1px solid #e8e9ee;background:#fff;border-radius:8px;padding:6px 10px;cursor:pointer;font:inherit}
  .cmod .tabsm button.on{background:#f4f3ff;border-color:#c9c4fa;color:#5b4ee6}
  .cmod .dif{font-size:11.5px;border-radius:6px;padding:1px 6px}.cmod .dif.ok{background:#e9f9ef;color:#15803d}.cmod .dif.wn{background:#fff6e5;color:#b45309}.cmod .dif.dn{background:#fdecec;color:#c62828}
  .cmod .aut{font-size:12px;color:#7a7f8c;margin-top:12px;border-top:1px solid #eef0f3;padding-top:8px}
  .topbar .ib{position:relative}.topbar .ib.on{border-color:#f5c542;background:#fffbea}
  .topbar .ib[data-n]::after{content:attr(data-n);position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;border-radius:8px;background:#e5484d;color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 3px}
  .ph .ch,.brand .tg,.askmeta span,.askrow .ib:not(#chMin),.cli,.usr .av,.usr .un,#topAlert .li,#topAlert .chip,.news .li[data-inf]{cursor:pointer}
  .ph .ch:hover,.brand .tg:hover{color:#5b4ee6}.askmeta span:hover{border-color:#c9c4fa;color:#5b4ee6}#topAlert .li:hover{background:#fafaff}
  body.aside-min .app{grid-template-columns:68px 1fr}
  body.aside-min aside .brand img,body.aside-min aside .side-hint,body.aside-min aside .pro,body.aside-min aside .cli>div:last-child{display:none}
  body.aside-min aside .nv{font-size:0;justify-content:center;gap:0}body.aside-min aside .brand{justify-content:center}
  body.aside-min aside .cli{justify-content:center;padding:6px}
  @media print{aside,.topbar .search,.topbar .ib,.ask,.tabbar,.cpop,.usr .out,.sw{display:none!important}.app{display:block}}
  </style>`);

  // ---------------- popover y modal ----------------
  let pop = null, popAncla = null;
  function cerrarPop() { if (pop) { pop.remove(); pop = null; popAncla = null; } }
  function popover(ancla, html, ancho = 320) {
    if (popAncla === ancla) { cerrarPop(); return null; }
    cerrarPop();
    pop = document.createElement('div'); pop.className = 'cpop'; pop.innerHTML = html; pop.style.width = ancho + 'px';
    document.body.appendChild(pop); popAncla = ancla;
    const r = ancla.getBoundingClientRect(), h = pop.offsetHeight;
    pop.style.left = Math.max(10, Math.min(innerWidth - ancho - 10, r.right - ancho)) + 'px';
    pop.style.top = (r.bottom + 8 + h > innerHeight && r.top - h - 8 > 0 ? r.top - h - 8 : r.bottom + 8) + 'px';
    return pop;
  }
  document.addEventListener('click', e => { if (pop && !pop.contains(e.target) && !(popAncla && popAncla.contains(e.target))) cerrarPop(); }, true);
  let modal = null;
  function cerrarModal() { if (modal) { modal.remove(); modal = null; } }
  function abrirModal(html) {
    cerrarModal(); cerrarPop();
    modal = document.createElement('div'); modal.className = 'cmod-bg';
    modal.innerHTML = `<div class="cmod" role="dialog" aria-modal="true">${html}</div>`;
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-cerrar]')) cerrarModal(); });
    document.body.appendChild(modal); return modal.firstElementChild;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarPop(); cerrarModal(); } });
  const aviso = t => { const d = popover(document.querySelector('.topbar .search') || document.body, `<div class="vacio">${esc(t)}</div>`, 280); if (d) setTimeout(() => d === pop && cerrarPop(), 2200); };

  // ---------------- ★ favoritos ----------------
  const favs = () => LS.get('favoritos', []);
  function pintarEstrella() { const b = document.querySelector('.topbar .ib[title="Favoritos"]'); if (b) b.classList.toggle('on', favs().includes(pagina())); }
  function abrirFavoritos(b) {
    const p = pagina(), L = favs(), es = L.includes(p);
    const d = popover(b, `<h4>★ Favoritos <small>en este navegador</small></h4>
      <button class="op" data-tog><span class="ic">${es ? '✕' : '★'}</span><div>${es ? 'Quitar' : 'Agregar'} "${esc(nombrePag(p))}"<small>${es ? 'Deja de estar en tu lista' : 'Queda a un clic desde cualquier página'}</small></div></button>
      <div style="border-top:1px solid #eef0f3;margin:6px 0"></div>
      ${L.length ? L.map(x => `<button class="op" data-ir="${esc(x)}"><span class="ic">${x === p ? '●' : '›'}</span><div>${esc(nombrePag(x))}</div></button>`).join('')
        : '<div class="vacio">Todavía no tenés favoritos. Marcá las páginas que más mirás y quedan acá.</div>'}`, 280);
    if (!d) return;
    d.onclick = e => {
      if (e.target.closest('[data-tog]')) { LS.set('favoritos', es ? L.filter(x => x !== p) : [...L, p]); pintarEstrella(); cerrarPop(); abrirFavoritos(b); return; }
      const t = e.target.closest('[data-ir]'); if (t) { ir(t.dataset.ir); cerrarPop(); }
    };
  }

  // ---------------- 🔔 avisos ----------------
  let avisos = [];
  async function juntarAvisos() {
    const L = [];
    // alertas del tablero (las mismas del panel "Alertas de la semana")
    const ta = document.getElementById('topAlert');
    if (ta) {
      const t = ta.querySelector('.tk b'); if (t) L.push({ id: 'alerta:' + t.textContent, c: '#e5484d', t: t.textContent.trim(), s: (ta.querySelector('.tk .d') || {}).textContent || '', a: () => { ir('resumen'); ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
      ta.querySelectorAll('.li').forEach(li => { const tt = (li.querySelector('.t div') || {}).textContent || ''; const ch = (li.querySelector('.chip') || {}).textContent || '';
        if (ch !== 'Bien') L.push({ id: 'alerta:' + tt, c: '#f59e0b', t: tt, s: ch, a: () => preguntar(`Explicame la alerta "${tt}" y qué conviene hacer`) }); });
    }
    const tareas = [
      api('/api/informes').then(j => (j.informes || []).slice(0, 2).forEach(i => L.push({ id: 'informe:' + i.id + ':' + i.actualizado_en, c: '#5b4ee6',
        t: `Informe ${MESES[i.mes - 1]} ${i.anio} · ${i.emisor}`, s: (i.autor && i.autor.nombre) || '', a: () => abrirInforme(i) }))),
      api('/api/indicadores?anio=2026&mes=9').then(j => { const f = j.faltantes || (j.datos && j.datos.faltantes) || [];
        if (f.length) L.push({ id: 'faltan:' + f.length, c: '#0ea5e9', t: `Faltan ${f.length} dato${f.length > 1 ? 's' : ''} para los indicadores`, s: f.slice(0, 2).map(x => x.texto || x.dato || x).join(' · '), a: () => ir('ind') }); }),
      api('/api/mvm/comparar?anio=2026&mes=9').then(j => { const m = (j.meses || [])[0]; const pe = m && (m.filas || []).find(x => x.indicador === 'Punto de equilibrio');
        if (pe && pe.diferencia_pct != null && Math.abs(pe.diferencia_pct) > 10) L.push({ id: 'cmp:' + pe.diferencia_pct, c: '#f59e0b', t: `Punto de equilibrio: el nuestro difiere ${nf(pe.diferencia_pct, 1)} % del de MVM`, s: `MVM ${nf(pe.mvm, 1)} m³ · CPN² ${nf(pe.cpn2, 1)} m³ (septiembre)`, a: () => abrirComparar(9) }); }),
    ];
    if (document.body.classList.contains('es-aud')) tareas.push(api('/api/carga/resumen?anio=2026&mes=9').then(j => { const n = (j.analisis && j.analisis.pendientes_total) || 0;
      if (n) L.push({ id: 'pend:' + n, c: '#e5484d', t: `${n} carga${n > 1 ? 's' : ''} de operarios para revisar`, s: 'Pendientes u observadas', a: () => { localStorage.setItem('cpn2_panel', 'operario'); location.href = 'carga-ia.html#revision'; } }); }));
    await Promise.allSettled(tareas);
    avisos = L; pintarCampana();
  }
  function pintarCampana() {
    const b = document.querySelector('.topbar .ib[title="Avisos"]'); if (!b) return;
    const vistos = LS.get('avisos_vistos', []), n = avisos.filter(a => !vistos.includes(a.id)).length;
    n ? b.setAttribute('data-n', n > 9 ? '9+' : n) : b.removeAttribute('data-n');
  }
  function abrirAvisos(b) {
    const vistos = LS.get('avisos_vistos', []);
    const d = popover(b, `<h4>🔔 Avisos <small>${avisos.length ? avisos.length + ' activos' : ''}</small></h4>` + (avisos.length
      ? avisos.map((a, i) => `<button class="op" data-i="${i}"><span class="dot" style="background:${a.c}"></span><div>${esc(a.t)}${vistos.includes(a.id) ? '' : '<span class="nuevo">nuevo</span>'}<small>${esc(a.s)}</small></div></button>`).join('')
      : '<div class="vacio">No hay avisos por ahora. Acá vas a ver alertas del mes, informes nuevos del estudio, cargas para revisar y datos que falten.</div>'), 340);
    if (!d) return;
    LS.set('avisos_vistos', [...new Set([...vistos, ...avisos.map(a => a.id)])].slice(-200)); pintarCampana();
    d.onclick = e => { const t = e.target.closest('[data-i]'); if (t) { cerrarPop(); avisos[+t.dataset.i].a(); } };
  }

  // ---------------- compartir ----------------
  function abrirCompartir(b) {
    const url = location.href, tit = 'El Portal de Cafayate · ' + nombrePag(pagina());
    const d = popover(b, `<h4>Compartir "${esc(nombrePag(pagina()))}"</h4>
      ${navigator.share ? '<button class="op" data-a="nativo"><span class="ic">⇪</span><div>Compartir…<small>Con las apps del dispositivo</small></div></button>' : ''}
      <button class="op" data-a="copiar"><span class="ic">🔗</span><div>Copiar link<small>Quien lo abra tiene que tener usuario del portal</small></div></button>
      <button class="op" data-a="wa"><span class="ic">💬</span><div>Mandar por WhatsApp</div></button>
      <button class="op" data-a="mail"><span class="ic">✉️</span><div>Mandar por mail</div></button>
      <button class="op" data-a="pdf"><span class="ic">🖨️</span><div>Imprimir o guardar en PDF<small>Sale la página que estás viendo</small></div></button>`, 290);
    if (!d) return;
    d.onclick = async e => {
      const a = (e.target.closest('[data-a]') || {}).dataset?.a; if (!a) return;
      if (a === 'nativo') { try { await navigator.share({ title: tit, url }); } catch (er) {} cerrarPop(); }
      if (a === 'copiar') { try { await navigator.clipboard.writeText(url); } catch (er) { prompt('Copiá el link:', url); } cerrarPop(); aviso('Link copiado'); }
      if (a === 'wa') { open('https://wa.me/?text=' + encodeURIComponent(tit + '\n' + url), '_blank', 'noopener'); cerrarPop(); }
      if (a === 'mail') { location.href = 'mailto:?subject=' + encodeURIComponent(tit) + '&body=' + encodeURIComponent('Te comparto esta página del tablero:\n' + url); cerrarPop(); }
      if (a === 'pdf') { cerrarPop(); setTimeout(() => print(), 50); }
    };
  }

  // ---------------- informes del estudio ----------------
  function htmlInforme(i) {
    const grupos = {};
    (i.indicadores || []).forEach(k => (grupos[k.grupo] = grupos[k.grupo] || []).push(k));
    const NG = { resultado: 'Resultado', financiero: 'Financiero', impositivo: 'Impositivo', evolutivo: 'Evolutivo', estructura: 'Peso sobre ingresos' };
    return `<h3>${esc(i.titulo)}<button data-cerrar aria-label="Cerrar">✕</button></h3>
      <div class="sub">${esc(i.firmantes || i.emisor)} · valores en ${esc(i.moneda)}</div>
      ${i.resumen ? `<p style="margin:0 0 6px;line-height:1.5">${esc(i.resumen)}</p>` : ''}
      ${Object.entries(grupos).map(([gr, ks]) => `<div style="margin-top:10px;font-weight:600;font-size:12.5px">${NG[gr] || esc(gr)}</div><div class="kp">${ks.map(k =>
        `<div><small>${esc(k.etiqueta)}</small><b>${fmt(k.valor, k.unidad)}</b>${k.referencia != null ? `<i>${esc(k.referencia_etiqueta || 'Referencia')}: ${fmt(k.referencia, k.unidad)}</i>` : ''}${k.nota ? `<i>${esc(k.nota)}</i>` : ''}</div>`).join('')}</div>`).join('')}
      ${(i.secciones || []).map(s => `<div class="sec"><b>${esc(s.titulo)}</b><p>${esc(s.texto)}</p></div>`).join('')}
      <div class="aut">Cargado por: <b>${esc((i.autor && i.autor.nombre) || '–')}</b>${i.autor && i.autor.detalle ? ' · ' + esc(i.autor.detalle) : ''}
      ${i.link_tablero ? ` · <a href="${esc(i.link_tablero)}" target="_blank" rel="noopener">Ver tablero Power BI de la consultora</a>` : ''}</div>`;
  }
  function abrirInforme(i) { abrirModal(htmlInforme(i)); }
  async function abrirInformes() {
    const box = abrirModal('<h3>Informes del estudio<button data-cerrar>✕</button></h3><div class="sub">Cargando…</div>');
    try {
      const L = (await api('/api/informes')).informes || [];
      if (!L.length) { box.innerHTML = '<h3>Informes del estudio<button data-cerrar>✕</button></h3><div class="sub">Todavía no hay informes cargados. Cuando el estudio publique el del mes, aparece acá.</div>'; return; }
      box.innerHTML = htmlInforme(L[0]) + (L.length > 1 ? `<div class="aut">Otros informes: ${L.slice(1).map((x, n) => `<a href="#" data-o="${n + 1}">${MESES[x.mes - 1]} ${x.anio} · ${esc(x.emisor)}</a>`).join(' · ')}</div>` : '');
      box.onclick = e => { const a = e.target.closest('[data-o]'); if (a) { e.preventDefault(); abrirInforme(L[+a.dataset.o]); } };
    } catch (e) { box.querySelector('.sub').textContent = 'No se pudieron traer los informes (' + e.message + ').'; }
  }

  // ---------------- comparar: MVM vs CPN² y 2026 vs 2025 ----------------
  async function abrirComparar(mesIni) {
    const box = abrirModal(`<h3>Comparar<button data-cerrar>✕</button></h3>
      <div class="sub">Datos de la consultora (tablero Power BI de MVM, hasta octubre 2026) al lado de lo que calculamos nosotros con nuestras fórmulas.</div>
      <div class="tabsm"><button data-t="cmp" class="on">MVM vs CPN² por mes</button><button data-t="anual">2026 vs 2025 (USD)</button></div><div id="cmpBox">Cargando…</div>`);
    const cuerpo = box.querySelector('#cmpBox');
    let comp = null, hist = null;
    const dif = p => p == null ? '' : `<span class="dif ${Math.abs(p) <= 5 ? 'ok' : Math.abs(p) <= 20 ? 'wn' : 'dn'}">${p > 0 ? '+' : ''}${nf(p, 1)} %</span>`;
    async function verCmp(mes) {
      try {
        comp = comp || (await api('/api/mvm/comparar?anio=2026')).meses || [];
        const ms = comp.map(m => m.mes); mes = ms.includes(mes) ? mes : ms[ms.length - 1];
        const m = comp.find(x => x.mes === mes);
        cuerpo.innerHTML = `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">Mes <select id="cmpMes">${ms.map(x => `<option value="${x}"${x === mes ? ' selected' : ''}>${MESES[x - 1]} 2026</option>`).join('')}</select>
          ${m && m.mep ? `<span class="mu" style="color:#7a7f8c;font-size:12px">dólar MEP ${nf(m.mep, 2)}</span>` : ''}</div>
          ${m && m.faltan_cpn2 ? `<div class="sub">⚠️ ${esc(m.faltan_cpn2)}. Mientras tanto se ve sólo el dato de MVM.</div>` : ''}
          <table><tr><th>Indicador</th><th class="n">MVM</th><th class="n">CPN²</th><th class="n">Diferencia</th><th>Cómo se calcula</th></tr>
          ${(m ? m.filas : []).map(f => `<tr><td>${esc(f.indicador)}</td><td class="n">${fmt(f.mvm, f.unidad)}</td><td class="n">${fmt(f.cpn2, f.unidad)}</td><td class="n">${dif(f.diferencia_pct)}</td><td style="color:#7a7f8c;font-size:12px">${esc(f.nota || '')}</td></tr>`).join('')}</table>
          <div class="aut">Verde: diferencia de hasta 5 % · naranja: hasta 20 % · rojo: más de 20 %. Las diferencias muestran criterios distintos para revisar, no errores.</div>`;
        cuerpo.querySelector('#cmpMes').onchange = e => verCmp(+e.target.value);
      } catch (e) { cuerpo.textContent = 'No se pudo traer la comparación (' + e.message + ').'; }
    }
    async function verAnual() {
      try {
        hist = hist || [(await api('/api/mvm/historico?anio=2025')).meses || [], (await api('/api/mvm/historico?anio=2026')).meses || []];
        const [a25, a26] = hist, by = (a, m) => a.find(x => x.mes === m) || {};
        const sum = (a, k, h) => a.filter(x => x.mes <= h).reduce((s, x) => s + (+x[k] || 0), 0), ult = Math.max(...a26.map(x => x.mes));
        const r25 = sum(a25, 'beneficio_antes_imp_usd', ult), r26 = sum(a26, 'beneficio_antes_imp_usd', ult), m25 = sum(a25, 'm3', ult), m26 = sum(a26, 'm3', ult);
        cuerpo.innerHTML = `<div class="kp"><div><small>Beneficio antes de impuestos ene–${MESES[ult - 1].slice(0, 3)} 2026</small><b>USD ${nf(r26)}</b><i>2025: USD ${nf(r25)}</i></div>
          <div><small>USD por m³ vendido 2026</small><b>USD ${nf(r26 / m26)}</b><i>2025: USD ${nf(r25 / m25)}</i></div>
          <div><small>Beneficio neto acumulado 2026</small><b>USD ${nf(sum(a26, 'beneficio_neto_usd', ult))}</b><i>2025: USD ${nf(sum(a25, 'beneficio_neto_usd', ult))}</i></div>
          <div><small>m³ vendidos ene–${MESES[ult - 1].slice(0, 3)}</small><b>${nf(m26)} m³</b><i>2025: ${nf(m25)} m³</i></div></div>
          <div style="height:260px"><canvas id="cmpChart"></canvas></div>
          <table style="margin-top:10px"><tr><th>Mes</th><th class="n">m³ 2025</th><th class="n">m³ 2026</th><th class="n">Benef. antes imp. 2025</th><th class="n">Benef. antes imp. 2026</th><th class="n">Rentab. neta 2026</th></tr>
          ${MESES.map((n, i) => { const x = by(a25, i + 1), y = by(a26, i + 1); return `<tr><td>${n}</td><td class="n">${nf(x.m3)}</td><td class="n">${nf(y.m3)}</td><td class="n">${x.beneficio_antes_imp_usd != null ? 'USD ' + nf(x.beneficio_antes_imp_usd) : '–'}</td><td class="n">${y.beneficio_antes_imp_usd != null ? 'USD ' + nf(y.beneficio_antes_imp_usd) : '–'}</td><td class="n">${y.rentabilidad_neta != null ? nf(y.rentabilidad_neta * 100, 2) + ' %' : '–'}</td></tr>`; }).join('')}</table>
          <div class="aut">Fuente: tablero Power BI de MVM Consultora (cargado en la base como lote "Tablero Power BI MVM Consultora"). Valores en dólar MEP de cada mes.</div>`;
        if (window.Chart) new Chart(cuerpo.querySelector('#cmpChart'), { type: 'bar', data: { labels: MESES.map(m => m.slice(0, 3)), datasets: [
          { label: '2025', data: MESES.map((_, i) => by(a25, i + 1).beneficio_antes_imp_usd ?? null), backgroundColor: '#c9c4fa', borderRadius: 4 },
          { label: '2026', data: MESES.map((_, i) => by(a26, i + 1).beneficio_antes_imp_usd ?? null), backgroundColor: '#5b4ee6', borderRadius: 4 }] },
          options: { maintainAspectRatio: false, plugins: { legend: { position: 'top', align: 'end' }, tooltip: { callbacks: { label: c => ' ' + c.dataset.label + '  USD ' + nf(c.raw) } } }, scales: { y: { ticks: { callback: v => 'USD ' + nf(v) } } } } });
      } catch (e) { cuerpo.textContent = 'No se pudo traer la historia de MVM (' + e.message + ').'; }
    }
    box.querySelector('.tabsm').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b) return;
      box.querySelectorAll('.tabsm button').forEach(x => x.classList.toggle('on', x === b)); cuerpo.textContent = 'Cargando…'; b.dataset.t === 'cmp' ? verCmp(mesIni) : verAnual(); };
    verCmp(mesIni || 10);
  }

  // ---------------- exportar ----------------
  function bajarCSV(nombre, filas) {
    const csv = '﻿' + filas.map(r => r.map(c => { c = c == null ? '' : typeof c === 'number' ? String(c).replace('.', ',') : String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';')).join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: nombre });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const numDe = t => { const s = String(t).trim(); if (!/\d/.test(s) || /[a-z]{3,}/i.test(s.replace(/\$|M/g, ''))) return s; const n = s.replace(/[$\s.]/g, '').replace(',', '.').replace('−', '-'); return isNaN(+n) || n === '' ? s : +n; };
  function tablaCSV(tabla, nombre) { bajarCSV(nombre, [...tabla.querySelectorAll('tr')].map(tr => [...tr.children].map(td => numDe(td.textContent)))); }
  function exportarEvolucion() {
    const c = g('evo'); if (!c) return aviso('El gráfico todavía no cargó');
    const L = c.data.labels; bajarCSV('evolucion.csv', [['Período', ...c.data.datasets.map(d => d.label)], ...L.map((l, i) => [l, ...c.data.datasets.map(d => d.data[i])])]);
  }

  // ---------------- cuenta (avatar) ----------------
  function abrirCuenta(b) {
    const u = window.__U || {};
    const d = popover(b, `<h4>${esc(u.nombre || 'Mi cuenta')}<small>${esc((document.getElementById('uRol') || {}).textContent || '')}</small></h4>
      <button class="op" data-a="pass"><span class="ic">🔑</span><div>Cambiar mi contraseña</div></button>
      <button class="op" data-a="ayuda"><span class="ic">?</span><div>Ayuda del estudio<small>Escribile a CPN² por mail o WhatsApp</small></div></button>
      <button class="op" data-a="salir"><span class="ic">⏻</span><div>Cerrar sesión</div></button>`, 280);
    if (!d) return;
    d.onclick = async e => {
      const a = (e.target.closest('[data-a]') || {}).dataset?.a;
      if (a === 'salir') document.getElementById('btnSalir').click();
      if (a === 'ayuda') { cerrarPop(); const h = document.querySelector('aside [data-ayuda]'); h && h.click(); }
      if (a === 'pass') {
        d.innerHTML = `<h4>Cambiar contraseña</h4><form><input type="password" name="actual" placeholder="Contraseña actual" autocomplete="current-password" required>
          <input type="password" name="nueva" placeholder="Nueva (mínimo 8)" autocomplete="new-password" minlength="8" required><input type="password" name="rep" placeholder="Repetí la nueva" autocomplete="new-password" required>
          <div class="vacio" id="pMsg" style="padding:2px 0"></div><div class="acc"><button class="bt p" type="submit">Guardar</button><button class="bt" type="button" data-x>Cancelar</button></div></form>`;
        d.querySelector('[data-x]').onclick = cerrarPop;
        d.querySelector('form').onsubmit = async ev => {
          ev.preventDefault(); const f = ev.target, msg = d.querySelector('#pMsg');
          if (f.nueva.value !== f.rep.value) { msg.textContent = 'Las contraseñas nuevas no coinciden'; return; }
          try {
            const r = await fetch(g('API') + '/api/auth/cambiar-pass', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + g('TOK') }, body: JSON.stringify({ actual: f.actual.value, nueva: f.nueva.value }) });
            const j = await r.json().catch(() => ({}));
            msg.textContent = j.ok ? '✓ Listo, tu contraseña quedó cambiada' : (j.error || 'No se pudo cambiar');
            if (j.ok) setTimeout(cerrarPop, 1500);
          } catch (er) { msg.textContent = 'Sin conexión con el servidor'; }
        };
      }
    };
  }

  // ---------------- cliente ----------------
  function abrirCliente(b) {
    const D = g('D') || {}, aut = D.autoria || [];
    const d = popover(b, `<h4>El Portal de Cafayate</h4>
      <div class="vacio" style="color:#3a3f4b">Estación de servicio REFINOR y tienda Refishop · Cafayate, Salta.<br>Tablero: septiembre 2026 · historia de MVM: ene-2024 a oct-2026.</div>
      ${aut.length ? `<div class="vacio"><b style="color:#111322">Quién cargó los datos del mes</b><br>${aut.map(a => `${esc(a.dato.replace(/_/g, ' '))}: ${esc(a.autor.nombre)} (${a.n})`).join('<br>')}</div>` : ''}
      <button class="op" data-a="inf"><span class="ic">📄</span><div>Informes del estudio</div></button>
      <button class="op" data-a="cmp"><span class="ic">⇅</span><div>Comparar con MVM</div></button>
      ${document.body.classList.contains('es-aud') ? '<button class="op" data-a="cfg"><span class="ic">⚙</span><div>Configuración del cliente</div></button>' : ''}`, 320);
    if (!d) return;
    d.onclick = e => { const a = (e.target.closest('[data-a]') || {}).dataset?.a; if (!a) return; cerrarPop();
      a === 'inf' ? abrirInformes() : a === 'cmp' ? abrirComparar(10) : ir('config'); };
  }

  // ---------------- ＋ del chat ----------------
  function abrirMas(b) {
    const S = ['Hacé un análisis financiero del mes', 'Explicame el punto de equilibrio', 'Compará nuestro cálculo con el de MVM', '¿Cómo venimos 2026 contra 2025?', '¿Qué alertas ves?', '¿Cómo cierra el año?'];
    const d = popover(b, `<h4>Preguntas rápidas</h4>${S.map((s, i) => `<button class="op" data-i="${i}"><span class="ic">›</span><div>${esc(s)}</div></button>`).join('')}
      <button class="op" data-a="inf"><span class="ic">📄</span><div>Ver el último informe del estudio</div></button>`, 300);
    if (!d) return;
    d.onclick = e => { const t = e.target.closest('[data-i]'); if (t) { cerrarPop(); preguntar(S[+t.dataset.i]); } if (e.target.closest('[data-a]')) { cerrarPop(); abrirInformes(); } };
  }

  // ---------------- enganchar ----------------
  const DESTINO = { 'Alertas de la semana': 'caja', 'Índice de salud financiera': 'ind', 'Evolución': 'anual', 'Novedades del estudio': '#informes' };
  document.addEventListener('click', e => {
    const t = e.target;
    const ib = t.closest('.topbar .ib');
    if (ib) { const k = ib.title; if (k === 'Favoritos') abrirFavoritos(ib); else if (k === 'Avisos') abrirAvisos(ib); else if (k === 'Compartir') abrirCompartir(ib); return; }
    if (t.closest('.brand .tg')) { document.body.classList.toggle('aside-min'); localStorage.setItem('cpn2_aside_min', document.body.classList.contains('aside-min') ? '1' : ''); const C = window.Chart; C && Object.values(C.instances).forEach(c => c.resize()); return; }
    const ch = t.closest('.ph .ch');
    if (ch) { const ph = ch.closest('.ph'), tit = [...ph.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); const d = DESTINO[tit];
      if (d === '#informes') abrirInformes(); else if (d) ir(d); return; }
    const bt = t.closest('button.btn');
    if (bt) { const x = bt.textContent; if (/Comparar/.test(x)) return abrirComparar(10); if (/Exportar/.test(x)) return exportarEvolucion(); if (/Excel/.test(x)) { const tb = bt.closest('.pn').querySelector('table'); if (tb) tablaCSV(tb, 'cash-flow-septiembre-2026.csv'); return; } }
    const li = t.closest('#topAlert .li');
    if (li) { const tt = (li.querySelector('.t div') || {}).textContent || ''; preguntar(`Explicame la alerta "${tt}" con los números del mes y qué conviene hacer`); return; }
    const am = t.closest('.askmeta span');
    if (am) { if (/Analizar/.test(am.textContent)) preguntar('Hacé un análisis financiero a fondo del mes: caja, resultado, punto de equilibrio, impuestos y deuda, con recomendaciones'); else { const c = document.getElementById('chat'); c && c.classList.toggle('on'); } return; }
    const mas = t.closest('.askrow .ib'); if (mas && mas.id !== 'chMin') { abrirMas(mas); return; }
    const cli = t.closest('aside .cli'); if (cli) { abrirCliente(cli); return; }
    const av = t.closest('.usr .av, .usr .un'); if (av) { abrirCuenta(av); return; }
    const nw = t.closest('.news .li[data-inf]'); if (nw) { abrirInformes(); return; }
  });

  // títulos de ayuda para lo que ahora hace algo
  function rotular() {
    const tg = document.querySelector('.brand .tg'); if (tg) { tg.title = 'Achicar o agrandar el menú'; tg.setAttribute('role', 'button'); }
    document.querySelectorAll('.ph .ch').forEach(c => { c.title = 'Ver el detalle'; c.setAttribute('role', 'button'); });
    document.querySelectorAll('.askmeta span').forEach(s => s.title = /Analizar/.test(s.textContent) ? 'Pedirle a CPN² IA un análisis completo del mes' : 'Abrir o cerrar el chat');
    const mas = document.querySelector('.askrow .ib:not(#chMin)'); if (mas) mas.title = 'Preguntas rápidas';
    const cli = document.querySelector('aside .cli'); if (cli) cli.title = 'Datos del cliente';
  }
  if (localStorage.getItem('cpn2_aside_min')) document.body.classList.add('aside-min');

  // cuando el tablero termina de cargar: autor en Movimientos, informe en Novedades, avisos
  function alCargar() {
    const D = g('D'); if (!D) return false;
    // Movimientos: columna "Cargado por" (autor de cada movimiento)
    const dm = g('drawMov'), tMov = document.getElementById('tMov');
    if (dm && tMov && !tMov.dataset.autor) {
      tMov.dataset.autor = '1';
      new MutationObserver(() => {
        const filas = tMov.querySelectorAll('tr'); if (!filas.length || filas[0].querySelector('[data-aut]')) return;
        const fSrc = document.getElementById('fSrc'), fCat = document.getElementById('fCat'), fTxt = document.getElementById('fTxt');
        const s = fSrc.value, c = fCat.value, q = fTxt.value.toLowerCase();
        const L = D.mov.filter(m => (!s || m.src == s) && (!c || m.cat == c) && (!q || (m.c + ' ' + m.imp).toLowerCase().includes(q)));
        filas[0].insertAdjacentHTML('beforeend', '<th data-aut>Cargado por</th>');
        filas.forEach((tr, i) => { if (i) tr.insertAdjacentHTML('beforeend', `<td class="mu" style="font-size:12px">${esc((L[i - 1] || {}).a || '–')}</td>`); });
      }).observe(tMov, { childList: true });
      dm();
    }
    // Movimientos: quién cargó los datos del mes
    const pm = document.getElementById('p-mov');
    if (pm && D.autoria && !document.getElementById('autMes')) {
      pm.insertAdjacentHTML('beforeend', `<div class="pn" id="autMes"><div class="ph">Quién cargó los datos del mes</div><div class="lst">${D.autoria.map(a =>
        `<div class="li"><span class="dot" style="background:${a.autor.tipo === 'usuario' ? '#16a34a' : '#a78bfa'}"></span><div class="t"><div>${esc(a.dato.replace(/_/g, ' '))}</div><small>${esc(a.autor.detalle || '')}</small></div><div class="r"><b>${esc(a.autor.nombre)}</b><br><span class="mono">${a.n} registro${a.n == 1 ? '' : 's'}</span></div></div>`).join('')}</div></div>`);
    }
    // Novedades: el último informe del estudio arriba de todo
    const nw = document.getElementById('news');
    if (nw && D.informe && !nw.querySelector('[data-inf]')) {
      const i = D.informe;
      nw.insertAdjacentHTML('afterbegin', `<div class="li" data-inf title="Abrir el informe"><div class="t"><div class="h">📄 ${esc(i.titulo)}</div><p>${esc(i.resumen || '')}</p><small class="mu">Cargado por: ${esc((i.autor && i.autor.nombre) || '')}</small></div><span class="mono">${String(i.mes).padStart(2, '0')}/${i.anio}</span></div>`);
    }
    rotular(); pintarEstrella(); juntarAvisos();
    const cr = document.getElementById('crumb'); if (cr) new MutationObserver(() => { pintarEstrella(); cerrarPop(); }).observe(cr, { childList: true, characterData: true, subtree: true });
    return true;
  }
  rotular();
  const espera = setInterval(() => { if (alCargar()) clearInterval(espera); }, 300);
  setTimeout(() => clearInterval(espera), 60000);
  setInterval(() => { if (g('D')) juntarAvisos(); }, 5 * 60 * 1000);
  window.CPN2ACC = { abrirInformes, abrirComparar, abrirInforme };
})();
