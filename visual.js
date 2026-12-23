(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function drawBitola(svg, d) {
    var W = 520, H = 166;
    var barX = 16, barW = W - 32;
    var maxA = Math.max(d.iz, d.ib, 1);
    var wIb = Math.max(8, Math.round((d.ib / maxA) * barW));
    var wIn = Math.max(8, Math.round((Math.min(d.inA, maxA) / maxA) * barW));

    var dvPct = Math.min(d.dv, 6);
    var wDv = Math.max(6, Math.round((dvPct / 6) * barW));
    var wLim = Math.round((4 / 6) * barW);
    var dvColor = d.dv <= 4 ? 'var(--k2, #0284C7)' : '#DC2626';

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="24" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Coordenação NBR 5410: Corrente ' + esc(dec(d.ib, 1)) + ' A ≤ Disjuntor ' + d.inA + ' A ≤ Cabo ' + esc(dec(d.iz, 1)) + ' A</text>',
      '<rect x="' + barX + '" y="36" width="' + barW + '" height="24" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="36" width="' + wIn + '" height="24" rx="6" fill="var(--k2, #0284C7)" opacity="0.35"/>',
      '<rect x="' + barX + '" y="36" width="' + wIb + '" height="24" rx="6" fill="var(--k, #EA580C)"/>',
      '<text x="16" y="76" font-size="11.5" fill="var(--ct-fg-muted, #525866)">Carga (' + esc(dec(d.ib, 1)) + ' A) · Disjuntor (' + d.inA + ' A) · Limite cabo ' + esc(String(d.bitola).replace('.', ',')) + ' mm² (' + esc(dec(d.iz, 1)) + ' A)</text>',
      '<text x="16" y="106" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Queda de tensão estimada: ' + esc(dec(d.dv, 2)) + '% (limite terminal NBR 5410: 4,0%)</text>',
      '<rect x="' + barX + '" y="116" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="116" width="' + wDv + '" height="22" rx="6" fill="' + dvColor + '"/>',
      '<line x1="' + (barX + wLim) + '" y1="112" x2="' + (barX + wLim) + '" y2="142" stroke="#181A1F" stroke-width="2" stroke-dasharray="4 3"/>',
      '<text x="' + (barX + wLim + 6) + '" y="131" font-size="11" fill="var(--ct-fg, #181A1F)">4% máx.</text>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  function drawCap(svg, d) {
    var W = 520, H = 158;
    var barX = 16, barW = W - 32;
    var maxW = Math.max(d.p220, 1);
    var w127 = Math.max(10, Math.round((d.p127 / maxW) * barW));
    var w220 = barW;

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="26" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Potência máxima no cabo ' + esc(String(d.bitola).replace('.', ',')) + ' mm² (disjuntor ' + d.inA + ' A)</text>',
      '<text x="16" y="52" font-size="11.5" fill="var(--ct-fg, #181A1F)">Em 127 V: até ' + Math.round(d.p127).toLocaleString('pt-BR') + ' W</text>',
      '<rect x="' + barX + '" y="58" width="' + w127 + '" height="22" rx="6" fill="var(--k2, #0284C7)"/>',
      '<text x="16" y="102" font-size="11.5" fill="var(--ct-fg, #181A1F)">Em 220 V: até ' + Math.round(d.p220).toLocaleString('pt-BR') + ' W</text>',
      '<rect x="' + barX + '" y="108" width="' + w220 + '" height="22" rx="6" fill="var(--k, #EA580C)"/>',
      '<text x="16" y="148" font-size="11" fill="var(--ct-fg-muted, #525866)">Capacidade NBR 5410 B1 (PVC 70 °C): ' + esc(dec(d.iz, 1)) + ' A</text>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  window.FioVisual = { drawBitola: drawBitola, drawCap: drawCap };
})();
