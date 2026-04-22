/* ================================================================
   CORBE DESIGN® - MAIN.JS
   Jesús Corbella García | @corbedesign
   
   INDICE:
   1. CURSOR PERSONALIZADO
   2. LOADER - PANTALLA DE CARGA
   3. NAVEGACION - SCROLL Y HAMBURGER
   4. ANIMACIONES REVEAL AL SCROLL
   5. CONTADOR DE ESTADISTICAS
   6. GALERIA - CARGA DE IMAGENES DESDE data-bg
   7. FAQ - ACCORDION NATIVO (details/summary)
   8. FORMULARIO DE CONTACTO
   9. NAV LINK ACTIVO AL SCROLL
   10. INICIALIZACION PRINCIPAL
================================================================ */

'use strict';

// ================================================================
// 1. CURSOR PERSONALIZADO
// ================================================================
function initCursor() {
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');

  // POSICION DEL CURSOR
  let posX = 0, posY = 0;
  let ringX = 0, ringY = 0;

  // SEGUIMIENTO DEL RATON
  document.addEventListener('mousemove', (e) => {
    posX = e.clientX;
    posY = e.clientY;
    cursor.style.left = posX + 'px';
    cursor.style.top  = posY + 'px';
  });

  // ANIMACION SUAVE DEL RING
  function animarRing() {
    ringX += (posX - ringX) * 0.14;
    ringY += (posY - ringY) * 0.14;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    requestAnimationFrame(animarRing);
  }
  animarRing();

  // EFECTO HOVER EN ELEMENTOS INTERACTIVOS
  const elementosInteractivos = document.querySelectorAll(
    'a, button, .service-card, .gallery-item, .faq-pregunta, .precio-item, .contacto-dato'
  );

  elementosInteractivos.forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

// ================================================================
// 2. LOADER - PANTALLA DE CARGA
// ================================================================
function initLoader() {
  const loader = document.getElementById('loader');

  // OCULTAR LOADER CUANDO LA PAGINA CARGA
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('oculto');
    }, 2800);
  });

  // FALLBACK POR SI WINDOW LOAD FALLA
  setTimeout(() => {
    loader.classList.add('oculto');
  }, 4000);
}

// ================================================================
// 3. NAVEGACION - SCROLL Y HAMBURGER
// ================================================================
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  // CLASE SCROLLED AL BAJAR
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // HAMBURGER YA TIENE onclick EN EL HTML
  // ACTUALIZAR EL ARIA EXPANDED AL ABRIR/CERRAR
  const btnHamburger = document.getElementById('hamburger');
  if (btnHamburger) {
    btnHamburger.addEventListener('click', () => {
      const abierto = mobileMenu.classList.contains('abierto');
      btnHamburger.setAttribute('aria-expanded', String(!abierto));
    });
  }
}

// FUNCION GLOBAL - LLAMADA DESDE ONCLICK EN EL HTML
function toggleMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.classList.toggle('abierto');
  mobileMenu.classList.toggle('abierto');

  // BLOQUEAR SCROLL DEL BODY CUANDO EL MENU ESTA ABIERTO
  document.body.style.overflow = mobileMenu.classList.contains('abierto') ? 'hidden' : '';
}

// ================================================================
// 4. ANIMACIONES REVEAL AL SCROLL
// ================================================================
function initReveal() {
  const elementosReveal = document.querySelectorAll('.reveal');

  if (!elementosReveal.length) return;

  const observador = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // DEJAR DE OBSERVAR UNA VEZ VISIBLE (PERFORMANCE)
        observador.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  elementosReveal.forEach((el) => observador.observe(el));
}

// ================================================================
// 5. CONTADOR DE ESTADISTICAS ANIMADO
// ================================================================
function initContadores() {
  const numerosEstadisticas = document.querySelectorAll('.stat-num[data-target]');

  if (!numerosEstadisticas.length) return;

  const observadorContador = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      let actual   = 0;
      const duracion = 1600;
      const inicio    = performance.now();

      function actualizarContador(timestamp) {
        const progreso  = Math.min((timestamp - inicio) / duracion, 1);
        // EASE OUT CUADRATICO
        const eased     = 1 - Math.pow(1 - progreso, 3);
        actual          = Math.floor(eased * target);
        el.textContent  = actual;

        if (progreso < 1) {
          requestAnimationFrame(actualizarContador);
        } else {
          el.textContent = target;
        }
      }

      requestAnimationFrame(actualizarContador);
      observadorContador.unobserve(el);
    });
  }, { threshold: 0.5 });

  numerosEstadisticas.forEach((el) => observadorContador.observe(el));
}

