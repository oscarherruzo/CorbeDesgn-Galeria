'use strict';

/* ================================================================
   CORBE DESIGN® — MAIN.JS  (completo)
   
   1.  CURSOR PERSONALIZADO
   2.  LOADER
   3.  NAVBAR + HAMBURGER
   4.  REVEAL AL SCROLL
   5.  CONTADORES ANIMADOS
   6.  GALERÍA — carga data-bg
   7.  FAQ ACCORDION
   8.  FORMULARIO — envío via EmailJS a oscarherruzom@gmail.com
   9.  NAV LINK ACTIVO
   10. ANTIGRAVITY — PARTÍCULAS FLOTANTES
   11. MODAL PORTFOLIO
   12. COOKIES
   13. INIT PRINCIPAL
================================================================ */


// ================================================================
// 1. CURSOR
// ================================================================
function initCursor() {
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');
  if (!cursor || !cursorRing) return;

  let posX = 0, posY = 0, ringX = 0, ringY = 0;

  document.addEventListener('mousemove', (e) => {
    posX = e.clientX;
    posY = e.clientY;
    cursor.style.left = posX + 'px';
    cursor.style.top  = posY + 'px';
  });

  function animarRing() {
    ringX += (posX - ringX) * 0.14;
    ringY += (posY - ringY) * 0.14;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    requestAnimationFrame(animarRing);
  }
  animarRing();

  document.querySelectorAll(
    'a, button, .service-card, .gallery-item, .faq-pregunta, .precio-item, .contacto-dato, .testimonio-card'
  ).forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}


// ================================================================
// 2. LOADER
// ================================================================
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('oculto'), 2800);
  });
  setTimeout(() => loader.classList.add('oculto'), 4000);
}


// ================================================================
// 3. NAVBAR
// ================================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

function toggleMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;

  hamburger.classList.toggle('abierto');
  mobileMenu.classList.toggle('abierto');
  document.body.style.overflow = mobileMenu.classList.contains('abierto') ? 'hidden' : '';
}


// ================================================================
// 4. REVEAL AL SCROLL
// ================================================================
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach((el) => obs.observe(el));
}


// ================================================================
// 5. CONTADORES ANIMADOS
// ================================================================
function initContadores() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      let   actual = 0;
      const dur    = 1600;
      const inicio = performance.now();

      function tick(ts) {
        const p = Math.min((ts - inicio) / dur, 1);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(e * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  nums.forEach((el) => obs.observe(el));
}


// ================================================================
// 6. GALERÍA — CARGAR data-bg
// ================================================================
function initGaleria() {
  // Cargar imágenes de fondo
  document.querySelectorAll('.gallery-item[data-bg]').forEach((item) => {
    const bg   = item.getAttribute('data-bg');
    const fond = item.querySelector('.gallery-item-bg');
    if (fond && bg) fond.style.backgroundImage = `url('${bg}')`;

    // Badge categoría siempre visible
    const cat = item.querySelector('.gallery-item-cat');
    if (cat && !item.querySelector('.gal-badge')) {
      const badge = document.createElement('span');
      badge.className = 'gal-badge';
      badge.textContent = cat.textContent;
      item.appendChild(badge);
    }
  });

  // Filtros
  const filterBtns = document.querySelectorAll('.gallery-filter');
  const items       = document.querySelectorAll('.gallery-editorial .gallery-item');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      items.forEach((item) => {
        const itemFilter = item.getAttribute('data-filter') || '';
        const match = filter === 'todos' || itemFilter === filter;
        item.style.opacity        = match ? '1' : '0';
        item.style.pointerEvents  = match ? '' : 'none';
        item.style.transition     = 'opacity .35s ease';
      });
    });
  });
}
function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        items.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });
}


