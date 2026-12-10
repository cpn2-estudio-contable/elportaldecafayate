/* CPN² · iconos de la plataforma
   Íconos planos a color, dibujados a mano en SVG (24×24). No dependen de ninguna fuente ni CDN.
   Uso en HTML o en strings que se insertan después:  <cpn-i n="caja"></cpn-i>
   Con el atributo t va dentro de una baldosa blanca con sombra:  <cpn-i n="caja" t></cpn-i>
   Desde JS:  CPN2I.svg('caja')  ·  CPN2I.html('caja', true)
   Se carga en el <head> para que el elemento ya esté definido cuando se lee la página. */
(function () {
  const B = '#2f80ff', BL = '#cfe2ff', BD = '#1d5fd6',
        G = '#22b35e', GL = '#c9f2d9',
        R = '#f04b3e', RL = '#ffd6d1',
        P = '#7b5cff', PL = '#e2d9ff',
        O = '#ff9419', OL = '#ffe1b8',
        Y = '#ffc21a', YD = '#f2a200',
        N = '#2b3550', S = '#9aa6bd', W = '#fff';
  const ln = (c, w, d) => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const GEAR = 'M19.4 13a7.6 7.6 0 000-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 00-1.7-1L15 3.2h-4l-.4 2.7a7.4 7.4 0 00-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 000 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 001.7 1l.4 2.7h4l.4-2.7a7.4 7.4 0 001.7-1l2.5 1 2-3.5z';

  const I = {
    inicio: `<path fill="${B}" d="M4.5 11.2 12 5l7.5 6.2V20a1.6 1.6 0 01-1.6 1.6H6.1A1.6 1.6 0 014.5 20z"/><rect fill="${BL}" x="9.7" y="14" width="4.6" height="7.6" rx="1.2"/><path fill="${O}" d="M12 2.4 1.9 10.9a1.2 1.2 0 001.5 1.8L12 5.5l8.6 7.2a1.2 1.2 0 001.5-1.8z"/>`,
    caja: `<rect fill="${G}" x="2.5" y="6" width="19" height="15" rx="2.6"/><path fill="${GL}" d="M4.6 6 15.3 2.6a1.5 1.5 0 012 1.4V6z"/><rect fill="${GL}" x="14.2" y="10.6" width="7.3" height="5.6" rx="1.6"/><circle fill="${G}" cx="17" cy="13.4" r="1.2"/>`,
    balanza: `<rect fill="${P}" x="11.1" y="4" width="1.8" height="15"/><rect fill="${P}" x="7" y="18.6" width="10" height="2.8" rx="1.4"/><rect fill="${P}" x="3.2" y="6.2" width="17.6" height="1.8" rx=".9"/>${ln(P, 1.2, 'M5 7.5v5M19 7.5v5')}<path fill="${O}" d="M1.5 12.4h7a3.5 3.5 0 01-7 0z"/><path fill="${B}" d="M15.5 12.4h7a3.5 3.5 0 01-7 0z"/><circle fill="${O}" cx="12" cy="4.2" r="2"/>`,
    ia: `<path fill="${B}" d="M4.2 2.8h15.6A2.2 2.2 0 0122 5v10a2.2 2.2 0 01-2.2 2.2H12l-4.8 3.9v-3.9h-3A2.2 2.2 0 012 15V5a2.2 2.2 0 012.2-2.2z"/><path fill="${Y}" d="M12 4.6l1.3 3.3 3.3 1.3-3.3 1.3L12 13.8l-1.3-3.3-3.3-1.3 3.3-1.3z"/>`,
    chispa: `<path fill="${P}" d="M10 2.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2L8 8z"/><path fill="${Y}" d="M18.5 13.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>`,
    torta: `<path fill="${O}" d="M10.8 2.6A9.6 9.6 0 1021.4 13.2H10.8z"/><path fill="${B}" d="M13.2 1.6v9.2h9.2a9.4 9.4 0 00-9.2-9.2z"/>`,
    evolucion: `<rect fill="${GL}" x="2" y="3" width="20" height="18" rx="3.4"/>${ln(G, 2.4, 'M5.5 16.2l4-4.2 3 3 5.5-6')}<path fill="${G}" d="M14.3 7.4h4.7v4.7z"/>`,
    indicador: `<path fill="${P}" d="M1.8 17.4a10.2 10.2 0 0120.4 0z"/><path fill="${PL}" d="M6 17.4a6 6 0 0112 0z"/>${ln(O, 2.4, 'M12 17.2l4.6-6.2')}<circle fill="${O}" cx="12" cy="17.2" r="2.2"/><rect fill="${P}" x="1.8" y="19" width="20.4" height="2.2" rx="1.1"/>`,
    impuestos: `<path fill="${R}" d="M5 2.2h14v19.6l-2.4-1.5-2.3 1.5-2.3-1.5-2.3 1.5-2.3-1.5L5 21.8z"/><rect fill="${RL}" x="8" y="5.4" width="8" height="1.9" rx=".95"/><circle fill="${W}" cx="9.2" cy="11.2" r="1.5"/><circle fill="${W}" cx="14.8" cy="16" r="1.5"/>${ln(W, 1.7, 'M15 10.6l-6 6')}`,
    banco: `<path fill="${B}" d="M12 1.8 2 7v2.2h20V7z"/><rect fill="${BL}" x="4" y="10.4" width="3" height="7.6" rx=".6"/><rect fill="${BL}" x="10.5" y="10.4" width="3" height="7.6" rx=".6"/><rect fill="${BL}" x="17" y="10.4" width="3" height="7.6" rx=".6"/><rect fill="${B}" x="2" y="19" width="20" height="3" rx="1"/><circle fill="${Y}" cx="12" cy="6" r="1.4"/>`,
    movimientos: `<path fill="${G}" d="M8 2.8l5 5.6H9.8v12.4H6.2V8.4H3z"/><path fill="${R}" d="M16 21.2l-5-5.6h3.2V3.2h3.6v12.4H21z"/>`,
    control: `<rect fill="${R}" x="3.8" y="3.6" width="16.4" height="18.6" rx="2.6"/><rect fill="${W}" x="6.4" y="6.6" width="11.2" height="13" rx="1.2"/><rect fill="${O}" x="8.4" y="1.8" width="7.2" height="4.4" rx="1.6"/>${ln(G, 2.3, 'M9 13.2l2.1 2.1 4-4.3')}`,
    config: `<path fill="${P}" d="${GEAR}"/><circle fill="${PL}" cx="13" cy="12" r="3.2"/>`,
    ayuda: `<circle fill="${O}" cx="12" cy="12" r="10"/>${ln(W, 2.4, 'M9.3 9.3a2.8 2.8 0 015.4.9c0 1.9-2.7 2.1-2.7 4')}<circle fill="${W}" cx="12" cy="17.5" r="1.4"/>`,
    mas: `<rect fill="${B}" x="2.8" y="2.8" width="8.2" height="8.2" rx="2.2"/><rect fill="${G}" x="13" y="2.8" width="8.2" height="8.2" rx="2.2"/><rect fill="${O}" x="2.8" y="13" width="8.2" height="8.2" rx="2.2"/><rect fill="${P}" x="13" y="13" width="8.2" height="8.2" rx="2.2"/>`,
    cargar: `<circle fill="${G}" cx="12" cy="12" r="10"/>${ln(W, 2.6, 'M12 7.2v9.6M7.2 12h9.6')}`,
    registro: `<rect fill="${PL}" x="2" y="3" width="20" height="18" rx="3.4"/><circle fill="${P}" cx="6.4" cy="8" r="1.5"/><circle fill="${P}" cx="6.4" cy="12" r="1.5"/><circle fill="${P}" cx="6.4" cy="16" r="1.5"/><rect fill="${P}" x="9.4" y="7" width="9.4" height="2" rx="1"/><rect fill="${P}" x="9.4" y="11" width="9.4" height="2" rx="1"/><rect fill="${P}" x="9.4" y="15" width="6.4" height="2" rx="1"/>`,
    pendientes: `<rect fill="${BL}" x="2.5" y="4" width="19" height="17.6" rx="2.6"/><path fill="${B}" d="M5.1 4h13.8a2.6 2.6 0 012.6 2.6v3H2.5v-3A2.6 2.6 0 015.1 4z"/><rect fill="${N}" x="6.6" y="2" width="2.2" height="4.6" rx="1.1"/><rect fill="${N}" x="15.2" y="2" width="2.2" height="4.6" rx="1.1"/>${ln(G, 2.3, 'M8.6 15.2l2.3 2.3 4.4-4.6')}`,
    revision: `<path fill="${G}" d="M12 1.8 4 4.9V11c0 5 3.4 9.4 8 11.2 4.6-1.8 8-6.2 8-11.2V4.9z"/>${ln(W, 2.4, 'M8.4 11.8l2.6 2.6 4.6-5')}`,
    barras: `<rect fill="${B}" x="2.8" y="11" width="4.8" height="10.4" rx="1.3"/><rect fill="${O}" x="9.6" y="3" width="4.8" height="18.4" rx="1.3"/><rect fill="${G}" x="16.4" y="7.6" width="4.8" height="13.8" rx="1.3"/>`,
    tarjeta: `<rect fill="${B}" x="1.8" y="4.6" width="20.4" height="14.8" rx="2.6"/><rect fill="${BD}" x="1.8" y="8.2" width="20.4" height="3"/><rect fill="${Y}" x="4.6" y="14" width="5.4" height="2.6" rx=".8"/><rect fill="${BL}" x="12.4" y="14.6" width="6.6" height="1.5" rx=".75"/>`,
    combustible: `<rect fill="${R}" x="3" y="2.8" width="11" height="17.4" rx="2.2"/><rect fill="${W}" x="5.4" y="5.4" width="6.2" height="4.8" rx="1"/><rect fill="${N}" x="2" y="19.2" width="13" height="2.8" rx="1.1"/>${ln(O, 1.9, 'M14 8.2h2.4a1.6 1.6 0 011.6 1.6V16a1.5 1.5 0 003 0V7.2l-2.6-2.6')}`,
    personas: `<circle fill="${GL}" cx="16.8" cy="8" r="3.2"/><path fill="${GL}" d="M11.8 20.6a5 5 0 0110 0z"/><circle fill="${G}" cx="9" cy="7.6" r="4"/><path fill="${G}" d="M1.8 21a7.2 7.2 0 0114.4 0z"/>`,
    barril: `<rect fill="${O}" x="4.8" y="2.4" width="14.4" height="19.2" rx="2.6"/><rect fill="#e07800" x="4.8" y="6" width="14.4" height="1.8"/><rect fill="#e07800" x="4.8" y="17" width="14.4" height="1.8"/><path fill="${W}" d="M12 9.2c1.6 1.9 2.3 3 2.3 3.9a2.3 2.3 0 01-4.6 0c0-.9.7-2 2.3-3.9z"/>`,
    idea: `<path fill="${Y}" d="M12 1.8a7.2 7.2 0 00-4.2 13v2.6h8.4v-2.6A7.2 7.2 0 0012 1.8z"/><path fill="${W}" opacity=".65" d="M8.6 6.6a4.2 4.2 0 013.2-1.9v1.8a2.6 2.6 0 00-1.9 1.2z"/><rect fill="${S}" x="7.8" y="18.2" width="8.4" height="2" rx="1"/><rect fill="${S}" x="9.4" y="20.6" width="5.2" height="1.8" rx=".9"/>`,
    liquidez: `<path fill="${B}" d="M12 2.2C8 7.3 5 10.9 5 14.6a7 7 0 0014 0c0-3.7-3-7.3-7-12.4z"/><path fill="${BL}" d="M8.4 14.6a3.6 3.6 0 003.6 3.6V20a5.4 5.4 0 01-5.4-5.4z"/>`,
    documento: `<path fill="${BL}" d="M5.2 1.8h8.6l5 5v13.4a2 2 0 01-2 2H5.2a2 2 0 01-2-2V3.8a2 2 0 012-2z"/><path fill="${B}" d="M13.8 1.8v5h5z"/><rect fill="${B}" x="6" y="10" width="9" height="1.8" rx=".9"/><rect fill="${B}" x="6" y="13.6" width="6.4" height="1.8" rx=".9"/><path fill="${O}" d="M19.8 11.2l2.4 2.4-7.4 7.4h-2.4v-2.4z"/>`,
    mail: `<rect fill="${Y}" x="1.8" y="4.6" width="20.4" height="14.8" rx="2.6"/><path fill="${YD}" d="M2.4 6.3 12 13.2l9.6-6.9a2.6 2.6 0 00-2-1.7H4.4a2.6 2.6 0 00-2 1.7z"/>`,
    pin: `<path fill="${R}" d="M12 1.8a7.2 7.2 0 00-7.2 7.2c0 5.2 7.2 13.2 7.2 13.2s7.2-8 7.2-13.2A7.2 7.2 0 0012 1.8z"/><circle fill="${W}" cx="12" cy="9" r="2.7"/>`,
    lapiz: `<path fill="${O}" d="M15.2 4.6l4.2 4.2L8.6 19.6 3.4 20.6l1-5.2z"/><path fill="${OL}" d="M4.4 15.4l4.2 4.2-5.2 1z"/><path fill="${N}" d="M3.8 18.2l2 2-2.4.4z"/><path fill="${R}" d="M15.2 4.6l1.7-1.7a1.5 1.5 0 012.1 0l2.1 2.1a1.5 1.5 0 010 2.1l-1.7 1.7z"/>`,
    alerta: `<path fill="${Y}" d="M10.3 3.2a2 2 0 013.4 0l8.5 14.6a2 2 0 01-1.7 3H3.5a2 2 0 01-1.7-3z"/><rect fill="${N}" x="11" y="8.4" width="2" height="6.6" rx="1"/><circle fill="${N}" cx="12" cy="17.6" r="1.25"/>`,
    ok: `<circle fill="${G}" cx="12" cy="12" r="10"/>${ln(W, 2.6, 'M7.4 12.4l3.1 3.1 6.1-6.5')}`,
    estrella: `<path fill="${Y}" d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17l-6 3.3 1.3-6.6-4.9-4.6 6.7-.8z"/>`,
    campana: `<path fill="${Y}" d="M12 2.4a6.4 6.4 0 00-6.4 6.4v4.4L3.4 17v1.2h17.2V17l-2.2-3.8V8.8A6.4 6.4 0 0012 2.4z"/><path fill="${O}" d="M9.4 19.4h5.2a2.6 2.6 0 01-5.2 0z"/><circle fill="${R}" cx="18.4" cy="5" r="3"/>`,
    compartir: `<rect fill="${BL}" x="2.4" y="8.4" width="14" height="13.2" rx="2.6"/><path fill="${B}" d="M14.6 2.4h7v7l-2.6-2.6-6.4 6.4-1.8-1.8 6.4-6.4z"/>`,
    buscar: `<circle fill="${BL}" cx="10.4" cy="10.4" r="7.2"/><circle fill="none" stroke="${B}" stroke-width="2.6" cx="10.4" cy="10.4" r="7.2"/>${ln(B, 3, 'M15.8 15.8l5.4 5.4')}`,
    usuario: `<circle fill="${B}" cx="12" cy="7.6" r="4.6"/><path fill="${BL}" d="M3.4 21.6a8.6 8.6 0 0117.2 0z"/>`,
    credencial: `<rect fill="${B}" x="1.8" y="4.6" width="20.4" height="14.8" rx="2.6"/><circle fill="${BL}" cx="8" cy="11" r="2.6"/><path fill="${BL}" d="M4 16.8a4 4 0 018 0z"/><rect fill="${W}" x="13.6" y="9" width="5.6" height="1.8" rx=".9"/><rect fill="${W}" x="13.6" y="12.6" width="4" height="1.8" rx=".9"/>`,
    candado: `${ln(S, 2.6, 'M7.6 10.6V7.6a4.4 4.4 0 018.8 0v3')}<rect fill="${Y}" x="3.8" y="10.2" width="16.4" height="11.8" rx="2.6"/><circle fill="${N}" cx="12" cy="15.2" r="1.6"/><rect fill="${N}" x="11.2" y="15.6" width="1.6" height="3.2" rx=".8"/>`,
    ojo: `<path fill="${BL}" d="M12 5C6.5 5 2.7 9.4 1.6 12c1.1 2.6 4.9 7 10.4 7s9.3-4.4 10.4-7C21.3 9.4 17.5 5 12 5z"/><circle fill="${B}" cx="12" cy="12" r="4"/><circle fill="${W}" cx="13.3" cy="10.7" r="1.2"/>`,
    fiesta: `<path fill="${P}" d="M2.6 21.4 7.4 7.8l8.8 8.8z"/><path fill="${Y}" d="M5 15l4 4-2.4.9-2.5-2.5z"/>${ln(R, 1.8, 'M14 3.2c-.6 2 .4 3 2 3.2M19.6 9.4c1.6-.6 2.4.6 2 2')}<circle fill="${B}" cx="18.8" cy="4.6" r="1.4"/><circle fill="${G}" cx="12.6" cy="8.2" r="1.1"/><circle fill="${O}" cx="20.2" cy="14.6" r="1.2"/>`,
    pesos: `<circle fill="${G}" cx="12" cy="12" r="10"/>${ln(W, 2, 'M15.2 8.6c-.5-1.2-1.7-1.9-3.2-1.9-1.9 0-3.1 1-3.1 2.4 0 3.2 6.4 1.8 6.4 5 0 1.5-1.3 2.5-3.3 2.5-1.6 0-2.9-.7-3.4-2M12 4.6v14.8')}`,
    ciclo: `${ln(B, 2.6, 'M19.4 9.6A8 8 0 006 6.3')}<path fill="${B}" d="M3.4 3.2v6.4h6.4z"/>${ln(G, 2.6, 'M4.6 14.4A8 8 0 0018 17.7')}<path fill="${G}" d="M20.6 20.8v-6.4h-6.4z"/><circle fill="${O}" cx="12" cy="12" r="2.6"/>`,
    manito: `<path fill="${Y}" d="M8.2 11.2V5a1.5 1.5 0 013 0v5.2-6.6a1.5 1.5 0 013 0v6.6-5a1.5 1.5 0 013 0v7.6-3.4a1.5 1.5 0 013 0V15a7 7 0 01-7 7h-.6a6.6 6.6 0 01-5.3-2.7L3.6 13.8a1.6 1.6 0 012.4-2.1z"/>`
  };

  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n] || I.idea}</svg>`;
  const html = (n, tile) => `<cpn-i n="${n}"${tile ? ' t' : ''}></cpn-i>`;

  if (!customElements.get('cpn-i')) {
    customElements.define('cpn-i', class extends HTMLElement {
      static get observedAttributes() { return ['n']; }
      connectedCallback() { this.pintar(); }
      attributeChangedCallback() { if (this.isConnected) this.pintar(); }
      pintar() { const n = this.getAttribute('n'); if (this._n !== n || !this.firstChild) { this._n = n; this.innerHTML = svg(n); } }
    });
  }

  const css = document.createElement('style');
  css.textContent = `
cpn-i{display:inline-grid;place-items:center;flex-shrink:0;width:1.25em;height:1.25em;line-height:0;vertical-align:-.25em;box-sizing:border-box}
cpn-i>svg{width:100%;height:100%;display:block}
cpn-i[t]{background:#fff;border-radius:30%;padding:.2em;box-shadow:0 1px 2px rgba(16,24,40,.07),0 3px 8px rgba(16,24,40,.08)}
@media (forced-colors:active){cpn-i[t]{border:1px solid CanvasText}}`;
  (document.head || document.documentElement).appendChild(css);

  window.CPN2I = { svg, html, nombres: Object.keys(I) };
})();
