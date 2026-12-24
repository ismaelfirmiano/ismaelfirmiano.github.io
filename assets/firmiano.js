/* Firmiano: menu que acompanha a rolagem, portfólio e entradas com GSAP.
   Uma curva só (expo.out) e uma direção só: de baixo para cima. Sem GSAP, tudo aparece normalmente. */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var EASE = 'expo.out';

  /* Títulos: cada palavra sobe de dentro de uma máscara */
  function words(el){
    var out = [];
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(c){
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(part){
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var m = document.createElement('span'), i = document.createElement('span');
            m.className = 'mk'; i.textContent = part; m.appendChild(i); frag.appendChild(m); out.push(i);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
    return out;
  }
  var intro = document.documentElement.classList.contains('intro') ? 1.15 : 0.1;
  document.querySelectorAll('.hero:not(#hero) h1').forEach(function(h){  /* a Hero da página inicial abre parada, sem animação */
    gsap.from(words(h), {yPercent: 110, duration: 1.1, ease: EASE, stagger: .05, delay: intro});
    var rest = h.parentNode.querySelectorAll('.lead, .btns, .hero-note');
    gsap.from(rest, {y: 18, opacity: 0, duration: .7, ease: EASE, stagger: .08, delay: intro + .35});
  });
  document.querySelectorAll('.s h2, .cta h2').forEach(function(h){
    gsap.from(words(h), {yPercent: 110, duration: 1.1, ease: EASE, stagger: .04, scrollTrigger: {trigger: h, start: 'top 88%', once: true}});
  });

  /* Imagens: abrem de baixo para cima e assentam com um leve zoom */
  document.querySelectorAll('.pf-img').forEach(function(box){
    var img = box.querySelector('img');
    gsap.fromTo(box, {clipPath: 'inset(100% 0 0 0 round 16px)'}, {clipPath: 'inset(0% 0 0 0 round 16px)', duration: 1.1, ease: EASE, scrollTrigger: {trigger: box, start: 'top 90%', once: true}, onComplete: function(){ box.style.clipPath = ''; }});
    if (img) gsap.from(img, {scale: 1.12, duration: 1.6, ease: EASE, scrollTrigger: {trigger: box, start: 'top 90%', once: true}, clearProps: 'transform'});
  });

  /* Blocos e números: entram em sequência curta, uma vez */
  document.querySelectorAll('.blocks, .plans, .nums, .cols, .faq, .ch').forEach(function(g){
    gsap.from(g.children, {y: 28, opacity: 0, duration: .7, ease: EASE, stagger: .07, scrollTrigger: {trigger: g, start: 'top 85%', once: true}, clearProps: 'transform,opacity'});
  });
})();
