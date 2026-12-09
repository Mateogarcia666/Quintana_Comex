document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil desplegable
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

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
});