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
        // Mostra bottom nav de novo
        var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
        if (nav) nav.style.display = '';
      }, 0);
    }
  }, true);

  // Trocou de página: fecha o menu e mostra nav
  window.addEventListener('hashchange', function () {
    var menu = document.getElementById('sidebar');
    if (menu) menu.classList.remove('open');
    // Mostra bottom nav ao trocar de página
    var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
    if (nav) nav.style.display = '';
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

    /* ── NOVO: ajusta input pro teclado ── */
    ajustarInputTeclado(vv);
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

  /* ═══════════════════════════════════════════
     NOVO: Bottom nav some no chat + input acima do teclado
     ═══════════════════════════════════════════ */

  /* ── Esconde bottom nav quando chat tá aberto ── */
  function verificarChatAberto() {
    var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
    if (!nav) return;

    // Tem chat visível?
    var chat = document.getElementById('msg-chat');
    var temChatVisivel = chat && chat.style.display !== 'none' && chat.offsetParent !== null;

    // Tem campo de mensagem visível?
    var input = document.querySelector(
      '#msg-input, .chat-input-area, .chat-input, ' +
      '[class*="chat-input"], [class*="message-input"]'
    );
    var temInputVisivel = input && input.offsetParent !== null;

    if (temChatVisivel || temInputVisivel) {
      nav.style.display = 'none';
    } else {
      nav.style.display = '';
    }
  }

  // Observa mudanças pra detectar chat abrindo/fechando
  new MutationObserver(verificarChatAberto).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class']
  });

  // ── Input acima do teclado ──
  function ajustarInputTeclado(vv) {
    if (!vv) return;

    var inputArea = document.querySelector(
      '.chat-input-area, .chat-input, ' +
      '[class*="chat-input"], [class*="message-input"], ' +
      '#msg-input'
    );
    if (!inputArea) return;

    var tecladoAltura = window.innerHeight - vv.height;

    if (tecladoAltura > 100) {
      // Teclado abriu → input fixo acima dele
      inputArea.style.position = 'fixed';
      inputArea.style.bottom = tecladoAltura + 'px';
      inputArea.style.left = '0';
      inputArea.style.right = '0';
      inputArea.style.zIndex = '99999';

      // Esconde nav também
      var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
      if (nav) nav.style.display = 'none';

      // Scroll pra última mensagem
      var mensagens = document.querySelector(
        '.chat-messages, .messages-list, ' +
        '[class*="messages"], [class*="chat-messages"]'
      );
      if (mensagens) {
        setTimeout(function () {
          mensagens.scrollTop = mensagens.scrollHeight;
        }, 300);
      }

    } else {
      // Teclado fechou → volta ao normal
      inputArea.style.position = '';
      inputArea.style.bottom = '';
      inputArea.style.left = '';
      inputArea.style.right = '';
      inputArea.style.zIndex = '';

      verificarChatAberto();
    }
  }

  // ── Scroll pra última mensagem ao focar input ──
  document.addEventListener('focusin', function (e) {
    var alvo = e.target;
    if (!alvo) return;

    var ehInputChat =
      alvo.id === 'msg-input' ||
      (alvo.classList && alvo.classList.contains('chat-input')) ||
      (alvo.closest && alvo.closest('.chat-input-area, .chat-input'));

    if (ehInputChat) {
      setTimeout(function () {
        var mensagens = document.querySelector(
          '.chat-messages, .messages-list, ' +
          '[class*="messages"], [class*="chat-messages"]'
        );
        if (mensagens) {
          mensagens.scrollTop = mensagens.scrollHeight;
        }
      }, 400);
    }
  });

})();