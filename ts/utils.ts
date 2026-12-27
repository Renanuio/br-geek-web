// ═══════════════════════════════════════════
//  BR-GEEK — utils (TypeScript)
//  Convertido automaticamente de utils.js
// ═══════════════════════════════════════════
// Utils implementation (declared in global.d.ts)

// ═══════════════════════════════════════════
//  BR-GEEK — UTILS
// ═══════════════════════════════════════════

// @ts-check
const Utils: Record<string, any> = {
  // Formatação
  formatCount(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return String(n);
  },

  timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Agora";
    if (mins < 60) return `${mins}min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  // Placeholder images
  getPlaceholder(seed = "") {
    return `assets/images/placeholder.svg`;
  },

  safeImage(url) {
    const fallback = "assets/images/placeholder.svg";
    if (!url) return fallback;
    if (url.startsWith("file://") || url.startsWith("blob:")) return fallback;
    if (url.length < 10) return fallback;
    return url;
  },

  // Sanitize HTML
  escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  },

  // Debounce
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  // Throttle
  throttle(fn, delay = 100) {
    let last = 0;
    return (...args) => {
      const now = Date.now();
      if (now - last >= delay) {
        last = now;
        fn(...args);
      }
    };
  },

  // Generate unique ID
  uid() {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  },
};