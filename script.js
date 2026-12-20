(function () {
  'use strict';

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // Mobile Menu Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // Project Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = btn.getAttribute('data-filter');

      filterButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach(function (card) {
        if (filter === 'all') {
          card.classList.remove('hidden');
          return;
        }
        const categories = (card.getAttribute('data-categories') || '').split(/\s+/);
        card.classList.toggle('hidden', !categories.includes(filter));
      });
    });
  });

  // Scroll-spy Active Nav Link
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-link');
  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navItems.forEach(function (link) {
              link.classList.toggle('active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // Reveal on Scroll
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // Recommendations Carousel
  const recTrack = document.getElementById('rec-track');
  const recPrev = document.getElementById('rec-prev');
  const recNext = document.getElementById('rec-next');
  const recDotsContainer = document.getElementById('rec-dots');

  if (recTrack && recPrev && recNext && recDotsContainer) {
    const cards = Array.from(recTrack.querySelectorAll('.rec-card'));
    let autoplayTimer = null;

    function getStep() {
      if (!cards.length) return recTrack.clientWidth;
      const gap = parseFloat(getComputedStyle(recTrack).gap) || 20;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function getMaxIndex() {
      const step = getStep();
      if (step <= 0) return 0;
      const maxScroll = Math.max(0, recTrack.scrollWidth - recTrack.clientWidth);
      return Math.round(maxScroll / step);
    }

    function getCurrentIndex() {
      const step = getStep();
      if (step <= 0) return 0;
      return Math.min(getMaxIndex(), Math.max(0, Math.round(recTrack.scrollLeft / step)));
    }

    function goToIndex(idx) {
      const maxIdx = getMaxIndex();
      const clamped = Math.max(0, Math.min(maxIdx, idx));
      recTrack.scrollTo({ left: clamped * getStep(), behavior: 'smooth' });
    }

    function buildDots() {
      const count = getMaxIndex() + 1;
      recDotsContainer.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', function () {
          goToIndex(i);
        });
        recDotsContainer.appendChild(dot);
      }
      updateControls();
    }

    function updateControls() {
      const idx = getCurrentIndex();
      const maxIdx = getMaxIndex();
      recPrev.disabled = idx <= 0;
      recNext.disabled = idx >= maxIdx;

      const dots = recDotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach(function (dot, i) {
        const active = i === idx;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    recPrev.addEventListener('click', function () {
      goToIndex(getCurrentIndex() - 1);
    });

    recNext.addEventListener('click', function () {
      goToIndex(getCurrentIndex() + 1);
    });

    recTrack.addEventListener('scroll', function () {
      window.requestAnimationFrame(updateControls);
    }, { passive: true });

    recTrack.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToIndex(getCurrentIndex() + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToIndex(getCurrentIndex() - 1);
      }
    });

    window.addEventListener('resize', buildDots);

    function startAutoplay() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stopAutoplay();
      autoplayTimer = setInterval(function () {
        const idx = getCurrentIndex();
        const maxIdx = getMaxIndex();
        goToIndex(idx >= maxIdx ? 0 : idx + 1);
      }, 6000);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    recTrack.addEventListener('mouseenter', stopAutoplay);
    recTrack.addEventListener('mouseleave', startAutoplay);
    recTrack.addEventListener('focusin', stopAutoplay);
    recTrack.addEventListener('focusout', startAutoplay);

    buildDots();
    startAutoplay();
  }

  // Scroll to top cleanly (handles sticky header reliably)
  document.querySelectorAll('.back-to-top, .brand').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (history.replaceState) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  // Copy Email Button
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.getAttribute('data-email');
      if (!email) return;

      const showCopied = function () {
        copyBtn.textContent = 'Copied!';
        copyBtn.classList.add('copied');
        setTimeout(function () {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('copied');
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          fallbackCopy(email);
          showCopied();
        });
      } else {
        fallbackCopy(email);
        showCopied();
      }
    });
  }

  function fallbackCopy(text) {
    const input = document.createElement('input');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
    } catch (e) {
      // Ignore copy fallback error
    }
    document.body.removeChild(input);
  }
})();
