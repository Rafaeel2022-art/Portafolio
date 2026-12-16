// Menú móvil
const menuBtn = document.getElementById('menu-btn');
const navLinks = document.getElementById('nav-links');

if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// Formulario Web3Forms + WhatsApp
const WEB3FORMS_KEY = '4ebbd3b6-fa8f-4412-9401-c15c3aa8a0bb';
const form = document.getElementById('form-contacto');
const estado = document.getElementById('form-estado');

if (form && estado) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const boton = form.querySelector('button[type="submit"]');

    const texto = `Hola Rafael, soy ${d.nombre} (${d.email}).\nAsunto: ${d.asunto}\n${d.mensaje}`;
    window.open(
      `https://wa.me/50363154086?text=${encodeURIComponent(texto)}`,
      '_blank',
      'noopener'
    );

    boton.disabled = true;
    estado.textContent = 'Enviando correo, puede tardar unos segundos...';

    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), 30000);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...d,
          access_key: WEB3FORMS_KEY,
          subject: `Portafolio: ${d.asunto}`,
          from_name: d.nombre,
        }),
        signal: control.signal,
      });

      const r = await res.json();
      if (!res.ok || !r.success) throw new Error(r.message || 'Error al enviar');

      estado.textContent = '✅ ¡Mensaje enviado! Te responderé pronto.';
      form.reset();
    } catch (err) {
      console.error('Web3Forms:', err);
      estado.textContent =
        err.name === 'AbortError'
          ? 'No pudimos confirmar el envío. Para asegurarte, envíame también el mensaje por WhatsApp.'
          : 'No se pudo enviar el correo. Escríbeme por WhatsApp al +503 6315 4086.';
    } finally {
      clearTimeout(limite);
      boton.disabled = false;
    }
  });
}

// Scroll Reveal seguro
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = document.querySelectorAll('.reveal');

if (!reducedMotion && 'IntersectionObserver' in window) {
  items.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.92) {
      el.classList.add('is-hidden');
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-hidden');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  items.forEach((el) => observer.observe(el));
}