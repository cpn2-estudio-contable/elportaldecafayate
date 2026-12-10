/* Explicador del tablero · CPN²
 * - Agrega un ⓘ a cada panel e indicador con un mini cartel que explica qué es y cómo leerlo.
 * - Enriquece las respuestas de CPN² IA: resalta montos, subraya términos con su explicación,
 *   ofrece "Ver en el tablero" (navega y resalta el panel) y botones para seguir la charla.
 * Todo el texto de los carteles es fijo: no consume IA.
 */
(() => {
  const P = { // paneles y KPIs: título visible -> [qué es, cómo leerlo]
    'Ingresos cobrados': ['Todo el dinero que efectivamente entró en el mes: efectivo, tarjetas, QR, transferencias y remitos cobrados.', 'Es criterio de caja: cuenta cuando se cobra, no cuando se vende. La flecha compara la última semana con la anterior.'],
    'Egresos pagados': ['Todo lo que salió de caja y bancos en el mes: combustible, sueldos, impuestos, servicios y demás gastos.', 'Más bajo es mejor. El combustible es la mayor parte porque es la mercadería que se revende.'],
    'Saldo caja y bancos': ['Lo que hay disponible sumando cajas y cuentas bancarias al cierre.', 'Es la "liquidez": el colchón para pagar. Si baja semana a semana, conviene revisar pagos y cobros.'],
    'Resultado operativo': ['Ingresos cobrados menos egresos pagados del negocio (sin préstamos ni retiros de socios).', 'Positivo: el negocio generó caja. Negativo: gastó más de lo que cobró y tuvo que usar saldo o deuda.'],
    'Alertas de la semana': ['Avisos automáticos sobre lo que conviene mirar: caja negativa, desfasajes de cobro, peso del combustible, deuda.', 'Rojo es urgente, naranja es para vigilar y verde es una buena noticia.'],
    'Índice de salud financiera': ['Una nota de 0 a 10 que resume la situación: resultado operativo, semanas en rojo, evolución del saldo y deuda.', 'De 7 para arriba es una situación sana; de 4 a 6 pide atención; menos de 4 es crítica.'],
    'Evolución': ['Cómo se movieron ingresos, egresos y saldo semana a semana o mes a mes.', 'Fijate en la tendencia más que en un punto aislado: si los egresos crecen más rápido que los ingresos, se achica el margen.'],
    'Novedades del estudio': ['Comentarios y avisos de CPN² sobre el mes.', 'Son las observaciones del contador: vencimientos, cambios normativos o recomendaciones.'],
    'Medios de cobro': ['Cuánto se cobró por cada medio: efectivo, tarjetas PAYWAY, QR, transferencias, remitos.', 'Los cobros electrónicos tardan en acreditarse y tienen comisiones; el efectivo entra en el día.'],
    'Ingresos vs egresos por semana': ['Compara lo que entró y lo que salió en cada semana del mes.', 'Cuando la barra de egresos supera a la de ingresos, esa semana se consumió caja.'],
    'Cash flow detallado': ['El flujo de fondos completo: saldo inicial, cada ingreso y egreso, resultado operativo, movimientos financieros y saldo final.', 'Se lee de arriba hacia abajo: saldo inicial + ingresos − egresos ± préstamos y retiros = saldo final.'],
    'Egresos: pagado vs devengado': ['Compara lo que se pagó en el mes con lo que corresponde al mes (devengado), concepto por concepto.', 'Si se pagó más de lo devengado, se cancelaron deudas viejas; si se pagó menos, quedó deuda para el mes siguiente.'],
    '¿De dónde salen las diferencias?': ['Explica por qué el resultado de caja y el económico no coinciden.', 'Las causas típicas: tarjetas que se acreditan después, comisiones, pagos de deuda y cargas sociales del mes anterior.'],
    'Peso sobre los ingresos': ['Qué porcentaje de lo cobrado se lleva cada gasto.', 'Sirve para ver dónde se va la plata. El combustible pesa mucho porque es la mercadería que se revende.'],
    'Sin combustible': ['Los gastos sin contar el combustible, para ver la estructura del negocio.', 'Acá están los gastos que se pueden gestionar: sueldos, servicios, mantenimiento, varios.'],
    'Ingresos y egresos mensuales': ['Ingresos y egresos mes a mes durante el año.', 'Los meses después del actual son proyección según el presupuesto, no datos reales.'],
    'Conceptos por mes': ['Cada concepto de venta, gasto e impuesto mes a mes, en millones.', 'Ideal para encontrar estacionalidad y gastos que crecen más de lo normal.'],
    'Impuestos y retenciones por mes': ['Lo que se pagó o retuvo de impuestos cada mes según el extracto bancario.', 'Incluye retenciones bancarias (SIRCREB, impuesto al cheque) que se descuentan solas de la cuenta.'],
    'Agenda del estudio': ['Próximos vencimientos y tareas del estudio.', 'Es orientativa: ante dudas sobre fechas, consultá al estudio.'],
    'Validaciones automáticas': ['Controles que cruzan la planilla con el informe antes de emitirlo.', 'Cada fila en rojo es una diferencia a corregir antes de cerrar el mes.'],
    'Configuración': ['Parámetros de carga: conceptos, reglas, cajas y usuarios.', 'Lo que definas acá cambia cómo cargan los operarios y qué alertas se disparan.'],
    'Asistente IA 24 h': ['CPN² IA responde preguntas sobre tus números en lenguaje simple.', 'Preguntale lo que quieras: "¿cómo cerró la caja?", "explicame este panel", "hacé un análisis del mes".'],
    'Ventas devengadas': ['Lo que se vendió en el mes, se haya cobrado o no.', 'Es el criterio económico: mide la actividad real del negocio.'],
    'Ventas cobradas': ['Lo que efectivamente entró por ventas en el mes.', 'La diferencia con lo vendido suele ser tarjetas y remitos que se cobran el mes siguiente.'],
    'Resultado económico': ['Ventas del mes menos gastos del mes, se hayan pagado o no.', 'Mide si el negocio gana plata. Puede ser positivo aunque la caja dé negativa.'],
    'Resultado financiero': ['Lo que generó o consumió la caja operativa en el mes.', 'Mide la plata disponible. Si es negativo con resultado económico positivo, hay un problema de tiempos de cobro y pago.'],
    'Proyección cierre 2026': ['Resultado estimado del año sumando lo real hasta hoy y el presupuesto de los meses que faltan.', 'Es una estimación: cambia si los meses que vienen se apartan del presupuesto.'],
    'Impuesto débitos y créditos': ['El "impuesto al cheque" (Ley 25.413): se cobra sobre cada movimiento bancario.', 'Parte se puede computar como pago a cuenta de Ganancias: consultalo con el estudio.'],
    'Indicadores de gestión': ['Los indicadores que usa el estudio para medir el negocio: liquidez de corto plazo, punto de equilibrio en m³ y evolución en pesos constantes.', 'Todo está en pesos. Arriba elegís el mes; si falta algún dato, el cartel amarillo dice qué hay que cargar.'],
    'Liquidez de corto plazo': ['Compara lo que el negocio tiene o va a cobrar en los próximos meses (activo corriente) con lo que tiene que pagar (pasivo corriente).', 'Liquidez corriente de 1,5 o más es sana; menos de 1 quiere decir que con lo que hay y lo que entra no alcanza para pagar lo que vence.'],
    'Punto de equilibrio': ['Cuántos m³ de combustible hay que vender en el mes para cubrir los costos fijos y variables, sin ganar ni perder.', 'Si se vende más que el equilibrio, el negocio gana. La línea "con cuotas" suma los préstamos. Al estar en m³, no lo deforma la inflación.'],
    'Ciclo de caja y cobertura de cuotas': ['Cuántos días tiene que financiar el negocio el combustible entre que lo paga y lo cobra (días de stock + días de cobro − días de pago a Refinor y SSR), y cuántas veces la operación del mes paga las cuotas de préstamos.', 'Un ciclo más corto libera caja. Una cobertura de cuotas menor a 1 quiere decir que los préstamos se pagan con otra plata, no con lo que genera la estación.'],
    'Ciclo de caja': ['Días de stock + días de cobro − días de pago a proveedores.', 'Positivo: días que el negocio pone plata propia. Negativo: lo financian Refinor y SSR.'],
    'Pesos constantes': ['Los resultados de cada mes llevados a pesos de hoy con el IPC del INDEC.', 'Sirve para comparar meses de verdad: con inflación, más pesos no siempre es más plata.'],
    'Cargar datos': ['Donde el estudio carga el IPC, las deudas y créditos del cierre, los m³ vendidos y qué costos son fijos o variables.', 'Con esos datos se calculan solos los indicadores del tablero y los que usa CPN² IA.'],
    'Liquidez corriente': ['Activo corriente dividido pasivo corriente.', 'Cuántos pesos hay para cada peso que vence en el año. De 1,5 para arriba es sano.'],
    'Prueba ácida': ['Liquidez sin contar el stock de combustible y mercadería.', 'Mide si se puede pagar lo que vence sin depender de vender el stock. De 1 para arriba es sano.'],
    'Días de caja': ['Cuántos días de pagos se cubren con la plata disponible en caja y bancos.', 'Pocos días obliga a depender de lo que se cobra cada día para pagar.'],
    'Equilibrio diario': ['Los m³ que hay que despachar por día para cubrir los costos del mes.', 'Comparalo con lo que se vendió por día: la diferencia es el margen de seguridad.'],
    'Retenciones IIBB': ['Retenciones de Ingresos Brutos que el banco descuenta de los cobros (SIRCREB y Tucumán).', 'Si se acumulan saldos a favor, se puede pedir reducir la alícuota y liberar caja.'],
  };
  const G = { // términos que se subrayan en las respuestas
    'resultado operativo': P['Resultado operativo'][0],
    'resultado económico': P['Resultado económico'][0],
    'resultado financiero': P['Resultado financiero'][0],
    'devengado': 'Lo que corresponde al período aunque todavía no se haya cobrado o pagado.',
    'saldo final': 'Lo que queda en caja y bancos al terminar el período.',
    'saldo inicial': 'Lo que había en caja y bancos al empezar el período.',
    'cash flow': 'Flujo de fondos: el detalle de cómo entra y sale la plata.',
    'flujo de fondos': 'El detalle de cómo entra y sale la plata en el período.',
    'liquidez': 'Capacidad de pagar con la plata disponible ahora.',
    'liquidez corriente': 'Activo corriente / pasivo corriente: cuántos pesos hay para cada peso que vence en el año.',
    'prueba ácida': 'Liquidez sin contar el stock: (activo corriente − stock) / pasivo corriente.',
    'capital de trabajo': 'Activo corriente menos pasivo corriente: lo que queda para operar después de cubrir las deudas del año.',
    'activo corriente': 'Lo que hay o se va a cobrar en los próximos 12 meses: caja, tarjetas a acreditar, remitos, stock.',
    'pasivo corriente': 'Lo que hay que pagar en los próximos 12 meses: proveedores, sueldos, impuestos, cuotas de préstamos.',
    'punto de equilibrio': 'Los m³ que hay que vender para cubrir todos los costos sin ganar ni perder.',
    'margen de contribución': 'Lo que deja cada m³ vendido después de pagar el combustible y los gastos que se mueven con la venta.',
    'ciclo de caja': 'Días de stock + días de cobro − días de pago: cuánto tiempo hay que financiar el combustible con plata propia.',
    'días de pago': 'Cuántos días de compras de combustible se le deben a Refinor y SSR: el plazo que dan los proveedores.',
    'días de cobro': 'Cuántos días de ventas con tarjeta, QR y remito todavía no se cobraron.',
    'días de stock': 'Para cuántos días de venta alcanza el combustible que hay en los tanques.',
    'cobertura de cuotas': 'Resultado operativo dividido las cuotas de préstamos: cuántas veces la operación paga las cuotas.',
    'margen de seguridad': 'Cuánto pueden caer las ventas antes de empezar a perder plata.',
    'pesos constantes': 'Importes llevados a pesos de un mismo mes con el IPC, para poder compararlos sin el efecto de la inflación.',
    'ipc': 'Índice de Precios al Consumidor del INDEC: mide la inflación mes a mes.',
    'margen': 'Qué porcentaje de cada peso que entra queda como resultado.',
    'payway': 'Procesadora de pagos con tarjeta y QR. Acredita en 2 a 5 días y cobra comisión.',
    'datanet': 'Ventas con remito (cuenta corriente) que se cobran después, en general a 30 días o más.',
    'sircreb': 'Sistema de retenciones de Ingresos Brutos sobre las acreditaciones bancarias.',
    'ley 25.413': P['Impuesto débitos y créditos'][0],
    'impuesto al cheque': P['Impuesto débitos y créditos'][0],
    'iibb': 'Ingresos Brutos: impuesto provincial sobre la facturación.',
    'cargas sociales': 'Aportes y contribuciones sobre los sueldos (formulario F.931).',
    'presupuesto': 'Lo que se planificó ganar y gastar cada mes; sirve para comparar con lo real.',
    'proyección': 'Estimación para meses futuros según el presupuesto; no son datos reales.',
    'movimientos financieros': 'Préstamos recibidos o pagados y aportes o retiros de socios: no son parte de la operación del negocio.',
    'retiro de socios': 'Plata que los dueños sacan del negocio. Reduce la caja pero no es un gasto operativo.',
    'refinor': 'Proveedor de combustible (marca REFIPLUS).',
    'cobertura': 'Qué parte de la información está respaldada por fuentes (extracto, cajas) y qué parte es estimada.',
  };
  const SECC = { resumen: 'Resumen', caja: 'Caja semanal', econ: 'Financiero vs económico', egresos: 'Estructura de gastos',
    anual: 'Evolución 2026', ind: 'Indicadores', imp: 'Impuestos', mov: 'Movimientos', ctrl: 'Control de calidad', config: 'Configuración' };

  const css = `
  .xi{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1px solid var(--bd,#e8e9ee);background:#fff;color:var(--mu,#7a7f8c);
    font:600 10px/1 Inter,system-ui,sans-serif;cursor:help;padding:0;margin-left:4px;flex:0 0 auto;transition:.15s}
  .xi:hover,.xi.on{background:var(--ac,#5b4ee6);border-color:var(--ac,#5b4ee6);color:#fff}
  .xpop{position:fixed;z-index:1000;max-width:300px;background:#111322;color:#fff;border-radius:12px;padding:12px 14px;font:12.5px/1.5 Inter,system-ui,sans-serif;
    box-shadow:0 12px 32px rgba(17,19,34,.28);opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s;pointer-events:none}
  .xpop.on{opacity:1;transform:none;pointer-events:auto}
  .xpop b{display:block;font-size:13px;margin-bottom:4px}.xpop p{margin:0 0 6px;color:#d6d8e1}.xpop p.lee{color:#c7d2fe}
  .xpop button{margin-top:4px;border:0;background:#5b4ee6;color:#fff;border-radius:8px;padding:5px 10px;font:inherit;font-size:12px;cursor:pointer}
  .xn{font-weight:600;padding:0 3px;border-radius:4px;white-space:nowrap}.xn.p{background:#e9f9ef;color:#15803d}.xn.n{background:#fdecec;color:#c62828}
  .xg{border-bottom:1.5px dotted #5b4ee6;cursor:help}
  .xacc{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 10px}
  .xacc button{border:1px solid #d9d5ff;background:#f1f0ff;color:#5b4ee6;border-radius:999px;padding:4px 10px;font:inherit;font-size:11.5px;cursor:pointer}
  .xacc button.ver{background:#fff;border-color:#bfe3cb;color:#15803d}
  @keyframes xfl{0%,100%{box-shadow:0 0 0 0 rgba(91,78,230,0)}30%,70%{box-shadow:0 0 0 4px rgba(91,78,230,.45)}}
  .xflash{animation:xfl 1.6s ease 2;border-color:var(--ac,#5b4ee6)!important}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  // ---------- mini cartel ----------
  const pop = document.createElement('div'); pop.className = 'xpop'; pop.setAttribute('role', 'tooltip');
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(pop));
  if (document.body) document.body.appendChild(pop);
  let dueno = null, cierre;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function mostrar(el, titulo, que, lee, preguntar) {
    clearTimeout(cierre); dueno && dueno.classList.remove('on'); dueno = el; el.classList.add('on');
    pop.innerHTML = `<b>${esc(titulo)}</b><p>${esc(que)}</p>${lee ? `<p class="lee"><cpn-i n="idea"></cpn-i> ${esc(lee)}</p>` : ''}` +
      (preguntar && typeof window.ask === 'function' ? '<button type="button"><cpn-i n="chispa"></cpn-i> Preguntale a CPN² IA</button>' : '');
    const b = pop.querySelector('button');
    if (b) b.onclick = () => { ocultar(true); window.ask(preguntar); };
    pop.classList.add('on');
    const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8), y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    pop.style.left = x + 'px'; pop.style.top = Math.max(8, y) + 'px';
  }
  function ocultar(ya) { clearTimeout(cierre); const f = () => { pop.classList.remove('on'); dueno && dueno.classList.remove('on'); dueno = null; }; ya ? f() : (cierre = setTimeout(f, 220)); }
  pop.addEventListener('mouseenter', () => clearTimeout(cierre)); pop.addEventListener('mouseleave', () => ocultar());
  document.addEventListener('click', e => { if (dueno && !pop.contains(e.target) && !dueno.contains(e.target)) ocultar(true); });
  window.addEventListener('scroll', () => ocultar(true), true);
  function engancharCartel(el, abrir) {
    el.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) abrir(); });
    el.addEventListener('mouseleave', () => ocultar());
    el.addEventListener('click', e => { e.stopPropagation(); dueno === el ? ocultar(true) : abrir(); });
  }

  // ---------- ⓘ en paneles e indicadores ----------
  const tituloDe = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  function decorar() {
    document.querySelectorAll('.ph:not([data-x]), .tk:not([data-x])').forEach(h => {
      h.dataset.x = '1';
      const titulo = h.classList.contains('ph') ? tituloDe(h) : ((h.querySelector('span:nth-child(2)') || {}).textContent || '').trim();
      const info = P[titulo]; if (!info) return;
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'xi', textContent: 'i' });
      b.setAttribute('aria-label', 'Qué es ' + titulo);
      const ancla = h.classList.contains('ph') ? h.querySelector('.ch, .r') : h.querySelector('.cd');
      ancla ? h.insertBefore(b, ancla) : h.appendChild(b);
      engancharCartel(b, () => mostrar(b, titulo, info[0], info[1], `Explicame "${titulo}" con los números de este mes`));
    });
  }
  let pend; new MutationObserver(() => { clearTimeout(pend); pend = setTimeout(decorar, 120); })
    .observe(document.documentElement, { childList: true, subtree: true });

  // ---------- respuestas del chat ----------
  const terminos = Object.keys(G).sort((a, b) => b.length - a.length);
  const reT = new RegExp('(^|[^\\p{L}])(' + terminos.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}])', 'giu');
  const titulos = () => Object.keys(P).filter(t => document.querySelector('.ph, .tk') && t.length > 6);

  function render(texto) {
    let t = String(texto || ''), seguir = [], estudio = '';
    t = t.replace(/^\s*ESTUDIO:\s*(.+)$/gim, (_, l) => { estudio = l.trim(); return ''; });
    t = t.replace(/^\s*SEGUIR:\s*(.+)$/gim, (_, l) => { seguir = l.split('|').map(s => s.trim()).filter(Boolean).slice(0, 3); return ''; }).trim();
    let h = esc(t).replace(/^#{1,4}\s+(.*)$/gm, '**$1**').replace(/^\s*[-*]\s+/gm, '• ');
    const vistos = new Set();
    h = h.replace(reT, (m, pre, term) => { const k = term.toLowerCase(); if (vistos.has(k)) return m; vistos.add(k);
      return `${pre}<span class="xg" data-g="${esc(k)}">${term}</span>`; });
    h = h.replace(/(^|[\s(])((?:[-−]\s?)?\$\s?\d(?:[\d.,]*\d)?(?:\s?M\b)?)/g, (m, pre, n) => `${pre}<span class="xn ${/^[-−]/.test(n) ? 'n' : 'p'}">${n}</span>`);
    h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const lower = t.toLowerCase(), ver = [];
    for (const [k, nombre] of Object.entries(SECC)) if (lower.includes(nombre.toLowerCase()) && document.getElementById('p-' + k)) ver.push({ k, nombre });
    for (const ti of titulos()) if (lower.includes(ti.toLowerCase()) && ver.length < 4 && !ver.some(v => v.nombre === ti)) ver.push({ titulo: ti, nombre: ti });
    return { html: h, texto: t, seguir, estudio, ver: ver.slice(0, 3) };
  }

  function irA(v) {
    let el;
    if (v.k) { window.go && window.go(v.k); el = document.getElementById('p-' + v.k); }
    else {
      const h = [...document.querySelectorAll('.ph, .tk')].find(x => (x.classList.contains('ph') ? tituloDe(x) : x.textContent).includes(v.titulo));
      const sec = h && h.closest('.page'); if (sec && window.go) window.go(sec.id.slice(2));
      el = h && h.closest('.pn');
    }
    if (!el) return;
    const blancos = v.k ? [...el.querySelectorAll(':scope .pn')].slice(0, 6) : [el];
    setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      blancos.forEach(x => { x.classList.remove('xflash'); void x.offsetWidth; x.classList.add('xflash'); setTimeout(() => x.classList.remove('xflash'), 3400); }); }, 80);
  }

  // Pinta una respuesta del asistente dentro de `div`; devuelve el texto limpio (sin la línea SEGUIR) para el historial.
  function pintar(div, texto) {
    const r = render(texto);
    div.innerHTML = r.html;
    div.querySelectorAll('.xg').forEach(s => engancharCartel(s, () => mostrar(s, s.textContent, G[s.dataset.g] || '', '', `¿Qué es "${s.textContent}" y cómo me afecta?`)));
    if (r.ver.length || r.seguir.length || r.estudio) {
      const acc = document.createElement('div'); acc.className = 'xacc';
      if (r.estudio) { const pregunta = window.__cpn2UltimaQ || '';
        const b = Object.assign(document.createElement('button'), { type: 'button', className: 'est', innerHTML: '<cpn-i n="mail"></cpn-i> Consultar al estudio' });
        b.title = 'Te armé la consulta: revisala y enviala por mail o WhatsApp';
        b.onclick = () => window.cpn2Ayuda && window.cpn2Ayuda.abrir({ consulta: r.estudio, origen: 'ia', pregunta }); acc.appendChild(b); }
      r.ver.forEach(v => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ver', innerHTML: '<cpn-i n="pin"></cpn-i> ' }); b.append('Ver ' + v.nombre); b.onclick = () => irA(v); acc.appendChild(b); });
      r.seguir.forEach(s => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: s }); b.onclick = () => window.ask && window.ask(s); acc.appendChild(b); });
      div.after(acc);
    }
    return r.texto;
  }

  window.CPN2X = { pintar, decorar, irA };
})();
