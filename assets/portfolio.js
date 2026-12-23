/* Portfólio: a lista vem do Portal Firmiano (nome, print, link, mostrar ou não, no ar ou não).
   O site só lê essa lista. A última lista lida fica guardada no navegador; se o portal não responder,
   vale a guardada; sem nenhuma, os cards da página ficam como estão. */
(function(){
  var grid = document.getElementById('pf-grid');
  if (!grid || !window.fetch) return;
  var API = 'https://portal.firmiano.com.br/publico/portfolio', CHAVE = 'firmiano-portfolio', VISIVEIS = 9;

  function hostDe(el){ try { return new URL(el.getAttribute('href') || el.getAttribute('data-host') || '').hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function semLink(a){
    if (a.tagName !== 'A') return a;
    var d = document.createElement('div');
    d.className = a.className;
    d.setAttribute('data-host', a.getAttribute('href'));
    while (a.firstChild) d.appendChild(a.firstChild);   // move os mesmos elementos (as animações seguem valendo)
    a.parentNode.replaceChild(d, a);
    return d;
  }
  function img(src, alt, w, h){
    var i = document.createElement('img');
    i.src = src; i.alt = alt; i.width = w; i.height = h; i.loading = 'lazy';
    return i;
  }
  function novoCard(it){
    var c = document.createElement(it.no_ar ? 'a' : 'div');
    c.className = 'pf-card';
    if (it.no_ar) { c.href = it.url; c.target = '_blank'; c.rel = 'noopener'; } else c.setAttribute('data-host', it.url);
    var box = document.createElement('span'); box.className = 'pf-img';
    box.appendChild(img(it.img, 'Página inicial do site ' + it.titulo, 1440, 900));
    var cel = document.createElement('span'); cel.className = 'pf-cel'; cel.setAttribute('aria-hidden', 'true');
    cel.appendChild(img(it.img_celular, '', 750, 1334));
    box.appendChild(cel); c.appendChild(box);
    var h = document.createElement('h3'); h.textContent = it.titulo; c.appendChild(h);
    if (it.descricao) { var p = document.createElement('p'); p.textContent = it.descricao; c.appendChild(p); }
    return c;
  }
  function contar(){
    var cards = grid.querySelectorAll('.pf-card'), n = cards.length;
    Array.prototype.forEach.call(cards, function(c, i){ c.classList.toggle('pf-extra', i >= VISIVEIS); });
    var sub = document.querySelector('.pf-sub p');
    if (sub) sub.textContent = sub.textContent.replace(/^\d+/, String(n));
    var mais = document.getElementById('pf-more');
    if (mais) {
      mais.textContent = mais.textContent.replace(/\d+/, String(Math.max(n - VISIVEIS, 0)));
      mais.parentNode.style.display = n <= VISIVEIS ? 'none' : '';
    }
  }
  function aplicar(d){
    if (!d || !d.itens) return;
    var cards = {};
    Array.prototype.forEach.call(document.querySelectorAll('.pf-card'), function(c){ var h = hostDe(c); if (h) cards[h] = c; });
    var novos = [];
    d.itens.forEach(function(it){
      var c = cards[it.host];
      if (c) {
        if (!it.mostrar) c.parentNode.removeChild(c);
        else if (!it.no_ar) semLink(c);
      } else if (it.mostrar && it.img && it.img_celular) novos.push(novoCard(it));
    });
    (d.fora || []).forEach(function(h){ if (cards[h] && cards[h].parentNode) semLink(cards[h]); });
    for (var i = novos.length - 1; i >= 0; i--) grid.insertBefore(novos[i], grid.firstChild);   // os mais novos primeiro
    contar();
    if (novos.length && window.gsap) gsap.from(novos, {opacity: 0, y: 24, duration: .7, ease: 'expo.out', stagger: .06, clearProps: 'transform,opacity'});
  }
  function guardada(){ try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }

  var ctrl = window.AbortController ? new AbortController() : null;
  var tempo = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 5000);
  fetch(API, ctrl ? {signal: ctrl.signal} : {})
    .then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(d){ clearTimeout(tempo); try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} aplicar(d); })
    .catch(function(){ clearTimeout(tempo); aplicar(guardada()); });
})();
