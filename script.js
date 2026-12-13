document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil desplegable
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navbar = document.getElementById('navbar');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Preseleccionar servicio al hacer clic en una tarjeta
  document.querySelectorAll('.service-link').forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedService = btn.getAttribute('data-service');
      const select = document.getElementById('servicio');
      const contactSection = document.getElementById('contacto');

      if (select && selectedService) {
        select.value = selectedService;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // 3. Envío del formulario por correo electrónico (mailto)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nombre').value.trim();
      const empresa = document.getElementById('empresa').value.trim();
      const email = document.getElementById('email').value.trim();
      const telefono = document.getElementById('telefono').value.trim();
      const servicio = document.getElementById('servicio').value;
      const mensaje = document.getElementById('mensaje').value.trim();

      const subject = encodeURIComponent(`Consulta Web - ${servicio} (${nombre})`);
      const body = encodeURIComponent(
        `Nombre: ${nombre}\n` +
        `Empresa: ${empresa || 'No especificada'}\n` +
        `Email: ${email}\n` +
        `Teléfono: ${telefono}\n` +
        `Servicio: ${servicio}\n\n` +
        `Consulta:\n${mensaje}`
      );

      window.location.href = `mailto:aduana@quintana-comex.com.ar?subject=${subject}&body=${body}`;
    });
  }

  // 4. Envío directo por WhatsApp con los datos cargados
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener('click', () => {
      const nombre = document.getElementById('nombre').value.trim();
      const empresa = document.getElementById('empresa').value.trim();
      const servicio = document.getElementById('servicio').value;
      const mensaje = document.getElementById('mensaje').value.trim();

      const text = encodeURIComponent(
        `Hola Quintana Comex, soy ${nombre || 'un interesado'}` +
        `${empresa ? ` de ${empresa}` : ''}.\n` +
        `Servicio: ${servicio}\n` +
        `${mensaje ? `Consulta: ${mensaje}` : 'Quisiera solicitar asesoramiento.'}`
      );

      window.open(`https://wa.me/5491171123647?text=${text}`, '_blank', 'noopener,noreferrer');
    });
  }

  if (navbar) {
    const handleScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  const reduceMotion = false;

  // 5. Carrusel del hero (autoplay, flechas, puntos, swipe)
  const slidesWrap = document.getElementById('heroSlides');
  if (slidesWrap) {
    const slides = Array.from(slidesWrap.querySelectorAll('.hero-slide'));
    const dotsWrap = document.getElementById('heroDots');
    const captionEl = document.getElementById('heroCaption');
    const hero = document.getElementById('inicio');
    let current = 0;
    let timer = null;

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', `Ir a la imagen ${i + 1}`);
      dot.addEventListener('click', () => { goTo(i); restart(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
      captionEl.textContent = slides[current].dataset.caption || '';
    }
    function start() { if (!reduceMotion) timer = setInterval(() => goTo(current + 1), 5500); }
    function stop() { clearInterval(timer); }
    function restart() { stop(); start(); }

    document.getElementById('heroPrev').addEventListener('click', () => { goTo(current - 1); restart(); });
    document.getElementById('heroNext').addEventListener('click', () => { goTo(current + 1); restart(); });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);

    let touchX = null;
    hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
      touchX = null;
    });

    goTo(0);
    start();
  }

  // 6. Cotización del dólar (datos en vivo con respaldo)
  const fxBar = document.getElementById('fxBar');
  if (fxBar) {
    const fmtDate = (iso) => {
      const d = new Date(iso);
      if (isNaN(d)) return '';
      return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
        d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    };
    const fmt = (n) => '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fallback = {
      mayorista: { compra: 1612, venta: 1621 },
      oficial:   { compra: 1595, venta: 1645 },
      blue:      { compra: 1640, venta: 1660 }
    };

    const paint = (data) => {
      Object.keys(fallback).forEach((casa) => {
        const item = fxBar.querySelector(`[data-casa="${casa}"]`);
        const d = data[casa];
        if (!item || !d) return;
        item.querySelector('[data-buy]').textContent = fmt(d.compra);
        item.querySelector('[data-sell]').textContent = fmt(d.venta);
        const meta = item.querySelector('[data-meta]');
        const when = d.fechaActualizacion ? fmtDate(d.fechaActualizacion) : '';
        meta.textContent = item.dataset.source + (when ? ' · ' + when : ' · Valor de referencia');
      });
    };

    const loadFx = async () => {
      try {
        const res = await fetch('https://dolarapi.com/v1/dolares', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const list = await res.json();
        const data = {};
        list.forEach((x) => { data[x.casa] = x; });
        paint(data);
      } catch (err) {
        paint(fallback);
      }
    };

    loadFx();
    setInterval(loadFx, 5 * 60 * 1000);
  }

  // 7. SISTEMA UNIFICADO DE SCROLL (reveals + ruta + parallax + progreso)
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const canObserve = 'IntersectionObserver' in window;

  // 7.1 Revelaciones (fade-up y clip-path). Al terminar, se limpian las clases
  //     para que el :hover de las tarjetas no herede el delay del reveal.
  const REVEAL_GROUPS = [
    { sel: '.section-header, .pillar-item, .service-card, .sector-card, .process-box, .contact-form-card, .contact-info-card',
      type: 'reveal', step: 90, mod: 3, life: 900 },
    { sel: '.gallery-item', type: 'reveal-clip', step: 120, mod: 4, life: 1100 }
  ];

  if (canObserve) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in-view');
        revealIO.unobserve(el);
        setTimeout(() => {
          el.classList.remove('reveal', 'reveal-clip', 'in-view');
          el.style.removeProperty('--reveal-delay');
        }, Number(el.dataset.revealMs) || 1000);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    REVEAL_GROUPS.forEach((g) => {
      document.querySelectorAll(g.sel).forEach((el) => {
        const idx = Array.prototype.indexOf.call(el.parentElement.children, el);
        const delay = (idx % g.mod) * g.step;
        el.classList.add(g.type);
        el.style.setProperty('--reveal-delay', delay + 'ms');
        el.dataset.revealMs = g.life + delay;
        revealIO.observe(el);
      });
    });
  }

  // 7.2 Contadores
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const duration = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!reduceMotion && canObserve) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.count').forEach((el) => countIO.observe(el));
  }

  // 7.3 Nav: resaltar la sección actual
  if (canObserve && navLinks) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.querySelectorAll('a').forEach((a) => a.classList.remove('is-current'));
        const link = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
        if (link && !link.classList.contains('nav-cta')) link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'nosotros', 'servicios', 'sectores', 'operaciones']
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .forEach((sec) => spy.observe(sec));
  }

  // 7.4 Motor de scroll: un solo listener + rAF
  const progressEl = document.getElementById('scrollProgress');
  const heroEl = document.getElementById('inicio');
  const heroContent = heroEl ? heroEl.querySelector('.hero-content') : null;

  // Ruta logística
  const stepsEl = document.getElementById('processSteps');
  const routeEl = document.getElementById('route');
  const routeSvg = document.getElementById('routeSvg');
  const routeBase = document.getElementById('routeBase');
  const routeLine = document.getElementById('routeLine');
  const routeMarker = document.getElementById('routeMarker');
  const stepEls = stepsEl ? Array.from(stepsEl.querySelectorAll('.step')) : [];
  const stepNums = stepEls.map((s) => s.querySelector('.step-num'));
  const hasRoute = !!(stepsEl && routeEl && routeSvg && routeLine && routeMarker && stepEls.length > 1);
  let geo = { y0: 0, L: 1, ys: [] };

  const measureRoute = () => {
    if (!hasRoute) return;
    const sr = stepsEl.getBoundingClientRect();
    const rects = stepNums.map((n) => n.getBoundingClientRect());
    const cx = rects[0].left + rects[0].width / 2 - sr.left;
    const ys = rects.map((r) => r.top + r.height / 2 - sr.top);
    const y0 = ys[0];
    const L = Math.max(1, ys[ys.length - 1] - y0);
    geo = { y0, L, ys: ys.map((y) => y - y0) };

    routeEl.style.left = (cx - 2) + 'px';
    routeEl.style.top = y0 + 'px';
    routeEl.style.height = L + 'px';
    routeSvg.setAttribute('height', L);
    routeSvg.setAttribute('viewBox', `0 0 4 ${L}`);
    const d = `M2 0V${L}`;
    routeBase.setAttribute('d', d);
    routeLine.setAttribute('d', d);
  };

  const paintRoute = (m) => {
    const p = m / geo.L;
    routeLine.style.strokeDashoffset = (1 - p).toFixed(4);
    routeMarker.style.transform = `translate3d(0, ${m.toFixed(1)}px, 0)`;
    stepEls.forEach((s, i) => s.classList.toggle('is-passed', geo.ys[i] <= m + 1));
  };

  // Hero y galería
  const slidesEl = document.getElementById('heroSlides');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'))
    .map((el) => ({ el, img: el.querySelector('img') }))
    .filter((g) => g.img);
  let heroTop = 0;
  let heroH = 1;

  const measureHero = () => {
    if (!heroEl) return;
    heroTop = heroEl.offsetTop;
    heroH = Math.max(1, heroEl.offsetHeight);
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const h = window.innerHeight;

    // Progreso de lectura
    if (progressEl) {
      const max = document.documentElement.scrollHeight - h;
      progressEl.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0})`;
    }

    // Parallax del hero (solo mientras es visible y sin "reducir movimiento")
    if (!reduceMotion && heroEl && slidesEl) {
      const hy = clamp(y - heroTop, 0, heroH);
      if (hy < heroH) {
        const shift = Math.min(hy * 0.22, heroH * 0.13);
        slidesEl.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        if (heroContent) {
          heroContent.style.transform = `translate3d(0, ${(hy * 0.1).toFixed(1)}px, 0)`;
          heroContent.style.opacity = clamp(1 - hy / (heroH * 0.9), 0, 1).toFixed(3);
        }
      }
    }

    // Ruta logística
    if (hasRoute) {
      const sr = stepsEl.getBoundingClientRect();
      if (sr.bottom > -100 && sr.top < h + 100) {
        paintRoute(clamp(h * 0.6 - sr.top - geo.y0, 0, geo.L));
      }
    }

    // Parallax de la galería (solo ítems visibles)
    if (!reduceMotion) galleryItems.forEach(({ el, img }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > h + 50) return;
      const d = clamp((r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2), -1, 1);
      img.style.transform = `translate3d(0, ${(-d * r.height * 0.06).toFixed(1)}px, 0)`;
    });
  };

  const requestUpdate = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };

  const measureAll = () => { measureHero(); measureRoute(); requestUpdate(); };

  if (hasRoute) stepsEl.classList.add('is-route');

  measureAll();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', measureAll);
  window.addEventListener('load', measureAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);

  // 8. INTRO CINEMATOGRÁFICA (cortina dividida + telemetría)
  const INTRO_ONCE_PER_SESSION = false; 
  const introOverlay = document.getElementById('introOverlay');

  if (introOverlay) {
    const skipIntro =
      reduceMotion ||
      window.scrollY > 100 ||
      (INTRO_ONCE_PER_SESSION && sessionStorage.getItem('qc_intro_seen'));

    if (skipIntro) {
      introOverlay.classList.add('is-done');
    } else {
      const ringEl = document.getElementById('introRing');
      const barEl = document.getElementById('introBar');
      const pctEl = document.getElementById('introPercent');
      const routeTextEl = document.getElementById('introRoute');
      const skipBtn = document.getElementById('introSkip');

      const routes = [
        "COMERCIO EXTERIOR · +25 AÑOS",
        "GESTIÓN ADUANERA INTEGRAL",
        "TRANSPORTE MARÍTIMO, AÉREO Y TERRESTRE",
        "LOGÍSTICA PUERTA A PUERTA",
        "QUINTANA COMEX S.A."
      ];

      document.body.classList.add('intro-lock', 'hero-waiting');
      const duration = 3200;
      const startTime = performance.now();
      let finished = false;

      const finishIntro = () => {
        if (finished) return;
        finished = true;
        if (INTRO_ONCE_PER_SESSION) sessionStorage.setItem('qc_intro_seen', '1');
        introOverlay.classList.add('is-leaving');
        document.body.classList.remove('intro-lock', 'hero-waiting');
        document.body.classList.add('hero-ready');
        setTimeout(() => {
          introOverlay.classList.add('is-done');
        }, 1250);
      };

      const stepIntro = (now) => {
        if (finished) return;
        const raw = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - raw, 3);
        const pct = Math.round(eased * 100);

        if (pctEl) pctEl.textContent = String(pct).padStart(2, '0') + '%';
        if (barEl) barEl.style.width = pct + '%';
        if (ringEl) ringEl.style.strokeDashoffset = (641 * (1 - eased)).toFixed(1);
        if (routeTextEl) {
          const idx = Math.min(routes.length - 1, Math.floor(raw * routes.length));
          routeTextEl.textContent = routes[idx];
        }

        if (raw < 1) {
          requestAnimationFrame(stepIntro);
        } else {
          setTimeout(finishIntro, 450);
        }
      };

      if (skipBtn) skipBtn.addEventListener('click', finishIntro);
      requestAnimationFrame(stepIntro);
      // Seguro anti-bloqueo
      setTimeout(finishIntro, 5500);
    }
  }

  // 9. HERO ANIMADO TIPO MOTION-VIDEO (Red de rutas internacionales en Canvas 2D)
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && !reduceMotion && window.innerWidth > 768) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = document.getElementById('inicio');
    let W = 0;
    let H = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isHeroVisible = true;
    let mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    // Coordenadas relativas de hubs logísticos (orientados a la derecha en desktop para no tapar el título)
    const hubs = [
      { code: 'ARG', x: 0.62, y: 0.69, main: true },
      { code: 'URU', x: 0.71, y: 0.63 },
      { code: 'BRA', x: 0.65, y: 0.34 },
      { code: 'COL', x: 0.80, y: 0.24 },
      { code: 'ECU', x: 0.88, y: 0.32 },
      { code: 'PAR', x: 0.93, y: 0.56 },
      { code: 'CHL', x: 0.80, y: 0.75 }
    ];

    const links = [
      [0, 1], [0, 2], [0, 3], [0, 6],
      [1, 3], [1, 5], [2, 3], [3, 4],
      [4, 5], [6, 5]
    ];

    // Envíos animados que viajan por las rutas
    const packets = links.map(([from, to], i) => ({
      from,
      to,
      t: (i * 0.17) % 1,
      speed: 0.0022 + (i % 3) * 0.0007
    }));

    const resizeCanvas = () => {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = Math.round(W * dpr);
      heroCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getHubPos = (h) => {
      const mobileShift = W < 768 ? 0.5 : 1;
      const px = (W < 768 ? (h.x - 0.22) : h.x) * W + mouse.x * (h.main ? 18 : 10) * mobileShift;
      const py = h.y * H + mouse.y * (h.main ? 14 : 8) * mobileShift;
      return { x: px, y: py };
    };

    const quadPoint = (p0, cp, p1, t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * p0.x + 2 * inv * t * cp.x + t * t * p1.x,
        y: inv * inv * p0.y + 2 * inv * t * cp.y + t * t * p1.y
      };
    };

    let tRadar = 0;
    const drawFrame = () => {
      if (!isHeroVisible) return;
      tRadar += 0.015;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      ctx.clearRect(0, 0, W, H);
      const pts = hubs.map(getHubPos);

      // 1. Dibujar arcos de rutas internacionales
      links.forEach(([a, b]) => {
        const p0 = pts[a];
        const p1 = pts[b];
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.18;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(mx, my, p1.x, p1.y);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // 2. Dibujar cargas luminosas viajando por los arcos
      packets.forEach((pk) => {
        pk.t = (pk.t + pk.speed) % 1;
        const p0 = pts[pk.from];
        const p1 = pts[pk.to];
        const cp = {
          x: (p0.x + p1.x) / 2,
          y: (p0.y + p1.y) / 2 - Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.18
        };

        // Estela luminosa
        const trailSteps = 10;
        for (let s = 0; s < trailSteps; s++) {
          const tt = Math.max(0, pk.t - s * 0.012);
          const pos = quadPoint(p0, cp, p1, tt);
          const alpha = (1 - s / trailSteps) * 0.65;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 2.4 - s * 0.16, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
          ctx.fill();
        }

        // Cabeza brillante
        const head = quadPoint(p0, cp, p1, pk.t);
        const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 11);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.85)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 11, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Dibujar nodos de puertos + ondas radar
      pts.forEach((p, idx) => {
        const hub = hubs[idx];
        const pulse = (tRadar + idx * 0.35) % 1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 + pulse * (hub.main ? 24 : 15), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${((1 - pulse) * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, hub.main ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = hub.main ? '#ffffff' : '#38bdf8';
        ctx.fill();

        if (W >= 640) {
          ctx.font = '700 10px Inter, sans-serif';
          ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
          ctx.fillText(hub.code, p.x + 9, p.y + 3);
        }
      });

      requestAnimationFrame(drawFrame);
    };

    if (heroSection) {
      heroSection.addEventListener('mousemove', (e) => {
        const r = heroSection.getBoundingClientRect();
        mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
      heroSection.addEventListener('mouseleave', () => {
        mouse.tx = 0;
        mouse.ty = 0;
      });
    }

    if ('IntersectionObserver' in window && heroSection) {
      const heroVisIO = new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !isHeroVisible) {
          isHeroVisible = true;
          requestAnimationFrame(drawFrame);
        } else {
          isHeroVisible = visible;
        }
      }, { threshold: 0.05 });
      heroVisIO.observe(heroSection);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(drawFrame);
  }


  // 10. MODAL DE COTIZACIÓN DEL DÓLAR EN CELULAR
  const fxOpenBtn = document.getElementById('fxOpenBtn');
  const fxMenuBtn = document.getElementById('fxMenuBtn');
  const fxCloseBtn = document.getElementById('fxCloseBtn');
  const fxBackdrop = document.getElementById('fxBackdrop');

  if (fxBar) {
    const closeMobileMenu = () => {
      if (navLinks && menuToggle) {
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    };

    const openFxModal = () => {
      closeMobileMenu();
      fxBar.classList.add('is-open');
      document.body.classList.add('fx-modal-open');
      if (fxOpenBtn) fxOpenBtn.setAttribute('aria-expanded', 'true');
    };

    const closeFxModal = () => {
      fxBar.classList.remove('is-open');
      document.body.classList.remove('fx-modal-open');
      if (fxOpenBtn) fxOpenBtn.setAttribute('aria-expanded', 'false');
    };

    if (fxOpenBtn) fxOpenBtn.addEventListener('click', openFxModal);
    if (fxMenuBtn) fxMenuBtn.addEventListener('click', openFxModal);
    if (fxCloseBtn) fxCloseBtn.addEventListener('click', closeFxModal);
    if (fxBackdrop) fxBackdrop.addEventListener('click', closeFxModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fxBar.classList.contains('is-open')) closeFxModal();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && fxBar.classList.contains('is-open')) closeFxModal();
    });
  }

});