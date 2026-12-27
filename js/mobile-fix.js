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
   /* ── Mensagens: marca as colunas e mede a tela ── */
  function medir() {
    if (!document.querySelector('.brg-msg')) return;
    var css = document.documentElement.style;
    var vv = window.visualViewport;
    var topo = document.querySelector('.topbar');
    var nav = document.querySelector('.bottom-nav');
    css.setProperty('--brg-vh', (vv ? vv.height : window.innerHeight) + 'px');
    if (topo) css.setProperty('--brg-top', topo.offsetHeight + 'px');
    if (nav && nav.offsetHeight) css.setProperty('--brg-nav', nav.offsetHeight + 'px');

    ajustarInputTeclado();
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
   /* ── Input acima do teclado (cálculo preciso) ── */
  function ajustarInputTeclado() {
    var vv = window.visualViewport;
    if (!vv) return;

    // Procura o campo de mensagem
    var inputArea = document.querySelector(
      '#msg-input-area, .chat-input-area, .chat-input, ' +
      '[class*="chat-input"], [class*="message-input"]'
    );
    if (!inputArea) return;

    // Procura o container de mensagens
    var mensagens = document.querySelector(
      '.chat-messages, .messages-list, ' +
      '[class*="messages"], [class*="chat-messages"]'
    );

    // Cálculo preciso: onde começa o teclado
    // vv.height = área visível (encolhe com teclado)
    // vv.offsetTop = quanto a viewport deslocou
    var tecladoAltura = window.innerHeight - (vv.height + vv.offsetTop);

    if (tecladoAltura > 80) {
      // ═══ TECLADO ABERTO ═══

      // Input fica colado no topo do teclado
      var inputHeight = inputArea.offsetHeight || 60;
      var bottomPos = tecladoAltura;

      inputArea.style.position = 'fixed';
      inputArea.style.bottom = bottomPos + 'px';
      inputArea.style.left = '0';
      inputArea.style.right = '0';
      inputArea.style.width = '100%';
      inputArea.style.zIndex = '99999';
      inputArea.style.background = 'rgba(15, 26, 48, 0.98)';
      inputArea.style.backdropFilter = 'blur(16px)';
      inputArea.style.webkitBackdropFilter = 'blur(16px)';
      inputArea.style.borderTop = '1px solid rgba(244,237,224,0.08)';
      inputArea.style.padding = '10px 12px';
      inputArea.style.paddingBottom = '10px';
      inputArea.style.boxSizing = 'border-box';
      inputArea.style.transition = 'bottom 0.15s ease';

      // Esconde nav
            // Esconde nav e botão VIP
      var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
      if (nav) nav.style.display = 'none';
      var vipBtn = document.getElementById('floating-premium-btn') || document.querySelector('[class*="floating-premium"]');
      if (vipBtn) vipBtn.style.display = 'none';

      // Ajusta mensagens pra não ficar atrás do input
      if (mensagens) {
        var alturaVisivel = vv.height;
        var topMensagens = mensagens.getBoundingClientRect().top;
        var espacoLivre = alturaVisivel - topMensagens - inputHeight;

        mensagens.style.position = 'fixed';
        mensagens.style.top = topMensagens + 'px';
        mensagens.style.left = '0';
        mensagens.style.right = '0';
        mensagens.style.bottom = (bottomPos + inputHeight) + 'px';
        mensagens.style.height = 'auto';
        mensagens.style.overflowY = 'auto';
        mensagens.style.webkitOverflowScrolling = 'touch';
        mensagens.style.zIndex = '99998';
        mensagens.style.paddingBottom = '4px';

        // Scroll pra última mensagem
        setTimeout(function () {
          mensagens.scrollTop = mensagens.scrollHeight;
        }, 150);
      }

    } else {
      // ═══ TECLADO FECHADO ═══

      // Volta input ao normal
      inputArea.style.position = '';
      inputArea.style.bottom = '';
      inputArea.style.left = '';
      inputArea.style.right = '';
      inputArea.style.width = '';
      inputArea.style.zIndex = '';
      inputArea.style.background = '';
      inputArea.style.backdropFilter = '';
      inputArea.style.webkitBackdropFilter = '';
      inputArea.style.borderTop = '';
      inputArea.style.padding = '';
      inputArea.style.paddingBottom = '';
      inputArea.style.boxSizing = '';
      inputArea.style.transition = '';

      // Volta mensagens ao normal
      if (mensagens) {
        mensagens.style.position = '';
        mensagens.style.top = '';
        mensagens.style.left = '';
        mensagens.style.right = '';
        mensagens.style.bottom = '';
        mensagens.style.height = '';
        mensagens.style.overflowY = '';
        mensagens.style.webkitOverflowScrolling = '';
        mensagens.style.zIndex = '';
        mensagens.style.paddingBottom = '';
      }

            verificarChatAberto();
      // Mostra botão VIP de volta
      var vipBtn = document.getElementById('floating-premium-btn') || document.querySelector('[class*="floating-premium"]');
      if (vipBtn) vipBtn.style.display = '';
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