// ================================================================
// 6. GALERIA - CARGAR IMAGENES DESDE ATRIBUTO data-bg
//    
//    USO EN HTML: <article class="gallery-item" data-bg="img/mi-foto.jpg">
//    El JS coge el valor de data-bg y lo aplica al .gallery-item-bg
//    Si data-bg esta vacio, muestra el placeholder automaticamente
// ================================================================
function initGaleria() {
  const items = document.querySelectorAll('.gallery-item[data-bg]');

  items.forEach((item) => {
    const rutaImagen = item.getAttribute('data-bg');
    const fondoEl    = item.querySelector('.gallery-item-bg');

    if (!fondoEl) return;

    // SOLO APLICAR SI HAY UNA URL REAL
    if (rutaImagen && rutaImagen.trim() !== '') {
      fondoEl.style.backgroundImage = `url('${rutaImagen}')`;

      // OCULTAR PLACEHOLDER CUANDO HAY IMAGEN
      const placeholder = item.querySelector('.gallery-item-placeholder');
      if (placeholder) placeholder.style.display = 'none';
    }
  });
}

// ================================================================
// 7. FAQ - ANIMACION DE APERTURA/CIERRE SUAVE
//    (usa <details>/<summary> nativo pero con transicion extra)
// ================================================================
function initFaq() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      // CERRAR OTROS ITEMS ABIERTOS (SOLO UNO A LA VEZ)
      if (item.open) {
        items.forEach((otroItem) => {
          if (otroItem !== item && otroItem.open) {
            otroItem.open = false;
          }
        });
      }
    });
  });
}

// ================================================================
// 8. FORMULARIO DE CONTACTO
// ================================================================
function initFormulario() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    enviarFormulario();
  });
}

function enviarFormulario() {
  const nombre  = document.getElementById('nombre');
  const email   = document.getElementById('email');
  const mensaje = document.getElementById('mensaje');

  // VALIDACION BASICA
  if (!nombre.value.trim()) {
    mostrarToast('Por favor, introduce tu nombre.', true);
    nombre.focus();
    return;
  }

  if (!email.value.trim() || !validarEmail(email.value)) {
    mostrarToast('Por favor, introduce un email válido.', true);
    email.focus();
    return;
  }

  if (!mensaje.value.trim()) {
    mostrarToast('Por favor, cuéntame tu proyecto.', true);
    mensaje.focus();
    return;
  }

  // AQUI IRIA LA LOGICA DE ENVIO REAL (fetch/ajax a backend)
  // Por ahora simulamos el envio con exito
  mostrarToast('Mensaje enviado. Te respondo pronto.');
  limpiarFormulario();
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function limpiarFormulario() {
  const form = document.getElementById('contactForm');
  if (form) form.reset();
}

// ================================================================
// TOAST - NOTIFICACION GLOBAL
// ================================================================
function mostrarToast(mensaje, esError = false) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = mensaje;
  toast.classList.toggle('error', esError);
  toast.classList.add('visible');

  setTimeout(() => {
    toast.classList.remove('visible');
  }, 3800);
}

// ================================================================
// 9. NAV LINK ACTIVO AL HACER SCROLL
// ================================================================
function initNavActivo() {
  const secciones  = document.querySelectorAll('section[id]');
  const navLinks   = document.querySelectorAll('.nav-links a');

  if (!secciones.length || !navLinks.length) return;

  window.addEventListener('scroll', () => {
    let seccionActual = '';

    secciones.forEach((sec) => {
      const offsetTop = sec.offsetTop - 120;
      if (window.scrollY >= offsetTop) {
        seccionActual = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('activo');
      if (link.getAttribute('href') === '#' + seccionActual) {
        link.classList.add('activo');
      }
    });
  }, { passive: true });
}

// ================================================================
// 10. INICIALIZACION PRINCIPAL
// ================================================================
function main() {
  // EVITAR EJECUCION SI EL DOM NO ESTA LISTO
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
}

// ARRANCAR
main();
