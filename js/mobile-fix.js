/* BR-GEEK — ajustes de celular. Carregar DEPOIS do app.js. */
(function () {
  'use strict';

  /* ── Cliques: avatar, menu lateral e botão voltar do chat ── */
  document.addEventListener('click', function (e) {
    if (e.target.closest('.topbar-avatar')) {
      e.preventDefault();
      location.hash = '#/profile';
      return;
    }

    // Toque fora do menu aberto: só fecha o menu
    var menu = document.querySelector('#sidebar.open');
    if (menu && !e.target.closest('#sidebar, #menu-toggle')) {
      menu.classList.remove('open');
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Garantia: o "voltar" sempre leva para a lista de conversas
    if (e.target.closest('#msg-back-btn')) {
      setTimeout(function () {
        var chat = document.getElementById('msg-chat');
        var vazio = document.getElementById('msg-empty');
        if (chat) chat.style.display = 'none';
        if (vazio) vazio.style.display = 'flex';
      }, 0);
    }
  }, true);

  // Trocou de página: fecha o menu
  window.addEventListener('hashchange', function () {
    var menu = document.getElementById('sidebar');
    if (menu) menu.classList.remove('open');
  });

  /* ── Mensagens: marca as colunas e mede a tela ── */
  function medir() {
    if (!document.querySelector('.brg-msg')) return;
    var css = document.documentElement.style;
    var vv = window.visualViewport;   // encolhe quando o teclado abre
    var topo = document.querySelector('.topbar');
    var nav = document.querySelector('.bottom-nav');
    css.setProperty('--brg-vh', (vv ? vv.height : window.innerHeight) + 'px');
    if (topo) css.setProperty('--brg-top', topo.offsetHeight + 'px');
    if (nav && nav.offsetHeight) css.setProperty('--brg-nav', nav.offsetHeight + 'px');
  }

  function marcarMensagens() {
    var lista = document.getElementById('msg-conv-list');
    var chat = document.getElementById('msg-chat');
    if (!lista || !chat) return;

    var raiz = lista.parentElement;
    while (raiz && !raiz.contains(chat)) raiz = raiz.parentElement;
    if (!raiz || raiz.classList.contains('brg-msg')) return;

    Array.prototype.forEach.call(raiz.children, function (coluna) {
      if (coluna.contains(lista)) coluna.classList.add('brg-msg-lista');
      if (coluna.contains(chat)) coluna.classList.add('brg-msg-chat');
    });
    raiz.classList.add('brg-msg');
    medir();
  }

  new MutationObserver(marcarMensagens).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', medir);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', medir);
  marcarMensagens();
})();
