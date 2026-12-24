// Recepção Digital — comportamento da página
(function () {
  'use strict';

  // Barra superior ganha uma linha de base ao rolar
  var topo = document.getElementById('topo');
  var marcarTopo = function () { topo.classList.toggle('rolou', window.scrollY > 8); };
  marcarTopo();
  window.addEventListener('scroll', marcarTopo, { passive: true });

  // Entrada suave: as partes de cada seção aparecem em sequência
  var partes = Array.prototype.slice.call(document.querySelectorAll('.surge'));
  if (!('IntersectionObserver' in window)) {
    partes.forEach(function (el) { el.classList.add('visivel'); });
  } else {
    var porSecao = new Map();
    partes.forEach(function (el) {
      var dono = el.closest('section, footer') || document.body;
      var lista = porSecao.get(dono) || [];
      el.style.setProperty('--atraso', Math.min(lista.length, 6) * 80 + 'ms');
      lista.push(el);
      porSecao.set(dono, lista);
    });
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    partes.forEach(function (el) { obs.observe(el); });
  }

  // Planos: o botão abre e fecha a box para quem usa toque ou teclado (o mouse abre pelo CSS)
  Array.prototype.forEach.call(document.querySelectorAll('.plano__abrir'), function (botao) {
    botao.addEventListener('click', function () {
      var aberto = botao.closest('.plano').classList.toggle('aberto');
      botao.setAttribute('aria-expanded', String(aberto));
    });
  });

  // Prévia do topo do site: textos de cada área e dados de cada profissão
  var areas = {
    saude: {
      exemplo: 'Dra. Marina Alves',
      apoio: 'Escreva seu nome e escolha a profissão. O cabeçalho ao lado já mostra o registro do conselho no lugar certo e a mensagem que o paciente envia ao tocar no WhatsApp.',
      rotuloNome: 'Seu nome, como aparece para o paciente',
      rotuloBairro: 'Bairro do consultório',
      acao: 'Agendar pelo WhatsApp',
      regiao: ''
    },
    servicos: {
      exemplo: 'Carlos Souza',
      apoio: 'Escreva seu nome e escolha a profissão. O cabeçalho ao lado já mostra onde você atende e a mensagem que o cliente envia ao tocar no WhatsApp.',
      rotuloNome: 'Seu nome, como aparece para o cliente',
      rotuloBairro: 'Bairro onde atende',
      acao: 'Chamar no WhatsApp',
      regiao: ' e região'
    }
  };
  var profs = {
    fisio:  { area: 'saude', nome: 'Fisioterapeuta · Pilates clínico', reg: 'CREFITO 000000-F', regra: 'Segue as normas de publicidade do COFFITO.', pedido: 'agendar uma avaliação' },
    dent:   { area: 'saude', nome: 'Cirurgiã-dentista · Clínica geral', reg: 'CRO 00000', regra: 'Segue o Código de Ética e as normas de publicidade do CFO.', pedido: 'agendar uma consulta' },
    psi:    { area: 'saude', nome: 'Psicóloga · Atendimento adulto', reg: 'CRP 000000', regra: 'Segue o Código de Ética e as normas de publicidade do CFP e do CRP.', pedido: 'saber sobre horários para a primeira sessão' },
    nutri:  { area: 'saude', nome: 'Nutricionista · Nutrição clínica', reg: 'CRN 00000', regra: 'Segue as normas de publicidade do CFN.', pedido: 'agendar uma consulta' },
    biomed: { area: 'saude', nome: 'Biomédica esteta', reg: 'CRBM 00000', regra: 'Segue as normas de publicidade do CFBM.', pedido: 'agendar uma avaliação' },
    estet:  { area: 'saude', nome: 'Esteticista · Estética facial', reg: 'Profissão regulamentada pela Lei 13.643/2018', regra: 'Sem conselho próprio: segue o Código de Defesa do Consumidor e a LGPD.', pedido: 'agendar um horário' },
    ar:     { area: 'servicos', nome: 'Técnico de ar-condicionado · Instalação e limpeza', reg: '', regra: 'Valor confirmado antes de o serviço começar.', pedido: 'pedir um orçamento' },
    eletr:  { area: 'servicos', nome: 'Eletricista · Instalações e reparos', reg: '', regra: 'Valor confirmado antes de o serviço começar.', pedido: 'pedir um orçamento' }
  };

  var el = function (id) { return document.getElementById(id); };
  var campoNome = el('p-nome');
  var campoProf = el('p-prof');
  var campoBairro = el('p-bairro');
  var campoCidade = el('p-cidade');
  if (!campoNome || !campoProf || !campoBairro || !campoCidade) return;

  var profissao = function () { return profs[campoProf.value] || profs.fisio; };

  var atualizar = function () {
    var p = profissao();
    var area = areas[p.area];
    var nome = campoNome.value.trim() || 'Seu nome';
    var bairro = campoBairro.value.trim() || 'Seu bairro';
    var cidade = campoCidade.value.trim() || 'Sua cidade';
    el('prova-apoio').textContent = area.apoio;
    el('r-nome').textContent = area.rotuloNome;
    el('r-bairro').textContent = area.rotuloBairro;
    el('v-nome').textContent = nome;
    el('v-nome-curto').textContent = nome;
    el('v-prof').textContent = p.nome;
    el('v-reg').textContent = p.reg;
    el('v-reg').hidden = !p.reg;
    el('v-local').textContent = bairro + area.regiao + ', ' + cidade + ' · seg. a sex., 8h às 19h';
    el('v-acao').textContent = area.acao;
    el('v-msg').textContent = 'Olá, ' + nome + '! Vi seu site e gostaria de ' + p.pedido + '.';
    el('v-regra').textContent = p.regra;
  };

  // O nome de exemplo acompanha a área; o nome digitado pela pessoa nunca muda
  var trocarProfissao = function () {
    var ehExemplo = Object.keys(areas).some(function (a) { return areas[a].exemplo === campoNome.value; });
    if (ehExemplo) campoNome.value = areas[profissao().area].exemplo;
    atualizar();
  };

  [campoNome, campoBairro, campoCidade].forEach(function (c) { c.addEventListener('input', atualizar); });
  campoProf.addEventListener('change', trocarProfissao);
  trocarProfissao();
})();
