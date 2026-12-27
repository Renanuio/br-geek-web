// ═══════════════════════════════════════════
//  BR-GEEK — MOBILE FIXES
//  ✅ Bottom nav não cobre chat
//  ✅ Input acima do teclado
// ═══════════════════════════════════════════

(function() {

  // ═══════════════════════════════════════
  //  FIX 1: Bottom nav some quando tem chat aberto
  // ═══════════════════════════════════════
  function hideBottomNavOnChat() {
    var bottomNav = document.getElementById("mobile-nav");
    if (!bottomNav) return;

    // Procura por elementos do chat
    var chatInput = document.querySelector(
      ".chat-input-area, .chat-input, " +
      "[class*='chat-input'], " +
      "[class*='message-input'], " +
      "[class*='msg-input'], " +
      "#msg-input, " +
      "[id*='chat-input']"
    );

    // Procura por containers de conversa
    var chatContainer = document.querySelector(
      ".messages-container, .chat-container, " +
      "[class*='conversation'], [class*='chat-view'], " +
      "#msg-conv-list + div, #chat-view"
    );

    var isInChat = false;

    // Se tem campo de mensagem visível → tá no chat
    if (chatInput && chatInput.offsetParent !== null) {
      isInChat = true;
    }

    // Se tem container de conversa visível → tá no chat
    if (chatContainer && chatContainer.offsetParent !== null) {
      var style = window.getComputedStyle(chatContainer);
      if (style.display !== "none" && style.visibility !== "hidden") {
        isInChat = true;
      }
    }

    // Esconde ou mostra
    if (isInChat) {
      bottomNav.style.display = "none";
    } else {
      bottomNav.style.display = "";
    }
  }

  // Observa mudanças no DOM
  var observer = new MutationObserver(function() {
    hideBottomNavOnChat();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style", "display"]
  });

  // ═══════════════════════════════════════
  //  FIX 2: Input acima do teclado
  // ═══════════════════════════════════════
  if (window.visualViewport) {
    var viewport = window.visualViewport;
    var inputArea = null;

    function adjustForKeyboard() {
      // Procura o campo de mensagem
      inputArea = document.querySelector(
        ".chat-input-area, .chat-input, " +
        "[class*='chat-input'], " +
        "[class*='message-input'], " +
        "#msg-input"
      );

      if (!inputArea) return;

      // Diferença entre altura real e visível = teclado abriu
      var keyboardHeight = window.innerHeight - viewport.height;

      if (keyboardHeight > 100) {
        // Teclado abriu!
        inputArea.style.position = "fixed";
        inputArea.style.bottom = keyboardHeight + "px";
        inputArea.style.left = "0";
        inputArea.style.right = "0";
        inputArea.style.zIndex = "99999";

        // Esconde bottom nav também
        var bottomNav = document.getElementById("mobile-nav");
        if (bottomNav) bottomNav.style.display = "none";

        // Scroll pra última mensagem
        var messages = document.querySelector(
          ".chat-messages, .messages-list, " +
          "[class*='messages'], [class*='chat-messages']"
        );
        if (messages) {
          setTimeout(function() {
            messages.scrollTop = messages.scrollHeight;
          }, 300);
        }

      } else {
        // Teclado fechou
        inputArea.style.position = "";
        inputArea.style.bottom = "";
        inputArea.style.left = "";
        inputArea.style.right = "";
        inputArea.style.zIndex = "";

        // Mostra bottom nav de novo (se não tá no chat)
        hideBottomNavOnChat();
      }
    }

    viewport.addEventListener("resize", adjustForKeyboard);
    viewport.addEventListener("scroll", adjustForKeyboard);

    console.log("[MOBILE] Visual viewport listener ativo");
  }

  // ═══════════════════════════════════════
  //  FIX 3: Scroll pra última mensagem ao focar
  // ═══════════════════════════════════════
  document.addEventListener("focusin", function(e) {
    var target = e.target;
    if (!target) return;

    // Se focou num campo de mensagem
    var isChatInput =
      target.id === "msg-input" ||
      target.classList.contains("chat-input") ||
      (target.closest && target.closest(".chat-input-area, .chat-input"));

    if (isChatInput) {
      // Espera o teclado abrir
      setTimeout(function() {
        var messages = document.querySelector(
          ".chat-messages, .messages-list, " +
          "[class*='messages'], [class*='chat-messages']"
        );
        if (messages) {
          messages.scrollTop = messages.scrollHeight;
        }
      }, 400);
    }
  });

  // ═══════════════════════════════════════
  //  FIX 4: Bottom nav não cobre conteúdo
  // ═══════════════════════════════════════
  function adjustContentPadding() {
    var bottomNav = document.getElementById("mobile-nav");
    if (!bottomNav) return;

    var isVisible = bottomNav.style.display !== "none" &&
                    window.getComputedStyle(bottomNav).display !== "none";

    // Acha o container principal
    var main = document.querySelector(
      ".page-container, .main-content, main"
    );

    if (main && isVisible) {
      main.style.paddingBottom = "80px";
    } else if (main && !isVisible) {
      main.style.paddingBottom = "";
    }
  }

  // Observa mudanças na bottom nav
  var navObserver = new MutationObserver(adjustContentPadding);
  var bottomNav = document.getElementById("mobile-nav");
  if (bottomNav) {
    navObserver.observe(bottomNav, {
      attributes: true,
      attributeFilter: ["style", "class"]
    });
  }

  console.log("[MOBILE] Fixes carregados!");

})();