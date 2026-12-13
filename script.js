/* Isabel Maria Philip — Portfolio interactions (vanilla JS) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');

  /* ---------- On-load reveal ---------- */
  function markLoaded() { root.classList.add('loaded'); }
  if (document.readyState === 'complete') { requestAnimationFrame(markLoaded); }
  else { window.addEventListener('load', markLoaded); }
  setTimeout(markLoaded, 2500);

  /* ---------- Profile photo fallback ---------- */
  var portrait = document.getElementById('portrait');
  var portraitImg = document.getElementById('portraitImg');
  if (portraitImg) {
    portraitImg.addEventListener('error', function () { portrait.classList.add('no-photo'); });
    if (portraitImg.complete && portraitImg.naturalWidth === 0) { portrait.classList.add('no-photo'); }
  }

  /* ---------- Smooth momentum scrolling ---------- */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    var raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  function scrollToTarget(target) {
    var offset = target.id === 'home' ? 0 : -70;
    if (lenis) { lenis.scrollTo(target, { offset: offset }); }
    else {
      var y = target.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });

  /* ---------- Anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      var target = id.length > 1 ? document.querySelector(id) : null;
      if (!target) { return; }
      e.preventDefault();
      if (document.body.classList.contains('menu-open')) { setMenu(false); }
      scrollToTarget(target);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Scroll-driven UI ---------- */
  var portraitWrap = document.getElementById('portraitWrap');
  var timeline = document.getElementById('timeline');
  var timelineBar = document.getElementById('timelineBar');

  function onScroll() {
    var y = window.pageYOffset;
    nav.classList.toggle('scrolled', y > 30);

    if (portraitWrap && !reduceMotion && y < window.innerHeight * 1.2) {
      portraitWrap.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
    }

    if (timeline && timelineBar) {
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.65 - r.top) / r.height;
      timelineBar.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
    }
  }
  if (lenis) { lenis.on('scroll', onScroll); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Section reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Portrait 3D tilt ---------- */
  var hero = document.getElementById('home');
  if (portrait && hero && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var rect = portrait.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      portrait.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      portrait.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
      portrait.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
      portrait.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
    });
    hero.addEventListener('mouseleave', function () {
      portrait.style.setProperty('--rx', '0deg');
      portrait.style.setProperty('--ry', '0deg');
    });
  }

  /* ---------- Neural network canvas ---------- */
  var canvas = document.getElementById('neural');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var nodes = [];
    var mouse = { x: -9999, y: -9999 };
    var w = 0, h = 0, dpr = 1, running = true, frame = null;

    var setup = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(24, (w * h) / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 1
        });
      }
    };

    var draw = function () {
      ctx.clearRect(0, 0, w, h);
      var max = 150;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        if (!reduceMotion) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) { a.vx *= -1; }
          if (a.y < 0 || a.y > h) { a.vy *= -1; }
        }
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < max) {
            ctx.strokeStyle = 'rgba(120,149,181,' + (0.28 * (1 - d / max)).toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = 'rgba(23,54,93,' + (0.22 * (1 - md / 180)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(23,54,93,0.35)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduceMotion) { frame = requestAnimationFrame(draw); }
    };

    setup(); draw();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { setup(); if (reduceMotion) { draw(); } }, 200);
    });
    hero.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', function () { mouse.x = -9999; mouse.y = -9999; });

    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting;
        cancelAnimationFrame(frame);
        if (running) { frame = requestAnimationFrame(draw); }
      }).observe(hero);
    }
  }
})();
