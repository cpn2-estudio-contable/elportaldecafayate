/* Ayuda del estudio · CPN²
 * Ventana con el contacto del estudio y un mini formulario de consulta.
 * - La consulta puede escribirla la persona o venir armada por CPN² IA cuando no pudo responder.
 * - "Enviar por mail": la API la manda desde admin@cpn2estudiocontable.com.ar a los auditores,
 *   con el mail del usuario (tomado de la plataforma) para responderle directo.
 * - "Enviar por WhatsApp": abre WhatsApp con el mensaje ya escrito.
 * Uso: window.cpn2Ayuda.abrir({ consulta, origen: 'ia' | 'manual', pregunta })
 */
(() => {
  if (window.cpn2Ayuda) return;
  const API = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:8787' : 'https://api.elportaldecafayate.com.ar';
  const WA = '543838473620', WA_VER = '+54 3838 473620', MAIL = 'admin@cpn2estudiocontable.com.ar';

  const css = `
  .ay-bg{position:fixed;inset:0;background:rgba(17,19,34,.38);z-index:10000;display:none;align-items:center;justify-content:center;padding:16px}
  .ay-bg.on{display:flex}
  .ay{background:#fff;border-radius:16px;width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 18px 50px rgba(17,19,34,.25);
    font:13.5px/1.5 Inter,system-ui,sans-serif;color:#111322}
  .ay-hd{padding:14px 16px;background:linear-gradient(135deg,#7c6ff0,#5b4ee6);color:#fff;display:flex;align-items:center;gap:10px;border-radius:16px 16px 0 0}
  .ay-hd b{flex:1;font-size:15px}.ay-hd small{display:block;font-weight:400;opacity:.85;font-size:11.5px}
  .ay-hd button{background:rgba(255,255,255,.18);border:0;color:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font:inherit}
  .ay-bd{padding:14px 16px 16px}
  .ay-ct{display:flex;gap:12px;align-items:center;border:1px solid #e8e9ee;border-radius:12px;padding:10px 12px;margin-bottom:14px}
  .ay-ct .av{width:38px;height:38px;border-radius:50%;background:#f1f0ff;color:#5b4ee6;display:grid;place-items:center;font-weight:700;flex-shrink:0}
  .ay-ct>div:not(.av){flex:1;min-width:0}.ay-ct small{display:block;color:#7a7f8c;font-size:12px}
  .ay-ct a{color:#5b4ee6}
  .ay label{display:block;font-size:12px;font-weight:600;color:#3a3f4b;margin:10px 0 5px}
  .ay textarea,.ay input{width:100%;border:1px solid #e8e9ee;border-radius:10px;padding:9px 11px;font:inherit;outline:0;box-sizing:border-box}
  .ay textarea{min-height:130px;resize:vertical}
  .ay textarea:focus,.ay input:focus{border-color:#5b4ee6;box-shadow:0 0 0 3px #ece9ff}
  .ay-ia{background:#f1f0ff;color:#5b4ee6;border-radius:9px;padding:7px 10px;font-size:12.5px;margin-bottom:4px}
  .ay-mail{font-size:12.5px;color:#3a3f4b;background:#f6f6f9;border-radius:9px;padding:8px 10px}
  .ay-bt{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
  .ay-bt button{flex:1;min-width:150px;border:0;border-radius:10px;padding:11px;font:inherit;font-weight:600;cursor:pointer;display:flex;gap:7px;align-items:center;justify-content:center}
  .ay-bt .m{background:#5b4ee6;color:#fff}.ay-bt .w{background:#25d366;color:#fff}
  .ay-bt button:disabled{opacity:.6;cursor:wait}
  .ay-msg{display:none;margin-top:12px;padding:9px 12px;border-radius:9px;font-size:12.5px}
  .ay-msg.ok{display:block;background:#e9f9ef;color:#16a34a}.ay-msg.err{display:block;background:#fdecec;color:#e5484d}
  .ay-pie{font-size:11px;color:#7a7f8c;margin-top:10px}
  .xacc .est{background:#5b4ee6!important;color:#fff!important;border-color:#5b4ee6!important;font-weight:600}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const bg = document.createElement('div');
  bg.className = 'ay-bg';
  bg.innerHTML = `<div class="ay" role="dialog" aria-modal="true" aria-label="Ayuda del estudio">
    <div class="ay-hd"><b>Ayuda del estudio<small>Te respondemos por mail o WhatsApp</small></b><button type="button" data-x aria-label="Cerrar">✕</button></div>
    <div class="ay-bd">
      <div class="ay-ct"><div class="av">CP</div><div><b>CPN² Estudio Contable · Chaile Pablo Nahuel</b>
        <small>WhatsApp <a href="https://wa.me/${WA}" target="_blank" rel="noopener">${WA_VER}</a> · <a href="mailto:${MAIL}">${MAIL}</a></small></div></div>
      <div class="ay-ia" hidden><cpn-i n="chispa"></cpn-i> CPN² IA armó esta consulta porque no pudo responderla. Revisala y cambiá lo que quieras antes de enviarla.</div>
      <label for="ayTxt">Tu consulta</label>
      <textarea id="ayTxt" maxlength="4000" placeholder="Contanos qué necesitás: una duda sobre tus números, un impuesto, un vencimiento, un dato a corregir…"></textarea>
      <label>Te respondemos a</label>
      <div class="ay-mail" id="ayMail">…</div>
      <input id="ayOtro" type="email" placeholder="tu@mail.com" hidden>
      <div class="ay-bt"><button type="button" class="m" id="ayEnv"><cpn-i n="mail"></cpn-i> Enviar por mail</button><button type="button" class="w" id="ayWa">WhatsApp</button></div>
      <div class="ay-msg" id="ayMsg"></div>
      <div class="ay-pie">La consulta le llega al equipo de auditores del estudio desde ${MAIL}.</div>
    </div></div>`;
  document.body.appendChild(bg);
  const $ = s => bg.querySelector(s);
  const txt = $('#ayTxt'), msg = $('#ayMsg'), btnMail = $('#ayEnv'), otro = $('#ayOtro'), mailBox = $('#ayMail');
  let estado = { origen: 'manual', pregunta: '' }, yo = null;

  const aviso = (t, ok) => { msg.className = 'ay-msg ' + (ok ? 'ok' : 'err'); msg.innerHTML = '<cpn-i n="' + (ok ? 'ok' : 'alerta') + '"></cpn-i> '; msg.append(t); };
  async function cargarYo() {
    if (yo) return yo;
    const tok = sessionStorage.getItem('cpn2_token');
    try { const r = await fetch(API + '/api/me', { headers: { Authorization: 'Bearer ' + tok } }); yo = (await r.json()).usuario || {}; } catch { yo = {}; }
    return yo;
  }
  async function pintarMail() {
    const u = await cargarYo();
    if (u.email_mascara) { mailBox.textContent = `${u.nombre || ''} · ${u.email_mascara} (tu mail registrado en el portal)`; otro.hidden = true; }
    else { mailBox.textContent = 'No tenés un mail confirmado en el portal. Escribí a dónde querés que te respondamos:'; otro.hidden = false; }
  }

  function abrir(o = {}) {
    estado = { origen: o.origen === 'ia' ? 'ia' : 'manual', pregunta: String(o.pregunta || '') };
    txt.value = String(o.consulta || '');
    $('.ay-ia').hidden = estado.origen !== 'ia';
    msg.className = 'ay-msg'; btnMail.disabled = false;
    bg.classList.add('on'); pintarMail(); setTimeout(() => txt.focus(), 50);
  }
  const cerrar = () => bg.classList.remove('on');

  btnMail.onclick = async () => {
    const consulta = txt.value.trim();
    if (consulta.length < 5) { aviso('Escribí tu consulta.'); txt.focus(); return; }
    btnMail.disabled = true; aviso('Enviando…', true);
    try {
      const r = await fetch(API + '/api/ayuda', { method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sessionStorage.getItem('cpn2_token') },
        body: JSON.stringify({ consulta, origen: estado.origen, pregunta_ia: estado.pregunta, vista: location.hash.slice(1) || 'resumen',
          email: otro.hidden ? '' : otro.value.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        aviso('Listo, tu consulta llegó al estudio.' + (j.responder_a ? ' Te respondemos a ' + j.responder_a + '.' : ''), true);
        txt.value = ''; setTimeout(cerrar, 2600);
      } else { aviso(j.error || 'No pudimos enviarla. Probá por WhatsApp.'); btnMail.disabled = false; }
    } catch { aviso('No se pudo conectar. Probá por WhatsApp.'); btnMail.disabled = false; }
  };
  $('#ayWa').onclick = async () => {
    const u = await cargarYo(), consulta = txt.value.trim();
    const t = `Hola, soy ${u.nombre || 'cliente'} de El Portal de Cafayate.` + (consulta ? `\n\n${consulta}` : ' Necesito ayuda con el portal.');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  };
  $('[data-x]').onclick = cerrar;
  bg.addEventListener('click', e => { if (e.target === bg) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bg.classList.contains('on')) cerrar(); });

  // el ítem "Ayuda del estudio" del menú (y su copia en la hoja "Más" del celular)
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-ayuda]'); if (!n) return;
    e.preventDefault(); abrir({ origen: 'manual' });
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-ayuda]')) { e.preventDefault(); abrir({ origen: 'manual' }); } });

  window.cpn2Ayuda = { abrir, cerrar };
})();
