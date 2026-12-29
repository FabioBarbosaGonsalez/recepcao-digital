// Casa em Ordem — comportamento da página (demonstração)
(function () {
  'use strict';

  // Entrada suave, em sequência dentro de cada seção
  var partes = Array.prototype.slice.call(document.querySelectorAll('.surge'));
  if (!('IntersectionObserver' in window)) {
    partes.forEach(function (el) { el.classList.add('visivel'); });
  } else {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        e.target.style.setProperty('--atraso', Math.min(i, 5) * 80 + 'ms');
        e.target.classList.add('visivel');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    partes.forEach(function (el) { obs.observe(el); });
  }

  // Qual é o problema: o cômodo acende e a ordem de serviço se preenche.
  // Sem JavaScript, os seis atalhos continuam abrindo o WhatsApp.
  var linhas = Array.prototype.slice.call(document.querySelectorAll('#atalhos li'));
  var comodos = Array.prototype.slice.call(document.querySelectorAll('.comodo'));
  var letreiro = document.getElementById('letreiro');
  var msg = document.getElementById('ordem-msg');
  var botao = document.getElementById('ordem-botao');

  var escolher = function (id) {
    linhas.forEach(function (li) {
      var ativa = li.dataset.comodo === id;
      li.classList.toggle('marcada', ativa);
      if (!ativa) return;
      var link = li.querySelector('a').href;
      letreiro.textContent = li.dataset.letreiro;
      msg.textContent = new URL(link).searchParams.get('text');
      botao.href = link;
    });
    comodos.forEach(function (c) { c.classList.toggle('aceso', c.dataset.comodo === id); });
  };

  comodos.forEach(function (c) {
    c.addEventListener('click', function () { escolher(c.dataset.comodo); });
  });
  linhas.forEach(function (li) {
    var id = li.dataset.comodo;
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') escolher(id); });
    li.addEventListener('focusin', function () { escolher(id); });
  });

  // No celular, o botão fixo some enquanto outro botão de WhatsApp está na tela
  var barra = document.getElementById('barra-fixa');
  if (barra && 'IntersectionObserver' in window) {
    var naTela = new Set();
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { naTela[e.isIntersecting ? 'add' : 'delete'](e.target); });
      barra.classList.toggle('escondida', naTela.size > 0);
    });
    document.querySelectorAll('main .botao').forEach(function (b) { vigia.observe(b); });
  }

  // Política de privacidade em janela
  var janela = document.getElementById('privacidade');
  document.querySelectorAll('[data-abre="privacidade"]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (janela && typeof janela.showModal === 'function') janela.showModal();
      else if (janela) janela.setAttribute('open', '');
    });
  });
})();
