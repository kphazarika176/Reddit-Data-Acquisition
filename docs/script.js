/* =========================================================
   GitHub Page interactivity
   - Scroll progress bar
   - Reveal-on-scroll (IntersectionObserver)
   - Sticky nav active-link tracking
   - Code tabs
   - Copy-to-clipboard buttons
   - Mermaid + Highlight.js initialization
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('progressBar');
  function updateProgress() {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
    if (progressBar) {
      progressBar.style.width = Math.max(0, Math.min(1, scrolled)) * 100 + '%';
    }
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  let revealObserver;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Active section -> sticky nav ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionById = new Map();
  sections.forEach((s) => sectionById.set(s.id, s));

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    let currentId = null;
    for (const sec of sections) {
      if (sec.offsetTop <= scrollY) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const id = href.startsWith('#') ? href.slice(1) : '';
      if (id && id === currentId) link.classList.add('is-active');
      else                        link.classList.remove('is-active');
    });
  }

  /* ---------- Code tabs ---------- */
  function setupTabs() {
    const tabButtons = document.querySelectorAll('.code-tabs .tab');
    const tabPanels  = document.querySelectorAll('.tab-panel');

    function activate(id) {
      tabButtons.forEach((b) => {
        const isActive = b.dataset.tab === id;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      tabPanels.forEach((p) => {
        const isActive = p.id === id;
        p.classList.toggle('is-active', isActive);
        p.hidden = !isActive;
      });
    }

    tabButtons.forEach((b) => {
      b.addEventListener('click', () => activate(b.dataset.tab));
    });
  }

  /* ---------- Copy buttons ---------- */
  function setupCopyButtons() {
    const buttons = document.querySelectorAll('.copy-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = btn.dataset.copy;
        const codeEl = targetId ? document.getElementById(targetId) : null;
        if (!codeEl) return;
        const text = codeEl.innerText;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          const originalHTML = btn.innerHTML;
          btn.classList.add('is-copied');
          btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Copied!</span>';
          setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.innerHTML = originalHTML;
          }, 1800);
        } catch (e) {
          console.error('Copy failed:', e);
        }
      });
    });
  }

  /* ---------- Mermaid + HLJS init ---------- */
  function initSyntaxAndDiagrams() {
    if (window.hljs) {
      try { hljs.highlightAll(); } catch (e) { console.warn('hljs failed', e); }
    }
    if (window.mermaid) {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          securityLevel: 'loose',
          fontFamily: "'Lora', Georgia, serif",
          themeVariables: {
            primaryColor:   '#1d2a35',
            primaryTextColor: '#fff8e7',
            primaryBorderColor: '#ff9933',
            lineColor:      '#14b8a6',
            secondaryColor: '#0f2624',
            tertiaryColor:  '#2a1f11',
            background:     'transparent',
            mainBkg:        '#1d2a35',
            nodeBorder:     '#ff9933',
            clusterBkg:     '#111821',
            clusterBorder:  '#2d3e4d',
            titleColor:     '#ffb971',
            edgeLabelBackground: '#111821'
          },
          flowchart: { curve: 'basis', htmlLabels: true }
        });
        mermaid.run({ querySelector: 'pre.mermaid' });
      } catch (e) {
        console.warn('Mermaid init failed', e);
      }
    }
  }

  /* ---------- Scroll handler (throttled via rAF) ---------- */
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgress();
        updateActiveNav();
        ticking = false;
      });
      ticking = true;
    }
  }

  /* ---------- Boot ---------- */
  function boot() {
    updateProgress();
    updateActiveNav();
    setupTabs();
    setupCopyButtons();
    initSyntaxAndDiagrams();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