// ================================================================
// 8. FORMULARIO — EmailJS → oscarherruzom@gmail.com
//
//    Requiere cargar el SDK de EmailJS en index.html:
//    <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
//
//    Y configurar:
//      SERVICE_ID  → ID del servicio de Email en emailjs.com
//      TEMPLATE_ID → ID de la plantilla (debe mapear los campos del form)
//      PUBLIC_KEY  → tu Public Key de EmailJS
//
//    La plantilla debe tener como "To email": oscarherruzom@gmail.com
// ================================================================
  function initFormulario() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', (e) => { e.preventDefault(); enviarFormulario(); });
  }

  async function enviarFormulario() {
    const nombre  = document.getElementById('nombre');
    const email   = document.getElementById('email');
    const mensaje = document.getElementById('mensaje');
    const btn     = document.getElementById('btnSubmit');

    if (!nombre.value.trim()) {
      mostrarToast('Por favor, introduce tu nombre.', true);
      nombre.focus(); return;
    }
    if (!email.value.trim() || !validarEmail(email.value)) {
      mostrarToast('Por favor, introduce un email válido.', true);
      email.focus(); return;
    }
    if (!mensaje.value.trim()) {
      mostrarToast('Por favor, cuéntame tu proyecto.', true);
      mensaje.focus(); return;
    }

    const textoOriginal = btn.querySelector('.btn-submit-text').textContent;
    btn.querySelector('.btn-submit-text').textContent = 'Enviando...';
    btn.disabled = true;

    try {
      const res = await fetch('https://formspree.io/f/mqewyvzq', {
        method: 'POST',
        body: new FormData(document.getElementById('contactForm')),
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        mostrarToast('¡Mensaje enviado! Te respondo pronto ✦');
        document.getElementById('contactForm').reset();
      } else {
        mostrarToast('Error al enviar. Escríbeme por WhatsApp o email.', true);
      }
    } catch {
      mostrarToast('Error de conexión. Inténtalo de nuevo.', true);
    }

    btn.querySelector('.btn-submit-text').textContent = textoOriginal;
    btn.disabled = false;
  }

  function validarEmail(em) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
  }

// ================================================================
// TOAST GLOBAL
// ================================================================
function mostrarToast(msg, esError = false) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.toggle('error', esError);
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3800);
}


// ================================================================
// 9. NAV LINK ACTIVO AL SCROLL
// ================================================================
function initNavActivo() {
  const secs  = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');
  if (!secs.length || !links.length) return;

  window.addEventListener('scroll', () => {
    let actual = '';
    secs.forEach((s) => {
      if (window.scrollY >= s.offsetTop - 120) actual = s.id;
    });
    links.forEach((l) => {
      l.classList.toggle('activo', l.getAttribute('href') === '#' + actual);
    });
  }, { passive: true });
}


// ================================================================
// 10. ANTIGRAVITY — PARTÍCULAS FLOTANTES
// ================================================================
function initAntigravity() {
  const container = document.getElementById('agParticles');
  if (!container) return;

  const configs = [
    // dots cian
    { type:'dot', count:18, colorClass:'', cx:'#00f5ff' },
    // dots magenta
    { type:'dot', count:10, colorClass:'', cx:'#ff0080' },
    // rings
    { type:'ring', count:8, colorClass:'' },
    // cruces
    { type:'cross', count:6, colorClass:'' },
  ];

  // Limpiar partículas previas
  container.innerHTML = '';

  let total = 0;

  configs.forEach(({ type, count, cx }) => {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.classList.add('ag-particle', `ag-particle--${type}`);

      // Posición aleatoria
      const x  = Math.random() * 100;
      const y  = Math.random() * 100;
      const dur  = (6 + Math.random() * 10).toFixed(2) + 's';
      const delay = (Math.random() * 6).toFixed(2) + 's';
      const size  = type === 'dot' ? (2 + Math.random() * 3).toFixed(1) : undefined;

      el.style.left   = x + '%';
      el.style.top    = y + '%';
      el.style.setProperty('--dur', dur);
      el.style.setProperty('--delay', delay);
      el.style.opacity = (0.3 + Math.random() * 0.7).toFixed(2);

      if (type === 'dot' && size) {
        el.style.width  = size + 'px';
        el.style.height = size + 'px';
        if (cx) {
          el.style.background = cx;
          el.style.boxShadow  = `0 0 ${parseInt(size)*2}px ${cx}88`;
        }
      }

      if (type === 'ring') {
        const s = (8 + Math.random() * 16).toFixed(0) + 'px';
        el.style.width  = s;
        el.style.height = s;
        // alterna color
        const c = total % 2 === 0 ? 'rgba(0,245,255,.35)' : 'rgba(255,0,128,.3)';
        el.style.borderColor = c;
      }

      container.appendChild(el);
      total++;
    }
  });

  // Interactividad: las partículas huyen del cursor (efecto repulsión)
  let mouseX = -9999, mouseY = -9999;
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Leve movimiento parallax de partículas con el scroll
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const dots = container.querySelectorAll('.ag-particle--dot');
    dots.forEach((d, i) => {
      const speed = ((i % 3) + 1) * 0.04;
      d.style.transform = `translateY(${scrollY * speed * -1}px)`;
    });
  }, { passive: true });
}


