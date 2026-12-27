// ═══════════════════════════════════════════
//  BR-GEEK — mobile-fix (TypeScript)
//  Convertido automaticamente de mobile-fix.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

/* BR-GEEK — mobile fixes. Carregar DEPOIS do app.js. */
(function () {
  'use strict';

  /* ═══════════════════════════════════
     OVERLAY + MENU HAMBÚRGUER
     ═══════════════════════════════════ */
  var overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.id = 'sidebar-overlay';
  document.body.appendChild(overlay);

  function fecharSidebar() {
    var sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function abrirSidebar() {
    var sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    sidebar.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  // Overlay fecha
  overlay.addEventListener('click', fecharSidebar);

  // Clique no hambúrguer
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('#menu-toggle, .topbar-menu-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();

    var sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    if (sidebar.classList.contains('open')) {
      fecharSidebar();
    } else {
      abrirSidebar();
    }
  });

  // Link do sidebar fecha
  document.addEventListener('click', function (e) {
    var link = e.target.closest('#sidebar .nav-item, #sidebar a');
    if (!link) return;
    setTimeout(fecharSidebar, 150);
  });

  // Hash change fecha
  window.addEventListener('hashchange', fecharSidebar);

  /* ═══════════════════════════════════
     CLIQUES: avatar, voltar chat
     ═══════════════════════════════════ */
  document.addEventListener('click', function (e) {
    if (e.target.closest('.topbar-avatar')) {
      e.preventDefault();
      location.hash = '#/profile';
      return;
    }

    if (e.target.closest('#msg-back-btn')) {
      setTimeout(function () {
        var chat = document.getElementById('msg-chat');
        var vazio = document.getElementById('msg-empty');
        if (chat) chat.style.display = 'none';
        if (vazio) vazio.style.display = 'flex';
        mostrarNav();
      }, 0);
    }
  }, true);

  /* ═══════════════════════════════════
     MENSAGENS: medir + colunas
     ═══════════════════════════════════ */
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

  /* ═══════════════════════════════════
     NAV: esconder/mostrar
     ═══════════════════════════════════ */
  function esconderNav() {
    var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
    if (nav) nav.style.display = 'none';
    var vip = document.getElementById('floating-premium-btn') || document.querySelector('[class*="floating-premium"]');
    if (vip) vip.style.display = 'none';
  }

  function mostrarNav() {
    var nav = document.getElementById('mobile-nav') || document.querySelector('.bottom-nav');
    if (nav) nav.style.display = '';
    var vip = document.getElementById('floating-premium-btn') || document.querySelector('[class*="floating-premium"]');
    if (vip) vip.style.display = '';
  }

  function verificarChatAberto() {
    var chat = document.getElementById('msg-chat');
    var temChat = chat && chat.style.display !== 'none' && chat.offsetParent !== null;

    var input = document.querySelector('#msg-input, .chat-input-area, .chat-input');
    var temInput = input && input.offsetParent !== null;

    if (temChat || temInput) {
      esconderNav();
    } else {
      mostrarNav();
    }
  }

  new MutationObserver(verificarChatAberto).observe(document.body, {
    childList: true, subtree: true,
    attributes: true, attributeFilter: ['style', 'class']
  });

  /* ═══════════════════════════════════
     TECLADO: input acima
     ═══════════════════════════════════ */
  function ajustarInputTeclado() {
    var vv = window.visualViewport;
    if (!vv) return;

    var inputArea = document.querySelector(
      '#msg-input-area, .chat-input-area, .chat-input, ' +
      '[class*="chat-input"], [class*="message-input"]'
    );
    if (!inputArea) return;

    var tecladoAltura = window.innerHeight - (vv.height + vv.offsetTop);

    if (tecladoAltura > 80) {
      inputArea.style.position = 'fixed';
      inputArea.style.bottom = tecladoAltura + 'px';
      inputArea.style.left = '0';
      inputArea.style.right = '0';
      inputArea.style.width = '100%';
      inputArea.style.zIndex = '99999';
      inputArea.style.background = 'rgba(15, 26, 48, 0.98)';
      inputArea.style.backdropFilter = 'blur(16px)';
      inputArea.style.webkitBackdropFilter = 'blur(16px)';
      inputArea.style.borderTop = '1px solid rgba(244,237,224,0.08)';
      inputArea.style.padding = '10px 12px';
      inputArea.style.boxSizing = 'border-box';
      inputArea.style.transition = 'bottom 0.15s ease';

      esconderNav();

      var mensagens = document.querySelector('.chat-messages, .messages-list, [class*="messages"]');
      if (mensagens) {
        var top = mensagens.getBoundingClientRect().top;
        var inputH = inputArea.offsetHeight || 60;
        mensagens.style.position = 'fixed';
        mensagens.style.top = top + 'px';
        mensagens.style.left = '0';
        mensagens.style.right = '0';
        mensagens.style.bottom = (tecladoAltura + inputH) + 'px';
        mensagens.style.overflowY = 'auto';
        mensagens.style.webkitOverflowScrolling = 'touch';
        mensagens.style.zIndex = '99998';
        setTimeout(function () {
          mensagens.scrollTop = mensagens.scrollHeight;
        }, 150);
      }

    } else {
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
      inputArea.style.boxSizing = '';
      inputArea.style.transition = '';

      var mensagens = document.querySelector('.chat-messages, .messages-list, [class*="messages"]');
      if (mensagens) {
        mensagens.style.position = '';
        mensagens.style.top = '';
        mensagens.style.left = '';
        mensagens.style.right = '';
        mensagens.style.bottom = '';
        mensagens.style.overflowY = '';
        mensagens.style.webkitOverflowScrolling = '';
        mensagens.style.zIndex = '';
      }

      verificarChatAberto();
    }
  }

  // Scroll pra última mensagem ao focar
  document.addEventListener('focusin', function (e) {
    var alvo = e.target;
    if (!alvo) return;
    var ehInput =
      alvo.id === 'msg-input' ||
      (alvo.classList && alvo.classList.contains('chat-input')) ||
      (alvo.closest && alvo.closest('.chat-input-area, .chat-input'));
    if (ehInput) {
      setTimeout(function () {
        var mensagens = document.querySelector('.chat-messages, .messages-list, [class*="messages"]');
        if (mensagens) mensagens.scrollTop = mensagens.scrollHeight;
      }, 400);
    }
  });

  /* ═══════════════════════════════════
     FEED: marcar página ativa
     ═══════════════════════════════════ */
  function marcarFeed() {
    var feed = document.getElementById('feed-posts');
    if (feed) {
      feed.classList.add('brg-feed');
    }
  }

  new MutationObserver(marcarFeed).observe(document.body, { childList: true, subtree: true });

})();