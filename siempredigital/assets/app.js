/* Siempre Digital: sin librerías externas, sin cookies, sin guardar nada. */
(function () {
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  /* Buscador de la portada: filtra las tarjetas en el propio móvil. */
  var q = document.getElementById('buscar');
  if (q) {
    var tarjetas = [].slice.call(document.querySelectorAll('[data-texto]'));
    var vacio = document.getElementById('vacio');
    q.addEventListener('input', function () {
      var t = norm(q.value.trim());
      var n = 0;
      tarjetas.forEach(function (c) {
        var ok = !t || norm(c.getAttribute('data-texto')).indexOf(t) > -1;
        c.hidden = !ok;
        if (ok) n++;
      });
      if (vacio) vacio.hidden = n > 0;
    });
  }

  /* Test de la guía: las respuestas no se envían ni se guardan en ningún sitio. */
  var preguntas = [].slice.call(document.querySelectorAll('.q[data-correcta]'));
  if (preguntas.length) {
    var hechas = 0, aciertos = 0;
    var res = document.getElementById('resultado');
    preguntas.forEach(function (p) {
      var botones = [].slice.call(p.querySelectorAll('.opt'));
      botones.forEach(function (b) {
        b.addEventListener('click', function () {
          if (p.getAttribute('data-hecha')) return;
          p.setAttribute('data-hecha', '1');
          var bien = p.getAttribute('data-correcta');
          botones.forEach(function (x) {
            x.disabled = true;
            if (x.getAttribute('data-o') === bien) x.classList.add('ok');
          });
          if (b.getAttribute('data-o') === bien) { aciertos++; }
          else { b.classList.add('mal'); }
          var ex = p.querySelector('.explica');
          if (ex) ex.hidden = false;
          hechas++;
          if (hechas === preguntas.length && res) {
            res.hidden = false;
            res.textContent = 'Has acertado ' + aciertos + ' de ' + preguntas.length + '. ' +
              'Si alguna vez dudas de un mensaje, la regla vale siempre: no pagues y comprueba por otro canal.';
          }
        });
      });
    });
  }
})();