// ================================================================
// 11. MODAL PORTFOLIO
// ================================================================
function abrirModal(item) {
  const modal   = document.getElementById('portfolioModal');
  const imgEl   = document.getElementById('modalImg');
  const catEl   = document.getElementById('modalCat');
  const titleEl = document.getElementById('modalTitle');
  const descEl  = document.getElementById('modalDesc');
  if (!modal) return;

  const bg    = item.getAttribute('data-bg') || '';
  const cat   = item.querySelector('.gallery-item-cat')?.textContent || '';
  const title = item.querySelector('.gallery-item-title')?.textContent || '';
  const desc  = item.getAttribute('data-desc') || '';

  imgEl.style.backgroundImage = bg ? `url('${bg}')` : '';
  catEl.textContent   = cat;
  titleEl.textContent = title;
  descEl.textContent  = desc;

  modal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function cerrarModal() {
  const modal = document.getElementById('portfolioModal');
  if (!modal) return;
  modal.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cerrarModal();
});


// ================================================================
// 12. COOKIES
// ================================================================
function initCookies() {
  const banner = document.getElementById('cookiesBanner');
  if (!banner) return;
  if (localStorage.getItem('corbe_cookies')) return;

  setTimeout(() => banner.removeAttribute('hidden'), 3400);
}

function aceptarCookies() {
  localStorage.setItem('corbe_cookies', 'accepted');
  document.getElementById('cookiesBanner')?.setAttribute('hidden', '');
}

function rechazarCookies() {
  localStorage.setItem('corbe_cookies', 'rejected');
  document.getElementById('cookiesBanner')?.setAttribute('hidden', '');
}


// ================================================================
// 13. INIT PRINCIPAL
// ================================================================
function main() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
    return;
  }

  initCursor();
  initLoader();
  initNavbar();
  initReveal();
  initContadores();
  initGaleria();
  initFaq();
  initFormulario();
  initNavActivo();
  initAntigravity();
  initCookies();
}

main()// ================================================================
// 6. GALERÍA — cargar data-bg + filtros
// ================================================================
function initGaleria() {
  // Cargar imágenes de fondo
  document.querySelectorAll('.gallery-item[data-bg]').forEach((item) => {
    const bg   = item.getAttribute('data-bg');
    const fond = item.querySelector('.gallery-item-bg');
    if (fond && bg && bg.trim() !== '') {
      fond.style.backgroundImage = `url('${bg}')`;
    }
    // Añadir badge de categoría visible
    const cat = item.querySelector('.gallery-item-cat');
    if (cat && !item.querySelector('.gal-badge')) {
      const badge = document.createElement('span');
      badge.className = 'gal-badge';
      badge.textContent = cat.textContent;
      item.appendChild(badge);
    }
  });

  // Filtros
  const filterBtns = document.querySelectorAll('.gallery-filter');
  const items       = document.querySelectorAll('.gallery-editorial .gallery-item');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      items.forEach((item) => {
        const itemFilter = item.getAttribute('data-filter') || '';
        if (filter === 'todos' || itemFilter === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });

      // Reajustar grid para que no queden huecos visuales
      const grid = document.getElementById('galleryGrid');
      if (grid) {
        const visible = [...items].filter(i => !i.classList.contains('hidden'));
        // Reset positions
        items.forEach(i => {
          i.style.gridColumn = '';
          i.style.gridRow = '';
        });
        if (filter !== 'todos') {
          grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
          grid.style.gridTemplateRows   = 'auto';
          visible.forEach(i => {
            i.style.height = '300px';
          });
        } else {
          grid.style.gridTemplateColumns = '';
          grid.style.gridTemplateRows   = '';
          items.forEach(i => { i.style.height = ''; });
        }
      }
    });
  });
};