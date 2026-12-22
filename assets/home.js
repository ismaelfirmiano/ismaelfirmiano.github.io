/* Página inicial: movimento com GSAP.
   Uma só curva de entrada (expo.out), três durações (.35, .7, 1.1 s) e uma só direção: de baixo para cima. */
(function(){
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var root = document.documentElement, nav = document.getElementById('nav');
  root.classList.add('gs');
  var EASE = 'expo.out';

  /* Menu: transparente no topo, verde depois; some ao descer e volta ao subir */
  var lastY = window.scrollY;
  function navState(){
    var y = window.scrollY, hero = document.getElementById('hero');
    var past = y > 24;
    nav.classList.toggle('solid', past);
    if (!nav.classList.contains('open') && !document.body.style.overflow) {
      nav.classList.toggle('hide', y > lastY && y > (hero ? hero.offsetHeight * .35 : 200));
    }
    lastY = y;
  }
  window.addEventListener('scroll', navState, {passive: true}); navState();
  nav.addEventListener('focusin', function(){ nav.classList.remove('hide'); });

  /* Quebra um título em palavras, cada uma dentro de uma máscara */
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
            m.className = 'mk'; i.className = 'mk-in'; i.textContent = part; m.appendChild(i); frag.appendChild(m); out.push(i);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
    return out;
  }

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function(){

    /* Abertura: o menu desce depois da manchete */
    gsap.from(nav.querySelector('.nav-in'), {yPercent: -60, autoAlpha: 0, duration: 1.1, ease: EASE, delay: .15, clearProps: 'all'});

    /* Ao rolar, a manchete sobe um pouco mais devagar que a página e perde força */
    gsap.to('.wl-main', {yPercent: -14, autoAlpha: .2, ease: 'none', scrollTrigger: {trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .5}});

    /* Títulos das seções: palavra por palavra */
    document.querySelectorAll('#portfolio h2, #nums-h, #trilha-h, #serv-h, #faq-h, #contact-h').forEach(function(h){
      var w = words(h);
      gsap.from(w, {yPercent: 110, duration: 1.1, ease: EASE, stagger: .06, scrollTrigger: {trigger: h, start: 'top 85%', once: true}});
    });

    /* Portfólio: a imagem se abre de baixo para cima e assenta */
    gsap.utils.toArray('.feat-card').forEach(function(card, i){
      var tl = gsap.timeline({delay: i * .12, scrollTrigger: {trigger: card, start: 'top 85%', once: true}});
      tl.fromTo(card.querySelector('.feat-shot'), {clipPath: 'inset(100% 0% 0% 0% round 14px)'}, {clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.1, ease: EASE, clearProps: 'clipPath'})
        .from(card.querySelector('.feat-shot img'), {scale: 1.18, duration: 1.4, ease: EASE, clearProps: 'transform'}, 0)
        .from(card.querySelectorAll('h3, .feat-link'), {y: 24, autoAlpha: 0, duration: .7, ease: EASE, stagger: .08}, .35);
    });
    gsap.from('#portfolio .feat-more .btn', {y: 24, autoAlpha: 0, duration: .7, ease: EASE, scrollTrigger: {trigger: '#portfolio .feat-more', start: 'top 90%', once: true}});

    /* Etapas: textos sobem na ordem da linha */
    gsap.from('.nos li h3, .nos li p', {y: 18, autoAlpha: 0, duration: .7, ease: EASE, stagger: .06, scrollTrigger: {trigger: '.nos', start: 'top 80%', once: true}});

    /* Números: contam até o valor quando a seção aparece */
    gsap.utils.toArray('#numeros [data-count]').forEach(function(el){
      var to = +el.getAttribute('data-count'), from = +(el.getAttribute('data-from') || 0), o = {v: from};
      el.textContent = from;
      gsap.to(o, {v: to, duration: 1.8, ease: 'power3.out', snap: {v: 1}, scrollTrigger: {trigger: '#numeros', start: 'top 80%', once: true},
        onUpdate: function(){ el.textContent = Math.round(o.v); }});
    });
    gsap.from('#numeros li > span', {y: 16, autoAlpha: 0, duration: .7, ease: EASE, stagger: .08, scrollTrigger: {trigger: '#numeros', start: 'top 80%', once: true}});

    /* O que fazemos: os cartões sobem em sequência */
    ScrollTrigger.batch('.home-svc .svc', {start: 'top 90%', once: true, onEnter: function(els){
      els.forEach(function(el){ el.classList.add('nt'); });
      gsap.from(els, {y: 32, autoAlpha: 0, duration: .7, ease: EASE, stagger: .07, clearProps: 'transform,opacity,visibility', onComplete: function(){ els.forEach(function(el){ el.classList.remove('nt'); }); }});
    }});
    gsap.from('.home-svc .feat-more .btn', {y: 24, autoAlpha: 0, duration: .7, ease: EASE, scrollTrigger: {trigger: '.home-svc .feat-more', start: 'top 92%', once: true}});

    /* Perguntas: cada uma sobe ao entrar */
    ScrollTrigger.batch('#faq .qa', {start: 'top 92%', once: true, onEnter: function(els){
      gsap.from(els, {y: 20, autoAlpha: 0, duration: .7, ease: EASE, stagger: .06, clearProps: 'transform,opacity,visibility'});
    }});

    /* Contato: campos entram em sequência */
    gsap.from('#contact-form > .field, #contact-form > .btn', {y: 20, autoAlpha: 0, duration: .7, ease: EASE, stagger: .06, scrollTrigger: {trigger: '#contact-form', start: 'top 85%', once: true}});

    /* Faixa de sites: anda devagar, acelera um pouco com a rolagem e para quando o mouse está em cima */
    var track = document.querySelector('.reel-track'), reel = document.querySelector('.reel');
    if (track) {
      track.classList.add('gs-drift');
      var drift = gsap.to(track, {xPercent: -50, x: -4, duration: 310, ease: 'none', repeat: -1});
      var boost = {v: 1}, hover = false;
      ScrollTrigger.create({trigger: reel, start: 'top bottom', end: 'bottom top',
        onToggle: function(s){ s.isActive ? drift.play() : drift.pause(); },
        onUpdate: function(s){
          if (hover) return;
          var v = gsap.utils.clamp(1, 14, 1 + Math.abs(s.getVelocity()) / 120);
          if (v > boost.v) gsap.to(boost, {v: v, duration: .2, overwrite: true, onUpdate: function(){ drift.timeScale(boost.v); }, onComplete: function(){
            gsap.to(boost, {v: 1, duration: 1.1, ease: 'power2.out', onUpdate: function(){ drift.timeScale(boost.v); }});
          }});
        }});
      reel.addEventListener('pointerenter', function(){ hover = true; gsap.to(boost, {v: 0, duration: .7, ease: 'power2.out', overwrite: true, onUpdate: function(){ drift.timeScale(boost.v); }}); });
      reel.addEventListener('pointerleave', function(){ hover = false; gsap.to(boost, {v: 1, duration: .7, ease: 'power2.in', overwrite: true, onUpdate: function(){ drift.timeScale(boost.v); }}); });
    }

    return function(){ if (track) track.classList.remove('gs-drift'); };
  });

  /* Fontes e imagens mudam a altura das seções: recalcula as posições depois que carregam */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
  window.addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
