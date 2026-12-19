/* ChimiTraductor · Manual — índice, navegación y capturas */
(function () {
  'use strict';
  var contenido = document.getElementById('contenido');
  var toc = document.getElementById('toc');
  var indice = document.getElementById('indice');
  var menuBtn = document.getElementById('menu-btn');

  /* 1. Índice automático: los títulos principales con sus subtítulos */
  var raiz = document.createElement('ul');
  var actual = null, enlaces = [];
  contenido.querySelectorAll('h1, h2').forEach(function (h) {
    if (!h.id) return;
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + h.id; a.textContent = h.textContent; a.dataset.id = h.id;
    li.appendChild(a); enlaces.push(a);
    if (h.tagName === 'H1') { raiz.appendChild(li); actual = li; }
    else if (actual) {
      var sub = actual.querySelector('ul');
      if (!sub) { sub = document.createElement('ul'); actual.appendChild(sub); }
      sub.appendChild(li);
    }
  });
  toc.appendChild(raiz);

  /* 2. Sección activa mientras se lee */
  var titulos = Array.prototype.slice.call(contenido.querySelectorAll('h1[id], h2[id]'));
  function marcar() {
    var y = window.scrollY + 90, id = titulos.length ? titulos[0].id : '';
    for (var i = 0; i < titulos.length; i++) { if (titulos[i].offsetTop <= y) id = titulos[i].id; else break; }
    enlaces.forEach(function (a) {
      var on = a.dataset.id === id; a.classList.toggle('activo', on);
      if (on) {
        var li = a.parentElement, padre = li.parentElement.closest('li');
        toc.querySelectorAll('li.abierto').forEach(function (x) { x.classList.remove('abierto'); });
        (padre || li).classList.add('abierto');
        var r = a.getBoundingClientRect(), p = indice.getBoundingClientRect();
        if (r.top < p.top + 60 || r.bottom > p.bottom - 20) a.scrollIntoView({ block: 'center' });
      }
    });
    document.getElementById('subir').hidden = window.scrollY < 600;
  }
  var espera = null;
  window.addEventListener('scroll', function () {
    if (espera) return; espera = setTimeout(function () { espera = null; marcar(); }, 80);
  }, { passive: true });

  /* 3. Filtrar el índice */
  document.getElementById('buscar').addEventListener('input', function (e) {
    var q = e.target.value.trim().toLowerCase();
    toc.querySelectorAll(':scope > ul > li').forEach(function (li) {
      var ok = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
      li.classList.toggle('oculto', !ok);
      if (q && ok) li.classList.add('abierto');
    });
    if (!q) marcar();
  });

  /* 4. Menú en pantallas chicas */
  function menu(abrir) {
    indice.classList.toggle('abierto', abrir);
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  menuBtn.addEventListener('click', function () { menu(!indice.classList.contains('abierto')); });
  toc.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); visor.classList.remove('abierto'); } });

  /* 5. Capturas: si existe imagenes/captura-NNN.png se muestra; si no, queda el recuadro */
  document.querySelectorAll('figure.captura').forEach(function (fig) {
    var img = fig.querySelector('img');
    img.addEventListener('load', function () { fig.classList.add('con-imagen'); });
    img.src = 'imagenes/captura-' + fig.dataset.n + '.png';
  });

  /* 6. Ampliar una captura al hacer clic */
  var visor = document.createElement('div'); visor.id = 'visor';
  visor.innerHTML = '<img alt="">'; document.body.appendChild(visor);
  visor.addEventListener('click', function () { visor.classList.remove('abierto'); });
  contenido.addEventListener('click', function (e) {
    var i = e.target.closest('figure.captura.con-imagen img');
    if (i) { visor.firstChild.src = i.src; visor.firstChild.alt = i.alt; visor.classList.add('abierto'); }
  });

  /* 7. Volver arriba */
  document.getElementById('subir').addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  marcar();
})();
