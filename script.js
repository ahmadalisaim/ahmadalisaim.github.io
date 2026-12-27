(function () {
  'use strict';

  // Toast Notification System
  const toastContainer = document.getElementById('toast-container');
  function showToast(message) {
    if (!toastContainer || !message) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<span class="toast-dot" aria-hidden="true"></span><span></span>';
    toast.querySelector('span:last-child').textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(function () {
      toast.classList.add('leaving');
      setTimeout(function () { toast.remove(); }, 240);
    }, 3000);
  }

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      showToast('Switched to ' + (next === 'dark' ? 'Dark' : 'Light') + ' mode');
    });
  }

  // Live Utrecht Clock in Avatar Status Card
  const clockEl = document.getElementById('utrecht-clock');
  if (clockEl) {
    function updateClock() {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Amsterdam',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short'
        }).format(now);
        clockEl.textContent = formatted;
      } catch (e) {
        clockEl.textContent = 'CET';
      }
    }
    updateClock();
    setInterval(updateClock, 30000);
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

  // Interactive Cursor Spotlight & Subtle 3D Tilt on Cards (rAF-throttled)
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsHover && !reducedMotion) {
    const interactiveCards = document.querySelectorAll('.card');
    interactiveCards.forEach(function (card) {
      const canTilt = card.classList.contains('project-card') || card.classList.contains('skill-card') || card.classList.contains('edu-card');
      let cardRaf = null;
      let lastX = 0;
      let lastY = 0;

      card.addEventListener('pointermove', function (e) {
        lastX = e.clientX;
        lastY = e.clientY;
        if (cardRaf) return;
        cardRaf = requestAnimationFrame(function () {
          cardRaf = null;
          const rect = card.getBoundingClientRect();
          const x = lastX - rect.left;
          const y = lastY - rect.top;
          card.style.setProperty('--mouse-x', x.toFixed(1) + 'px');
          card.style.setProperty('--mouse-y', y.toFixed(1) + 'px');

          if (canTilt) {
            const rx = ((y - rect.height / 2) / (rect.height / 2)) * -3;
            const ry = ((x - rect.width / 2) / (rect.width / 2)) * 3;
            card.classList.add('tilt-active');
            card.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-3px)';
          }
        });
      }, { passive: true });

      card.addEventListener('pointerleave', function () {
        if (cardRaf) {
          cancelAnimationFrame(cardRaf);
          cardRaf = null;
        }
        if (canTilt) {
          card.style.transform = '';
          card.classList.remove('tilt-active');
        }
      });
    });
  }

  // Custom Cursor, Ambient Page Spotlight & Click Effects (GPU-composited)
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const pageSpotlight = document.getElementById('page-spotlight');

  if (supportsHover && !reducedMotion && cursorDot && cursorRing) {
    let mouseX = -9999;
    let mouseY = -9999;
    let ringX = -9999;
    let ringY = -9999;
    let ringScale = 1;
    let targetScale = 1;
    let isHovering = false;
    let isClicking = false;
    let visible = false;
    let dotRaf = null;

    document.body.classList.add('custom-cursor-enabled');

    function updateTargetScale() {
      if (isClicking) targetScale = 0.76;
      else if (isHovering) targetScale = 1.5;
      else targetScale = 1;
    }

    function applyInstantPosition() {
      dotRaf = null;
      const transform = 'translate3d(' + mouseX.toFixed(1) + 'px, ' + mouseY.toFixed(1) + 'px, 0) translate(-50%, -50%)';
      cursorDot.style.transform = transform;
      if (pageSpotlight) {
        pageSpotlight.style.transform = transform;
      }
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
        if (pageSpotlight) pageSpotlight.style.opacity = '1';
      }

      if (!dotRaf) {
        dotRaf = requestAnimationFrame(applyInstantPosition);
      }
    }, { passive: true });

    function hideCursor() {
      visible = false;
      isHovering = false;
      isClicking = false;
      updateTargetScale();
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
      cursorRing.classList.remove('hovering');
      if (pageSpotlight) pageSpotlight.style.opacity = '0';
    }

    document.documentElement.addEventListener('pointerleave', hideCursor);
    window.addEventListener('blur', hideCursor);

    function animateRing() {
      if (visible) {
        ringX += (mouseX - ringX) * 0.22;
        ringY += (mouseY - ringY) * 0.22;
        ringScale += (targetScale - ringScale) * 0.22;
        cursorRing.style.transform =
          'translate3d(' + ringX.toFixed(1) + 'px, ' + ringY.toFixed(1) + 'px, 0) translate(-50%, -50%) scale(' + ringScale.toFixed(3) + ')';
      }
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);

    // Smooth scale on interactive elements without layout reflow
    const interactiveSelector = 'a, button, .card, .tag, .filter-btn, .carousel-btn, .carousel-dot, .t-chip';
    document.addEventListener('pointerover', function (e) {
      if (e.target.closest && e.target.closest(interactiveSelector)) {
        isHovering = true;
        cursorRing.classList.add('hovering');
        updateTargetScale();
      }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      const leaving = e.target.closest && e.target.closest(interactiveSelector);
      if (leaving && (!e.relatedTarget || !e.relatedTarget.closest || e.relatedTarget.closest(interactiveSelector) !== leaving)) {
        isHovering = false;
        cursorRing.classList.remove('hovering');
        updateTargetScale();
      }
    }, { passive: true });

    // Click press + ripple + micro-spark burst
    window.addEventListener('pointerdown', function () {
      isClicking = true;
      updateTargetScale();
    }, { passive: true });
    window.addEventListener('pointerup', function () {
      isClicking = false;
      updateTargetScale();
    }, { passive: true });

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
      btn.addEventListener('pointermove', function (e) {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = '';
      });
    });
  }

  // Hero Interactive Network/Node Mesh Canvas
  const heroCanvas = document.getElementById('hero-canvas');
  if (heroCanvas && !reducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = document.getElementById('about');
    let width = 0;
    let height = 0;
    let nodes = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let rafId = null;

    function getAccentRgb() {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      if (!match) return '15, 118, 110';
      return parseInt(match[1], 16) + ', ' + parseInt(match[2], 16) + ', ' + parseInt(match[3], 16);
    }

    function initCanvas() {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 24 : 44;
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          r: 1.5 + Math.random() * 1.4
        });
      }
    }

    function drawMesh() {
      if (document.hidden) {
        rafId = requestAnimationFrame(drawMesh);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const rgb = getAccentRgb();
      const maxDist = 135;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ', 0.42)';
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(' + rgb + ', ' + ((1 - d / maxDist) * 0.22).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pd < 165) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = 'rgba(' + rgb + ', ' + ((1 - pd / 165) * 0.38).toFixed(3) + ')';
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(drawMesh);
    }

    if (heroSection) {
      heroSection.addEventListener('mousemove', function (e) {
        const rect = heroSection.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });
      heroSection.addEventListener('mouseleave', function () {
        pointer.active = false;
      });
    }

    window.addEventListener('resize', initCanvas);
    initCanvas();
    if (!rafId) rafId = requestAnimationFrame(drawMesh);
  }

  // Scroll-Drawn Experience Timeline
  const expTimeline = document.getElementById('experience-timeline');
  const timelineProgress = document.getElementById('timeline-progress');
  const timelineItems = expTimeline ? Array.from(expTimeline.querySelectorAll('.timeline-item')) : [];

  if (expTimeline && timelineProgress && timelineItems.length) {
    function updateTimelineProgress() {
      const rect = expTimeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.62;
      const total = Math.max(1, rect.height - 20);
      const filled = Math.min(total, Math.max(0, triggerY - rect.top));
      const pct = (filled / total) * 100;
      timelineProgress.style.height = pct.toFixed(1) + '%';

      timelineItems.forEach(function (item) {
        const itemRect = item.getBoundingClientRect();
        item.classList.toggle('reached', itemRect.top + 32 <= triggerY);
      });
    }
    window.addEventListener('scroll', function () {
      window.requestAnimationFrame(updateTimelineProgress);
    }, { passive: true });
    window.addEventListener('resize', updateTimelineProgress);
    updateTimelineProgress();
  }

  // Interactive Mini-Terminal Widget
  const terminalWidget = document.getElementById('terminal');
  const terminalToggle = document.getElementById('terminal-toggle');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input');

  if (terminalWidget && terminalOutput && terminalForm && terminalInput) {
    const history = [];
    let historyIdx = -1;
    const validCommands = ['help', 'whoami', 'skills', 'experience', 'projects', 'contact', 'theme', 'accent', 'ping', 'date', 'clear'];

    if (terminalToggle) {
      terminalToggle.addEventListener('click', function () {
        const collapsed = terminalWidget.classList.toggle('collapsed');
        terminalToggle.textContent = collapsed ? 'Expand' : 'Minimize';
        terminalToggle.setAttribute('aria-expanded', String(!collapsed));
      });
    }

    function appendTerminalLine(html) {
      const line = document.createElement('div');
      line.className = 't-line';
      line.innerHTML = html;
      terminalOutput.appendChild(line);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }

    function runTerminalCommand(raw) {
      const trimmed = (raw || '').trim();
      if (!trimmed) return;
      history.unshift(trimmed);
      historyIdx = -1;

      const safeRaw = trimmed.replace(/[<>&"]/g, '');
      appendTerminalLine('<span class="t-accent">ahmad@utrecht:~$</span> <span class="t-cmd">' + safeRaw + '</span>');

      const parts = trimmed.toLowerCase().split(/\s+/);
      const cmd = parts[0];
      const arg = parts[1];

      switch (cmd) {
        case 'help':
          appendTerminalLine('Available commands: <span class="t-cmd">whoami</span>, <span class="t-cmd">skills</span>, <span class="t-cmd">experience</span>, <span class="t-cmd">projects</span>, <span class="t-cmd">contact</span>, <span class="t-cmd">theme</span>, <span class="t-cmd">accent &lt;teal|blue|emerald|amber&gt;</span>, <span class="t-cmd">ping</span>, <span class="t-cmd">date</span>, <span class="t-cmd">clear</span>');
          break;
        case 'whoami':
          appendTerminalLine('<span class="t-accent">Ahmad Ali Saim</span> — Technical Support Engineer @ Gomocha (Utrecht, NL).\n6+ yrs in SaaS support, SQL/PostgreSQL/MSSQL, REST APIs, and full-stack web dev.');
          break;
        case 'skills':
          appendTerminalLine('Core stack: <span class="t-accent">SQL</span> (PostgreSQL, MSSQL, MySQL), <span class="t-accent">REST/Swagger APIs</span>, <span class="t-accent">JavaScript/Node.js</span>, Python, PHP, WordPress, Zoho Desk, Jira, Graylog, Zabbix.');
          break;
        case 'experience':
          appendTerminalLine('• Technical Support Engineer @ Gomocha (2023 – Present)\n• Technical Services & HTML Support Manager @ dEngage (2020 – 2024)\n• Web Developer & Support Engineer @ Tech Demons (2020)\n• Freelance Web Dev & Support @ Fiverr Level 2 (2018 – Present, 400+ 5★)');
          break;
        case 'projects':
          appendTerminalLine('• <span class="t-accent">Distraction Control</span> — Chrome MV3 extension (click-to-hide & auto-hide)\n• <span class="t-accent">Hotels Data Scraper</span> — Python CSV/XLSX scraper\n• <span class="t-accent">Weather Forecast App</span> — Vanilla JS live forecast\n• <span class="t-accent">Crypto News API</span> — Node.js + Cheerio REST API\n• <span class="t-accent">Smart Eye Care System</span> — Android + ML diagnosis FYP');
          break;
        case 'contact':
          appendTerminalLine('Email: <span class="t-accent">ahmadalisaim@outlook.com</span> · Location: Utrecht, Netherlands\nGitHub: github.com/ahmadalisaim · LinkedIn: linkedin.com/in/ahmadalisaim');
          break;
        case 'theme':
          if (themeToggle) themeToggle.click();
          appendTerminalLine('Toggled theme to <span class="t-accent">' + document.documentElement.getAttribute('data-theme') + '</span>.');
          break;
        case 'accent':
          if (['teal', 'blue', 'emerald', 'amber'].includes(arg)) {
            setAccent(arg, true);
            appendTerminalLine('Accent palette set to <span class="t-accent">' + arg + '</span>.');
          } else {
            appendTerminalLine('Usage: <span class="t-cmd">accent teal | blue | emerald | amber</span>');
          }
          break;
        case 'ping':
          appendTerminalLine('PONG from utrecht.nl (status: 200 OK · latency: 14ms · open to connect)');
          break;
        case 'date':
          appendTerminalLine('Utrecht local time: <span class="t-accent">' + (clockEl ? clockEl.textContent : new Date().toLocaleTimeString()) + '</span>');
          break;
        case 'clear':
          terminalOutput.innerHTML = '';
          break;
        default:
          appendTerminalLine('<span class="t-muted">Command not found:</span> ' + safeRaw + '. Type <span class="t-cmd">help</span> to see available commands.');
      }
    }

    terminalForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runTerminalCommand(terminalInput.value);
      terminalInput.value = '';
    });

    terminalInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && history.length) {
        e.preventDefault();
        historyIdx = Math.min(history.length - 1, historyIdx + 1);
        terminalInput.value = history[historyIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        historyIdx = Math.max(-1, historyIdx - 1);
        terminalInput.value = historyIdx === -1 ? '' : history[historyIdx];
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const val = terminalInput.value.trim().toLowerCase();
        const match = validCommands.find(function (c) { return c.startsWith(val); });
        if (match) terminalInput.value = match;
      }
    });

    terminalWidget.querySelectorAll('.t-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        runTerminalCommand(chip.getAttribute('data-cmd'));
      });
    });
  }

  // Live GitHub Stats & Language Bar (cached 1hr in localStorage)
  (function loadGitHubStats() {
    const publicEl = document.getElementById('gh-public-repos');
    const ownEl = document.getElementById('gh-own-repos');
    const lastPushEl = document.getElementById('gh-last-push');
    const langBarEl = document.getElementById('gh-lang-bar');
    const langLegendEl = document.getElementById('gh-lang-legend');
    const livePillEl = document.getElementById('gh-live-pill');

    if (!publicEl || !langBarEl) return;

    const langColors = {
      JavaScript: '#f1e05a',
      HTML: '#e34c26',
      Python: '#3572A5',
      CSS: '#563d7c',
      Java: '#b07219',
      PHP: '#4F5D95',
      Rust: '#dea584',
      TypeScript: '#3178c6'
    };

    function formatRelativeDate(iso) {
      if (!iso) return 'Recent';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return 'Recent';
      return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    function applyData(data) {
      if (!data || !data.user || !Array.isArray(data.repos)) return;
      const ownRepos = data.repos.filter(function (r) { return !r.fork; });
      publicEl.textContent = String(data.user.public_repos || data.repos.length);
      if (ownEl) ownEl.textContent = String(ownRepos.length);

      const sortedByPush = ownRepos.slice().sort(function (a, b) {
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      });
      if (lastPushEl && sortedByPush[0]) {
        lastPushEl.textContent = formatRelativeDate(sortedByPush[0].pushed_at);
      }

      // Update per-repo meta chips on project cards
      data.repos.forEach(function (repo) {
        const chip = document.querySelector('[data-repo-meta="' + repo.name + '"]');
        if (chip) {
          const parts = [];
          if (repo.stargazers_count > 0) parts.push('★ ' + repo.stargazers_count);
          if (repo.pushed_at) parts.push(formatRelativeDate(repo.pushed_at));
          chip.textContent = parts.join(' · ');
        }
      });

      // Language distribution across non-fork repos
      const counts = {};
      let total = 0;
      ownRepos.forEach(function (r) {
        if (r.language) {
          counts[r.language] = (counts[r.language] || 0) + 1;
          total++;
        }
      });

      if (total > 0) {
        const sortedLangs = Object.keys(counts)
          .map(function (k) { return { name: k, pct: Math.round((counts[k] / total) * 100) }; })
          .sort(function (a, b) { return b.pct - a.pct; })
          .slice(0, 5);

        langBarEl.innerHTML = '';
        langLegendEl.innerHTML = '';
        sortedLangs.forEach(function (lang) {
          const color = langColors[lang.name] || '#2dd4bf';
          const barSeg = document.createElement('span');
          barSeg.style.width = Math.max(lang.pct, 6) + '%';
          barSeg.style.background = color;
          barSeg.title = lang.name + ' (' + lang.pct + '%)';
          langBarEl.appendChild(barSeg);

          const leg = document.createElement('span');
          leg.innerHTML = '<i style="background:' + color + '"></i>' + lang.name + ' ' + lang.pct + '%';
          langLegendEl.appendChild(leg);
        });
      }
      if (livePillEl) livePillEl.textContent = 'Synced';
    }

    const cacheKey = 'gh_stats_v1';
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.ts < 3600000) {
        applyData(cached.data);
        return;
      }
    } catch (e) {
      // Ignore cache read error
    }

    Promise.all([
      fetch('https://api.github.com/users/ahmadalisaim').then(function (r) { return r.ok ? r.json() : null; }),
      fetch('https://api.github.com/users/ahmadalisaim/repos?per_page=100').then(function (r) { return r.ok ? r.json() : null; })
    ])
      .then(function (results) {
        if (results[0] && Array.isArray(results[1])) {
          const payload = { user: results[0], repos: results[1] };
          applyData(payload);
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: payload }));
          } catch (e) {
            // Ignore storage quota error
          }
        }
      })
      .catch(function () {
        if (livePillEl) livePillEl.textContent = 'Snapshot';
      });
  })();

  // Project Detail Modal
  const pmBackdrop = document.getElementById('project-modal-backdrop');
  const pmClose = document.getElementById('pm-close');
  const pmBadge = document.getElementById('pm-badge');
  const pmPreview = document.getElementById('pm-preview');
  const pmTitle = document.getElementById('pm-title');
  const pmSummary = document.getElementById('pm-summary');
  const pmHighlights = document.getElementById('pm-highlights');
  const pmTags = document.getElementById('pm-tags');
  const pmActions = document.getElementById('pm-actions');

  const projectDetails = {
    'distraction-control': {
      badge: 'Featured Extension',
      title: 'Distraction Control',
      summary: 'A Manifest V3 Chrome extension inspired by iOS Safari\'s Hide Distracting Items feature. Click to dissolve annoying overlays or enable Auto-Hide for cookie banners, modals, chat widgets, and ad redirects.',
      highlights: [
        'Click-to-Hide Picker Mode with Shadow DOM isolation, Parent ↑ container expansion, Shift+Click instant hide, and particle dissolve animation.',
        'Auto-Hide Popups engine covering major cookie consent frameworks (OneTrust, Cookiebot, Quantcast, Didomi, Klaro) and chat widgets.',
        'Early document_start redirect guard blocking popunder/new-tab ad redirects and automatic scroll-lock recovery.',
        'Per-site CSS persistence across reloads with one-click Undo (Ctrl+Z) and selective restore.'
      ],
      tags: ['JavaScript', 'Chrome Manifest V3', 'Shadow DOM', 'CSS3', 'Service Workers'],
      live: 'https://ahmadalisaim.github.io/Distraction-Control/',
      github: 'https://github.com/ahmadalisaim/Distraction-Control'
    },
    'hotels-scraper': {
      badge: 'GitHub Repo',
      title: 'Hotels Data Scraper',
      summary: 'A lightweight Python web-scraping automation script that collects structured hotel listings and exports ready-to-analyze tabular data into CSV and Excel files.',
      highlights: [
        'Extracts structured hotel metadata (names, ratings, pricing, details) automatically via Python.',
        'Exports clean datasets into both hotels_list.csv and hotels_list.xlsx formats.',
        'Simple single-command execution designed for quick data collection workflows.'
      ],
      tags: ['Python', 'Web Scraping', 'CSV', 'Excel / XLSX'],
      github: 'https://github.com/ahmadalisaim/python-data-scrap'
    },
    'weather-app': {
      badge: 'Live Demo',
      title: 'Weather Forecast App',
      summary: 'Responsive browser weather application displaying live conditions and forecasts using vanilla JavaScript, semantic HTML5, and custom CSS3.',
      highlights: [
        'Fetches and renders live weather metrics in a clean, distraction-free UI.',
        'Zero-framework vanilla JavaScript architecture for fast page loads.',
        'Deployed live on Netlify with mobile-friendly responsive layout.'
      ],
      tags: ['JavaScript', 'HTML5', 'CSS3', 'Weather API', 'Netlify'],
      live: 'https://currentweatherforecast.netlify.app/',
      github: 'https://github.com/ahmadalisaim/weather-app'
    },
    'crypto-news-api': {
      badge: 'API Project',
      title: 'Crypto News API',
      summary: 'RESTful JSON API aggregating real-time Bitcoin and cryptocurrency news from multiple web publications into one consistent JSON feed.',
      highlights: [
        'Built with Node.js, Axios, and Cheerio for fast server-side HTML scraping and parsing.',
        'Normalizes multi-source crypto headlines and article URLs into clean JSON responses.',
        'Deployed on Heroku cloud hosting for external API consumption.'
      ],
      tags: ['Node.js', 'Axios', 'Cheerio', 'REST API', 'JSON', 'Heroku']
    },
    'smart-eye-care': {
      badge: 'Final Year Project',
      title: 'Smart Eye Care System',
      summary: 'Four-person university final-year project developing an Android application powered by supervised machine learning to help screen for five major eye conditions.',
      highlights: [
        'Targets Glaucoma, Cataracts, Diabetic Retinopathy, Leukocoria, and Retinoblastoma detection.',
        'Built modular Android navigation drawer architecture using Java activities.',
        'Combined supervised ML prediction workflows with a patient-friendly mobile interface.'
      ],
      tags: ['Android', 'Java', 'Supervised ML', 'Healthcare Tech'],
      github: 'https://github.com/ahmadalisaim/Navigation-drawer-FYP'
    },
    'ecommerce-platform': {
      badge: 'Full-Stack Web',
      title: 'E-Commerce Web Platform',
      summary: 'Full-stack online storefront built with PHP, HTML5, CSS3, and JavaScript, backed by a relational MySQL database hosted via XAMPP.',
      highlights: [
        'Implemented dynamic product catalog, cart interactions, and database-driven backend queries.',
        'Connected PHP server logic to a structured MySQL schema.',
        'Configured and tested end-to-end on a local XAMPP stack.'
      ],
      tags: ['PHP', 'MySQL', 'JavaScript', 'HTML5', 'CSS3', 'XAMPP']
    }
  };

  function closeProjectModal() {
    if (pmBackdrop) pmBackdrop.hidden = true;
  }

  function openProjectModal(projectId, cardEl) {
    const data = projectDetails[projectId];
    if (!data || !pmBackdrop) return;

    pmBadge.textContent = data.badge;
    pmTitle.textContent = data.title;
    pmSummary.textContent = data.summary;

    pmPreview.innerHTML = '';
    const previewEl = cardEl ? cardEl.querySelector('.project-preview') : null;
    if (previewEl) {
      pmPreview.appendChild(previewEl.cloneNode(true));
    }

    pmHighlights.innerHTML = '';
    data.highlights.forEach(function (h) {
      const li = document.createElement('li');
      li.textContent = h;
      pmHighlights.appendChild(li);
    });

    pmTags.innerHTML = '';
    data.tags.forEach(function (t) {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      pmTags.appendChild(span);
    });

    pmActions.innerHTML = '';
    if (data.live) {
      const a = document.createElement('a');
      a.href = data.live;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-primary';
      a.textContent = 'Open Live Site ↗';
      pmActions.appendChild(a);
    }
    if (data.github) {
      const a = document.createElement('a');
      a.href = data.github;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = data.live ? 'btn btn-secondary' : 'btn btn-primary';
      a.textContent = 'View Source on GitHub ↗';
      pmActions.appendChild(a);
    }

    pmBackdrop.hidden = false;
    if (pmClose) pmClose.focus();
  }

  if (pmBackdrop) {
    projectCards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        const pid = card.getAttribute('data-project-id');
        if (pid) openProjectModal(pid, card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a')) return;
          e.preventDefault();
          const pid = card.getAttribute('data-project-id');
          if (pid) openProjectModal(pid, card);
        }
      });
    });

    if (pmClose) pmClose.addEventListener('click', closeProjectModal);
    pmBackdrop.addEventListener('click', function (e) {
      if (e.target === pmBackdrop) closeProjectModal();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pmBackdrop.hidden) closeProjectModal();
    });
  }

  // Cross-Linked Interactive Skills (Click to Highlight Experience & Projects)
  const skillButtons = document.querySelectorAll('.skill-btn');
  const skillFilterBar = document.getElementById('skill-filter-bar');
  const skillFilterInfo = document.getElementById('skill-filter-info');
  const skillClearBtn = document.getElementById('skill-clear');
  const skillJumpExp = document.getElementById('skill-jump-exp');
  const skillJumpProj = document.getElementById('skill-jump-proj');
  let activeSkill = null;

  function clearSkillHighlight() {
    activeSkill = null;
    skillButtons.forEach(function (b) { b.classList.remove('active'); });
    timelineItems.forEach(function (item) { item.classList.remove('skill-matched', 'skill-dimmed'); });
    projectCards.forEach(function (card) { card.classList.remove('skill-matched', 'skill-dimmed'); });
    if (skillFilterBar) skillFilterBar.hidden = true;
  }

  function applySkillHighlight(skillKey, label) {
    if (activeSkill === skillKey) {
      clearSkillHighlight();
      showToast('Cleared skill highlight');
      return;
    }
    activeSkill = skillKey;
    let roleMatches = 0;
    let projMatches = 0;

    skillButtons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-skill') === skillKey);
    });

    timelineItems.forEach(function (item) {
      const list = (item.getAttribute('data-skills') || '').toLowerCase().split(',');
      const hit = list.includes(skillKey);
      item.classList.toggle('skill-matched', hit);
      item.classList.toggle('skill-dimmed', !hit);
      if (hit) roleMatches++;
    });

    projectCards.forEach(function (card) {
      const list = (card.getAttribute('data-skills') || '').toLowerCase().split(',');
      const hit = list.includes(skillKey);
      card.classList.toggle('skill-matched', hit);
      card.classList.toggle('skill-dimmed', !hit);
      if (hit) projMatches++;
    });

    if (skillFilterBar && skillFilterInfo) {
      const summary = roleMatches + ' role' + (roleMatches === 1 ? '' : 's') + ', ' + projMatches + ' project' + (projMatches === 1 ? '' : 's');
      skillFilterInfo.innerHTML = 'Highlighting matches for <strong>' + label + '</strong> (' + summary + ')';
      if (skillJumpExp) skillJumpExp.style.display = roleMatches ? '' : 'none';
      if (skillJumpProj) skillJumpProj.style.display = projMatches ? '' : 'none';
      skillFilterBar.hidden = false;
    }

    showToast('Highlighted ' + (roleMatches + projMatches) + ' matches for ' + label);
  }

  skillButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySkillHighlight(btn.getAttribute('data-skill'), btn.textContent.trim());
    });
  });

  if (skillClearBtn) {
    skillClearBtn.addEventListener('click', function () {
      clearSkillHighlight();
      showToast('Cleared skill highlight');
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

  function setAccent(val, notify) {
    document.documentElement.setAttribute('data-accent', val);
    localStorage.setItem('accent', val);
    accentSwatches.forEach(function (sw) {
      sw.classList.toggle('active', sw.getAttribute('data-accent-val') === val);
    });
    if (notify) {
      showToast('Accent color set to ' + val.charAt(0).toUpperCase() + val.slice(1));
    }
  }

  setAccent(localStorage.getItem('accent') || 'teal', false);

  if (accentToggle && accentMenu) {
    accentToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const open = accentMenu.classList.toggle('open');
      accentToggle.setAttribute('aria-expanded', String(open));
    });

    accentSwatches.forEach(function (sw) {
      sw.addEventListener('click', function () {
        setAccent(sw.getAttribute('data-accent-val'), true);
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
      showToast('Email draft ready for ahmadalisaim@outlook.com');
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
          showToast('Message copied to clipboard');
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
      { group: 'Theme & Accent', label: 'Accent: Teal', hint: 'default', action: function () { setAccent('teal', true); } },
      { group: 'Theme & Accent', label: 'Accent: Blue', hint: 'color', action: function () { setAccent('blue', true); } },
      { group: 'Theme & Accent', label: 'Accent: Emerald', hint: 'color', action: function () { setAccent('emerald', true); } },
      { group: 'Theme & Accent', label: 'Accent: Amber', hint: 'color', action: function () { setAccent('amber', true); } },
      { group: 'Actions & Links', label: 'Focus Interactive Terminal', hint: 'shell', action: function () {
        if (terminalWidget) {
          terminalWidget.classList.remove('collapsed');
          if (terminalToggle) { terminalToggle.textContent = 'Minimize'; terminalToggle.setAttribute('aria-expanded', 'true'); }
          terminalWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(function () { if (terminalInput) terminalInput.focus(); }, 300);
        }
      } },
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
        showToast('Email copied: ' + email);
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
