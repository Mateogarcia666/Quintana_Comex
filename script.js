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

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // 7. Animaciones al hacer scroll (reveal + contadores)
  const revealTargets = document.querySelectorAll(
    '.pillar-item, .process-box, .step, .service-card, .sector-card, .gallery-item, .contact-form-card, .contact-info-card, .section-header'
  );
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', `${(i % 4) * 80}ms`);
  });

  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    if (reduceMotion) { el.textContent = prefix + target; return; }
    const duration = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        if (entry.target.classList.contains('count')) animateCount(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    revealTargets.forEach((el) => io.observe(el));
    document.querySelectorAll('.count').forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in-view'));
  }


});