/* Firmiano: menu que acompanha a rolagem e "ver mais" do portfólio. O conteúdo aparece parado, sem animação de entrada. */
(function(){
  var nav = document.getElementById('nav');

  /* Menu: transparente no topo, verde ao rolar; some ao descer e volta ao subir */
  if (nav) {
    var last = window.scrollY, ticking = false;
    var upd = function(){
      var y = window.scrollY;
      nav.classList.toggle('solid', y > 24);
      if (!nav.classList.contains('open')) {
        if (y > 180 && y > last + 4) nav.classList.add('hide');
        else if (y < last - 4 || y <= 180) nav.classList.remove('hide');
      }
      last = y; ticking = false;
    };
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, {passive: true});
    nav.addEventListener('focusin', function(){ nav.classList.remove('hide'); });
    upd();
  }

  /* Portfólio: mostra os demais projetos ao pedir */
  var more = document.getElementById('pf-more'), grid = document.getElementById('pf-grid');
  if (more && grid) more.addEventListener('click', function(){
    grid.classList.add('pf-open'); more.setAttribute('aria-expanded', 'true');
    var first = grid.querySelector('.pf-extra'); if (first) first.focus({preventScroll: true});
  });
})();
