// Menú en celular, política de datos y tema del formulario. El sitio se puede leer sin este archivo.
(() => {
  document.documentElement.classList.add('js');
  const boton = document.querySelector('.menu'), nav = document.getElementById('nav');
  const pon = abierto => { nav.classList.toggle('abierto', abierto); boton.setAttribute('aria-expanded', abierto); };
  boton.addEventListener('click', () => pon(boton.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) pon(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('abierto')) { pon(false); boton.focus(); }
  });
  // Un enlace a la política la abre.
  const politica = () => {
    const d = /^#(politica|policy)$/.test(location.hash) && document.querySelector(location.hash);
    if (d) { d.open = true; d.scrollIntoView(); }
  };
  addEventListener('hashchange', politica); politica();
  document.querySelectorAll('a[href="#politica"],a[href="#policy"]').forEach(a => a.addEventListener('click', () => setTimeout(politica)));
  // El WhatsApp flotante aparece cuando no hay otro a la vista.
  const wa = document.querySelector('.wa'), vistos = new Set();
  const ojo = new IntersectionObserver(es => {
    es.forEach(e => vistos[e.isIntersecting ? 'add' : 'delete'](e.target));
    wa.classList.toggle('ver', !vistos.size);
  });
  document.querySelectorAll('.abre,.banda,.serv,.fin,#contacto,.pie').forEach(e => ojo.observe(e));
  // El botón de cada frente deja elegido su tema en el formulario.
  const tema = document.getElementById('tema');
  document.querySelectorAll('[data-tema]').forEach(a => a.addEventListener('click', () => { tema.selectedIndex = +a.dataset.tema; }));
})();
