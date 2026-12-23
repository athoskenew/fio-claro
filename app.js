(function () {
  'use strict';

  var RHO_COBRE = 0.0172;
  var BITOLAS = [
    { mm: 1.5, iz: 17.5, disjMax: 16 },
    { mm: 2.5, iz: 24.0, disjMax: 20 },
    { mm: 4.0, iz: 32.0, disjMax: 32 },
    { mm: 6.0, iz: 41.0, disjMax: 40 },
    { mm: 10.0, iz: 57.0, disjMax: 50 },
    { mm: 16.0, iz: 76.0, disjMax: 70 },
    { mm: 25.0, iz: 101.0, disjMax: 100 },
    { mm: 35.0, iz: 125.0, disjMax: 125 }
  ];
  var DISJUNTORES = [10, 16, 20, 25, 32, 40, 50, 63, 70, 80, 100, 125];

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtMM(mm) {
    return String(mm).replace('.', ',') + ' mm²';
  }

  var mode = 'bitola';
  var lastText = '';

  function setMode(next) {
    mode = next === 'cap' ? 'cap' : 'bitola';
    var pB = $('panel-bitola');
    var pC = $('panel-cap');
    if (pB) pB.hidden = mode !== 'bitola';
    if (pC) pC.hidden = mode !== 'cap';
    calc();
  }

  function pickBreaker(ib) {
    for (var i = 0; i < DISJUNTORES.length; i++) {
      if (DISJUNTORES[i] >= ib) return DISJUNTORES[i];
    }
    return 125;
  }

  function calcBitola() {
    var pot = Math.max(10, num($('f-pot'), 5500));
    var tensao = Math.max(12, num($('f-tensao'), 220));
    var dist = Math.max(1, num($('f-dist'), 15));
    var tipoEl = $('f-tipo');
    var tipo = tipoEl ? String(tipoEl.value || 'tue') : 'tue';
    var minMM = tipo === 'ilum' ? 1.5 : 2.5;

    var ib = pot / tensao;
    var inA = pickBreaker(ib);

    var chosen = BITOLAS[BITOLAS.length - 1];
    var motivo = 'capacidade de corrente';
    for (var i = 0; i < BITOLAS.length; i++) {
      var b = BITOLAS[i];
      if (b.mm < minMM) continue;
      if (b.iz < ib || b.iz < inA) continue;
      var dvTest = ((2 * RHO_COBRE * dist * ib) / (b.mm * tensao)) * 100;
      if (dvTest <= 4.0) {
        chosen = b;
        var prevB = i > 0 ? BITOLAS[i - 1] : null;
        if (prevB && prevB.mm >= minMM && prevB.iz >= inA) {
          motivo = 'limite de queda de tensão (≤ 4%)';
        } else if (b.mm === minMM && ib <= 16) {
          motivo = 'seção mínima da NBR 5410';
        }
        break;
      }
    }

    var dv = ((2 * RHO_COBRE * dist * ib) / (chosen.mm * tensao)) * 100;
    var perdaW = (2 * RHO_COBRE * dist / chosen.mm) * ib * ib;

    $('res-kicker').textContent = 'Bitola mínima recomendada (cobre PVC 70 °C)';
    $('res-hero').textContent = fmtMM(chosen.mm) + ' · Disj. ' + inA + ' A';
    $('res-sub').textContent = 'Dimensionado por ' + motivo + ' para ' + Math.round(pot).toLocaleString('pt-BR') + ' W em ' + tensao + ' V a ' + dec(dist, 0) + ' m do quadro.';

    $('m1-k').textContent = 'Corrente do circuito (Ib)';
    $('m1-v').textContent = dec(ib, 2) + ' A';
    $('m1-s').textContent = 'Potência ÷ Tensão';

    $('m2-k').textContent = 'Disjuntor DIN indicado';
    $('m2-v').textContent = inA + ' A';
    $('m2-s').textContent = 'Curva B (resistivo) ou C (motores)';

    $('m3-k').textContent = 'Capacidade do cabo (Iz)';
    $('m3-v').textContent = dec(chosen.iz, 1) + ' A';
    $('m3-s').textContent = 'NBR 5410 B1 (2 condutores carregados)';

    $('m4-k').textContent = 'Queda de tensão (ΔV)';
    $('m4-v').textContent = dec(dv, 2) + '%';
    $('m4-s').textContent = 'Perda estimada no cabo: ' + dec(perdaW, 1) + ' W';

    $('res-note').textContent = 'Referência técnica: ABNT NBR 5410 (cobre isolado PVC 70 °C em eletroduto embutido — Método B1, 30 °C, queda terminal ≤ 4%). Em instalações com vários circuitos no mesmo eletroduto ou alta temperatura, aplique fatores de correção e valide com eletricista qualificado.';

    var svg = $('fig');
    if (svg && window.FioVisual) {
      window.FioVisual.drawBitola(svg, {
        bitola: chosen.mm, ib: ib, inA: inA, iz: chosen.iz, dv: dv
      });
    }

    lastText = [
      'Fio Claro — Dimensionamento NBR 5410',
      'Carga: ' + Math.round(pot) + ' W em ' + tensao + ' V | Distância: ' + dist + ' m',
      'Corrente (Ib): ' + dec(ib, 2) + ' A',
      'Bitola recomendada: ' + fmtMM(chosen.mm) + ' (Iz ' + dec(chosen.iz, 1) + ' A)',
      'Disjuntor indicado: ' + inA + ' A | Queda de tensão: ' + dec(dv, 2) + '%'
    ].join('\n');
  }

  function calcCap() {
    var mm = num($('c-bitola'), 2.5);
    var tensao = Math.max(12, num($('c-tensao'), 220));
    var dist = Math.max(1, num($('c-dist'), 15));

    var chosen = BITOLAS[1];
    for (var i = 0; i < BITOLAS.length; i++) {
      if (Math.abs(BITOLAS[i].mm - mm) < 0.05) { chosen = BITOLAS[i]; break; }
    }

    var inA = chosen.disjMax;
    var pAtual = inA * tensao;
    var p127 = inA * 127;
    var p220 = inA * 220;
    var dv = ((2 * RHO_COBRE * dist * inA) / (chosen.mm * tensao)) * 100;

    $('res-kicker').textContent = 'Potência máxima segura em ' + tensao + ' V';
    $('res-hero').textContent = Math.round(pAtual).toLocaleString('pt-BR') + ' W';
    $('res-sub').textContent = 'Cabo de cobre ' + fmtMM(chosen.mm) + ' protegido por disjuntor de ' + inA + ' A (limite do cabo: ' + dec(chosen.iz, 1) + ' A).';

    $('m1-k').textContent = 'Capacidade do cabo (Iz)';
    $('m1-v').textContent = dec(chosen.iz, 1) + ' A';
    $('m1-s').textContent = 'Método B1 PVC 70 °C (NBR 5410)';

    $('m2-k').textContent = 'Disjuntor máximo';
    $('m2-v').textContent = inA + ' A';
    $('m2-s').textContent = 'Garante proteção contra sobrecarga';

    $('m3-k').textContent = 'Máximo em 127 V / 220 V';
    $('m3-v').textContent = Math.round(p127).toLocaleString('pt-BR') + ' W / ' + Math.round(p220).toLocaleString('pt-BR') + ' W';
    $('m3-s').textContent = 'Considerando disjuntor de ' + inA + ' A';

    $('m4-k').textContent = 'Queda de tensão a ' + dec(dist, 0) + ' m';
    $('m4-v').textContent = dec(dv, 2) + '%';
    $('m4-s').textContent = dv <= 4 ? 'Dentro do limite de 4% (NBR 5410)' : 'Acima de 4% — aumente a bitola';

    $('res-note').textContent = 'A potência máxima útil é limitada pelo disjuntor comercial compatível (In ≤ Iz) para proteger o cabo contra aquecimento. Nunca instale disjuntor maior que a capacidade de corrente do fio.';

    var svg = $('fig');
    if (svg && window.FioVisual) {
      window.FioVisual.drawCap(svg, {
        bitola: chosen.mm, inA: inA, iz: chosen.iz, p127: p127, p220: p220
      });
    }

    lastText = [
      'Fio Claro — Capacidade do Cabo NBR 5410',
      'Bitola: ' + fmtMM(chosen.mm) + ' | Iz: ' + dec(chosen.iz, 1) + ' A | Disjuntor máx.: ' + inA + ' A',
      'Potência máxima em 127 V: ' + Math.round(p127) + ' W | Em 220 V: ' + Math.round(p220) + ' W',
      'Queda de tensão a ' + dist + ' m (' + tensao + ' V): ' + dec(dv, 2) + '%'
    ].join('\n');
  }

  function calc() {
    if (mode === 'cap') calcCap();
    else calcBitola();
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setMode(seg.value); });
      seg.addEventListener('input', function () { setMode(seg.value); });
    }
    ['f-pot', 'f-tensao', 'f-dist', 'f-tipo', 'c-bitola', 'c-tensao', 'c-dist'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calc);
      el.addEventListener('change', calc);
    });

    var btnCopy = $('btn-copiar');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!lastText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastText).then(function () {
            var old = btnCopy.textContent;
            btnCopy.textContent = 'Resumo copiado';
            setTimeout(function () { btnCopy.textContent = old; }, 1800);
          });
        }
      });
    }

    var btnReset = $('btn-limpar');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        if (mode === 'bitola') {
          $('f-pot').value = '5500';
          $('f-tensao').value = '220';
          $('f-dist').value = '15';
          $('f-tipo').value = 'tue';
        } else {
          $('c-bitola').value = '2.5';
          $('c-tensao').value = '220';
          $('c-dist').value = '15';
        }
        calc();
      });
    }

    if (location.hash === '#capacidade' && seg) {
      seg.value = 'cap';
      setMode('cap');
    } else {
      calc();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
