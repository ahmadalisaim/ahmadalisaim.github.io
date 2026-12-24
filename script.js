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
          card.classList.remove('filter-enter');
          void card.offsetWidth;
          card.classList.add('filter-enter');
          return;
        }
        const categories = (card.getAttribute('data-categories') || '').split(/\s+/);
        const match = categories.includes(filter);
        card.classList.toggle('hidden', !match);
        if (match) {
          card.classList.remove('filter-enter');
          void card.offsetWidth;
          card.classList.add('filter-enter');
        }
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

  // Staggered Reveal on Scroll
  const revealEls = document.querySelectorAll('.reveal');
  const staggerGroups = document.querySelectorAll('.timeline, .projects-grid, .skills-grid, .edu-grid, .metrics-bar');
  staggerGroups.forEach(function (group) {
    group.querySelectorAll(':scope > .reveal').forEach(function (item, idx) {
      item.style.setProperty('--reveal-delay', Math.min(idx * 75, 360) + 'ms');
    });
  });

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

  // Scroll Progress Bar & Sticky Header Elevation
  const progressBar = document.getElementById('scroll-progress');
  const siteHeader = document.querySelector('.site-header');
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) + '%';
    }
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 16);
    }
  }
  window.addEventListener('scroll', function () {
    window.requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  // Subtle Typewriter Cycle in Hero Role
  const typedEl = document.getElementById('typed-role');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typedEl && !reducedMotion) {
    const words = (typedEl.getAttribute('data-words') || '').split(',').filter(Boolean);
    if (words.length > 1) {
      let wordIdx = 0;
      let charIdx = words[0].length;
      let deleting = true;

      function tickType() {
        const word = words[wordIdx];
        if (deleting) {
          charIdx--;
          typedEl.textContent = word.slice(0, charIdx);
          if (charIdx <= 0) {
            deleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            setTimeout(tickType, 320);
            return;
          }
          setTimeout(tickType, 38);
        } else {
          charIdx++;
          typedEl.textContent = word.slice(0, charIdx);
          if (charIdx >= word.length) {
            deleting = true;
            setTimeout(tickType, 2200);
            return;
          }
          setTimeout(tickType, 68);
        }
      }
      setTimeout(tickType, 2200);
    }
  }

  // Animated Metric Count-Up
  const metricValues = document.querySelectorAll('.metric-value[data-count]');
  if (metricValues.length && 'IntersectionObserver' in window && !reducedMotion) {
    const countObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1100;
        const start = performance.now();

        function step(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const val = Math.round(target * eased);
          el.textContent = val.toLocaleString() + suffix;
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        }
        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    }, { threshold: 0.4 });

    metricValues.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  // Interactive Cursor Spotlight & Subtle 3D Tilt on Cards
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsHover && !reducedMotion) {
    const interactiveCards = document.querySelectorAll('.card');
    interactiveCards.forEach(function (card) {
      const canTilt = card.classList.contains('project-card') || card.classList.contains('skill-card') || card.classList.contains('edu-card');

      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');

        if (canTilt) {
          const rx = ((y - rect.height / 2) / (rect.height / 2)) * -3;
          const ry = ((x - rect.width / 2) / (rect.width / 2)) * 3;
          card.classList.add('tilt-active');
          card.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-3px)';
        }
      });

      card.addEventListener('mouseleave', function () {
        if (canTilt) {
          card.style.transform = '';
          card.classList.remove('tilt-active');
        }
      });
    });
  }

  // Custom Cursor, Ambient Page Spotlight & Click Effects (desktop fine pointers)
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const pageSpotlight = document.getElementById('page-spotlight');

  if (supportsHover && !reducedMotion && cursorDot && cursorRing) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    document.body.classList.add('custom-cursor-enabled');

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';

      if (pageSpotlight) {
        pageSpotlight.style.setProperty('--page-x', mouseX + 'px');
        pageSpotlight.style.setProperty('--page-y', mouseY + 'px');
      }

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      visible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);

    // Expand ring on interactive elements
    const interactiveSelector = 'a, button, .card, .tag, .filter-btn, .carousel-btn, .carousel-dot';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove('hovering');
      }
    });

    // Click press + ripple + micro-spark burst
    window.addEventListener('mousedown', function () {
      cursorRing.classList.add('clicking');
    });
    window.addEventListener('mouseup', function () {
      cursorRing.classList.remove('clicking');
    });

    window.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      ripple.className = 'click-ripple';
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      document.body.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 600);

      const sparkCount = 6;
      for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('span');
        spark.className = 'click-spark';
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() * 0.4 - 0.2);
        const dist = 24 + Math.random() * 18;
        spark.style.left = e.clientX + 'px';
        spark.style.top = e.clientY + 'px';
        spark.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
        spark.style.setProperty('--dy', (Math.sin(angle) * dist).toFixed(1) + 'px');
        document.body.appendChild(spark);
        setTimeout(function () { spark.remove(); }, 600);
      }
    });

    // Subtle Magnetic Pull on Primary Buttons
    document.querySelectorAll('.btn, .carousel-btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        btn.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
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

  // Accent Color Switcher
  const accentToggle = document.getElementById('accent-toggle');
  const accentMenu = document.getElementById('accent-menu');
  const accentSwatches = document.querySelectorAll('.accent-swatch');

  function setAccent(val) {
    document.documentElement.setAttribute('data-accent', val);
    localStorage.setItem('accent', val);
    accentSwatches.forEach(function (sw) {
      sw.classList.toggle('active', sw.getAttribute('data-accent-val') === val);
    });
  }

  setAccent(localStorage.getItem('accent') || 'teal');

  if (accentToggle && accentMenu) {
    accentToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const open = accentMenu.classList.toggle('open');
      accentToggle.setAttribute('aria-expanded', String(open));
    });

    accentSwatches.forEach(function (sw) {
      sw.addEventListener('click', function () {
        setAccent(sw.getAttribute('data-accent-val'));
        accentMenu.classList.remove('open');
        accentToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (e) {
      if (!accentMenu.contains(e.target) && e.target !== accentToggle) {
        accentMenu.classList.remove('open');
        accentToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Interactive Contact Form (mailto fallback + optional Formspree/Web3Forms endpoint)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const nameInput = document.getElementById('cf-name');
    const emailInput = document.getElementById('cf-email');
    const msgInput = document.getElementById('cf-message');
    const nameErr = document.getElementById('cf-name-error');
    const emailErr = document.getElementById('cf-email-error');
    const msgErr = document.getElementById('cf-message-error');
    const statusEl = document.getElementById('cf-status');
    const submitBtn = document.getElementById('cf-submit');

    function validateField(input, errEl, checkFn, message) {
      const ok = checkFn(input.value.trim());
      input.classList.toggle('invalid', !ok);
      errEl.textContent = ok ? '' : message;
      return ok;
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.className = 'form-status';
      statusEl.textContent = '';

      const vName = validateField(nameInput, nameErr, function (v) { return v.length >= 2; }, 'Please enter your name.');
      const vEmail = validateField(emailInput, emailErr, function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Please enter a valid email address.');
      const vMsg = validateField(msgInput, msgErr, function (v) { return v.length >= 10; }, 'Please write at least 10 characters.');

      if (!vName || !vEmail || !vMsg) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = msgInput.value.trim();
      const endpoint = (contactForm.getAttribute('data-form-endpoint') || '').trim();

      if (endpoint) {
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'Sending...';
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name: name, email: email, message: message })
        })
          .then(function (res) {
            if (!res.ok) throw new Error('Request failed');
            statusEl.className = 'form-status success';
            statusEl.textContent = 'Thanks ' + name + '! Your message has been sent.';
            contactForm.reset();
          })
          .catch(function () {
            statusEl.className = 'form-status error';
            statusEl.textContent = 'Could not send right now. Please email ahmadalisaim@outlook.com directly.';
          })
          .finally(function () {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = 'Send Message';
          });
        return;
      }

      // Zero-backend mailto draft + copy helper
      const subject = encodeURIComponent('Portfolio Inquiry from ' + name);
      const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
      window.location.href = 'mailto:ahmadalisaim@outlook.com?subject=' + subject + '&body=' + body;

      const formatted = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      statusEl.className = 'form-status success';
      statusEl.innerHTML = 'Opening your email app with a ready draft to <strong>ahmadalisaim@outlook.com</strong>.<br/><button type="button" class="copy-btn form-copy-msg">Copy message</button>';
      const copyMsgBtn = statusEl.querySelector('.form-copy-msg');
      if (copyMsgBtn) {
        copyMsgBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(formatted).catch(function () { fallbackCopy(formatted); });
          } else {
            fallbackCopy(formatted);
          }
          copyMsgBtn.textContent = 'Message copied!';
          copyMsgBtn.classList.add('copied');
        });
      }
    });
  }

  // Command Palette (Ctrl+K / Cmd+K)
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdTrigger = document.getElementById('cmd-trigger');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');

  if (cmdBackdrop && cmdInput && cmdList) {
    let selectedIndex = 0;
    let filteredCommands = [];

    const commands = [
      { group: 'Navigate', label: 'About / Hero', hint: '#about', action: function () { document.getElementById('about').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Work Experience', hint: '#experience', action: function () { document.getElementById('experience').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Featured Projects', hint: '#projects', action: function () { document.getElementById('projects').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Skills', hint: '#skills', action: function () { document.getElementById('skills').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Education & Certifications', hint: '#education', action: function () { document.getElementById('education').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Recommendations', hint: '#recommendations', action: function () { document.getElementById('recommendations').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Navigate', label: 'Contact Form', hint: '#contact', action: function () { document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); } },
      { group: 'Projects', label: 'Filter: All Projects', hint: 'show all', action: function () { jumpAndFilter('all'); } },
      { group: 'Projects', label: 'Filter: GitHub Repos', hint: 'github', action: function () { jumpAndFilter('github'); } },
      { group: 'Projects', label: 'Filter: Web & API', hint: 'web-api', action: function () { jumpAndFilter('web-api'); } },
      { group: 'Projects', label: 'Filter: ML & Mobile', hint: 'ml-mobile', action: function () { jumpAndFilter('ml-mobile'); } },
      { group: 'Theme & Accent', label: 'Toggle Light / Dark Mode', hint: 'theme', action: function () { if (themeToggle) themeToggle.click(); } },
      { group: 'Theme & Accent', label: 'Accent: Teal', hint: 'default', action: function () { setAccent('teal'); } },
      { group: 'Theme & Accent', label: 'Accent: Blue', hint: 'color', action: function () { setAccent('blue'); } },
      { group: 'Theme & Accent', label: 'Accent: Emerald', hint: 'color', action: function () { setAccent('emerald'); } },
      { group: 'Theme & Accent', label: 'Accent: Amber', hint: 'color', action: function () { setAccent('amber'); } },
      { group: 'Actions & Links', label: 'Copy Email Address', hint: 'ahmadalisaim@outlook.com', action: function () { if (copyBtn) copyBtn.click(); else fallbackCopy('ahmadalisaim@outlook.com'); } },
      { group: 'Actions & Links', label: 'Scroll to Top', hint: 'top', action: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { group: 'Actions & Links', label: 'Open GitHub Profile', hint: 'external', action: function () { window.open('https://github.com/ahmadalisaim', '_blank', 'noopener,noreferrer'); } },
      { group: 'Actions & Links', label: 'Open LinkedIn Profile', hint: 'external', action: function () { window.open('https://www.linkedin.com/in/ahmadalisaim/', '_blank', 'noopener,noreferrer'); } },
      { group: 'Actions & Links', label: 'Siemens Hall of Thanks', hint: 'external', action: function () { window.open('https://new.siemens.com/global/en/products/services/cert/hall-of-thanks.html', '_blank', 'noopener,noreferrer'); } }
    ];

    function jumpAndFilter(filter) {
      document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
      const targetBtn = document.querySelector('.filter-btn[data-filter="' + filter + '"]');
      if (targetBtn) targetBtn.click();
    }

    function renderCommands(query) {
      const q = (query || '').trim().toLowerCase();
      filteredCommands = commands.filter(function (cmd) {
        return !q || cmd.label.toLowerCase().includes(q) || cmd.group.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q);
      });
      selectedIndex = 0;
      cmdList.innerHTML = '';

      if (!filteredCommands.length) {
        cmdList.innerHTML = '<div class="cmd-empty">No commands match "' + q.replace(/[<>&"]/g, '') + '"</div>';
        return;
      }

      let lastGroup = '';
      filteredCommands.forEach(function (cmd, idx) {
        if (cmd.group !== lastGroup) {
          lastGroup = cmd.group;
          const groupEl = document.createElement('div');
          groupEl.className = 'cmd-group-label';
          groupEl.textContent = lastGroup;
          cmdList.appendChild(groupEl);
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmd-item' + (idx === selectedIndex ? ' selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('data-idx', String(idx));
        btn.innerHTML = '<span>' + cmd.label + '</span><span class="cmd-item-hint">' + cmd.hint + '</span>';
        btn.addEventListener('click', function () {
          closePalette();
          cmd.action();
        });
        btn.addEventListener('mouseenter', function () {
          selectedIndex = idx;
          updateSelected();
        });
        cmdList.appendChild(btn);
      });
    }

    function updateSelected() {
      const items = cmdList.querySelectorAll('.cmd-item');
      items.forEach(function (el, idx) {
        const active = idx === selectedIndex;
        el.classList.toggle('selected', active);
        if (active) el.scrollIntoView({ block: 'nearest' });
      });
    }

    function openPalette() {
      cmdBackdrop.hidden = false;
      cmdInput.value = '';
      renderCommands('');
      setTimeout(function () { cmdInput.focus(); }, 20);
    }

    function closePalette() {
      cmdBackdrop.hidden = true;
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);

    cmdBackdrop.addEventListener('click', function (e) {
      if (e.target === cmdBackdrop) closePalette();
    });

    cmdInput.addEventListener('input', function () {
      renderCommands(cmdInput.value);
    });

    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIndex = (selectedIndex + 1) % filteredCommands.length;
          updateSelected();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
          updateSelected();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          const action = filteredCommands[selectedIndex].action;
          closePalette();
          action();
        }
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });

    window.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdBackdrop.hidden) openPalette();
        else closePalette();
      } else if (e.key === 'Escape' && !cmdBackdrop.hidden) {
        closePalette();
      }
    });
  }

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
