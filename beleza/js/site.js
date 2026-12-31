// Ateliê Minúcia — comportamento da página (demonstração)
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

  // Seletor: serviço e estilo mudam o desenho, a duração, a manutenção e a mensagem.
  // Os dados de cada estilo ficam nos atributos data-* do próprio campo, no HTML.
  var form = document.getElementById('seletor');
  if (form) {
    var grupos = Array.prototype.slice.call(form.querySelectorAll('[data-servico]'));
    var cenas = Array.prototype.slice.call(document.querySelectorAll('[data-cena]'));
    var desenhos = Array.prototype.slice.call(document.querySelectorAll('[data-desenho]'));
    var desenho = document.getElementById('sel-desenho');
    var duracao = document.getElementById('sel-duracao');
    var manutencao = document.getElementById('sel-manutencao');
    var msg = document.getElementById('sel-msg');
    var botao = document.getElementById('sel-botao');

    // Só troca o que mudou, para o leitor de tela não anunciar texto repetido
    var escrever = function (el, texto) { if (el.textContent !== texto) el.textContent = texto; };

    var atualizar = function () {
      var servico = form.querySelector('input[name="servico"]:checked');
      var estilo = form.querySelector('input[name="estilo-' + servico.value + '"]:checked');
      var texto = 'Olá! Quero agendar ' + estilo.dataset.pedido + '. Quais horários estão livres?';
      var link = new URL(botao.href);

      grupos.forEach(function (g) { g.hidden = g.dataset.servico !== servico.value; });
      cenas.forEach(function (c) { c.classList.toggle('ativa', c.dataset.cena === servico.dataset.mostra); });
      desenhos.forEach(function (d) { d.classList.toggle('ativo', d.dataset.desenho === estilo.value); });

      desenho.setAttribute('aria-label', estilo.dataset.descricao);

      escrever(duracao, estilo.dataset.duracao);
      escrever(manutencao, estilo.dataset.manutencao);
      escrever(msg, texto);
      link.search = '?text=' + encodeURIComponent(texto);
      botao.href = link.href;
    };

    form.addEventListener('change', atualizar);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    // O navegador pode restaurar a escolha anterior ao recarregar ou voltar à página
    window.addEventListener('pageshow', atualizar);
    atualizar();
  }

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
