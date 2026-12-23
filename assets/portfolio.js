/* Portfólio: cada site de exemplo (*.firmiano.com.br) pergunta ao Portal Firmiano se está no ar.
   Se estiver fora do ar, o card fica só com a imagem, sem link. Se o portal não responder, nada muda. */
(function(){
  var cards = document.querySelectorAll('a.pf-card[href*=".firmiano.com.br"]');
  if (!cards.length || !window.fetch) return;
  function semLink(a){
    var d = document.createElement('div');
    d.className = a.className;
    while (a.firstChild) d.appendChild(a.firstChild);   // move os mesmos elementos (as animações seguem valendo)
    a.parentNode.replaceChild(d, a);
  }
  Array.prototype.forEach.call(cards, function(a){
    var host;
    try { host = new URL(a.href).hostname; } catch (e) { return; }
    fetch('https://portal.firmiano.com.br/publico/situacao?host=' + encodeURIComponent(host))
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(s){ if (s && (s.fora_do_ar || s.suspenso || s.cancelado)) semLink(a); })
      .catch(function(){});
  });
})();
