// ═══════════════════════════════════════════
//  BR-GEEK — animations (TypeScript)
//  Convertido automaticamente de animations.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — ANIMATIONS
// ═══════════════════════════════════════════

// @ts-check
const Animations: Record<string, any> = {
  // Scroll reveal observer
  revealObserver: null,

  init() {
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );
  },

  reveal() {
    document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
      this.revealObserver?.observe(el);
    });
  },

  // Counter animation
  animateCounter(element, target, duration = 1000) {
    if (!element) return; // ← ADICIONE ESTA LINHA

    let start = 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
  // Parallax effect
  initParallax() {
    window.addEventListener("scroll", () => {
      const scrolled = window.pageYOffset;
      document.querySelectorAll(".parallax").forEach((el) => {
        const speed = el.dataset.speed || 0.5;
        (el as HTMLElement).style.transform = `translateY(${scrolled * speed}px)`;
      });
    });
  },

  // Magnetic hover (for buttons)
  initMagnetic() {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        (el as HTMLElement).style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      el.addEventListener("mouseleave", () => {
        (el as HTMLElement).style.transform = "translate(0, 0)";
      });
    });
  },
};