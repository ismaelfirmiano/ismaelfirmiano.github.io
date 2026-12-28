/* Blog: busca nas publicações e envio de comentário para análise (FormSubmit). */
(function(){
  /* Busca: na lista do blog, filtra os cards pelo ?q= */
  var lista = document.getElementById('post-list'), inp = document.getElementById('busca'), res = document.getElementById('busca-res');
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var tags = document.getElementById('blog-tags'), tagAtual = '', pag = document.getElementById('paginacao'), POR = 12, pagina = 1;
  function paginar(){
    if (!lista || !pag) return;
    var vis = [].filter.call(lista.children, function(li){ return !li.hasAttribute('data-fora'); });
    var tot = Math.max(1, Math.ceil(vis.length / POR)); if (pagina > tot) pagina = tot;
    vis.forEach(function(li, i){ li.hidden = Math.floor(i / POR) + 1 !== pagina; });
    if (tot < 2) { pag.hidden = true; pag.innerHTML = ''; return; }
    var h = '<button type="button" class="pg" data-p="' + (pagina - 1) + '"' + (pagina === 1 ? ' disabled' : '') + '>Página anterior</button>';
    for (var n = 1; n <= tot; n++) h += '<button type="button" class="pg num" data-p="' + n + '"' + (n === pagina ? ' aria-current="page"' : '') + ' aria-label="Página ' + n + '">' + n + '</button>';
    h += '<button type="button" class="pg" data-p="' + (pagina + 1) + '"' + (pagina === tot ? ' disabled' : '') + '>Próxima página</button>';
    pag.innerHTML = h; pag.hidden = false;
  }
  function filtra(q){
    if (!lista) return;
    var termos = norm(q).split(/\s+/).filter(Boolean), n = 0, itens = lista.children;
    for (var i = 0; i < itens.length; i++) {
      var t = norm(itens[i].textContent), tg = ' ' + (itens[i].getAttribute('data-tags') || '') + ' ';
      var ok = termos.every(function(w){ return t.indexOf(w) > -1; }) && (!tagAtual || tg.indexOf(' ' + tagAtual + ' ') > -1);
      if (ok) { itens[i].removeAttribute('data-fora'); n++; } else { itens[i].setAttribute('data-fora', ''); itens[i].hidden = true; }
    }
    var nome = '';
    if (tags) [].forEach.call(tags.querySelectorAll('a'), function(a){
      var on = a.getAttribute('data-tag') === tagAtual; a.setAttribute('aria-current', on ? 'true' : 'false'); if (on && tagAtual) nome = a.textContent;
    });
    paginar();
    if (res) res.textContent = (termos.length || tagAtual) ? (n ? n + (n === 1 ? ' publicação' : ' publicações') + (nome ? ' com a tag ' + nome : '') + '.' : 'Nenhuma publicação encontrada. Tente outra palavra.') : '';
  }
  function url(){
    var p = new URLSearchParams(); if (inp && inp.value) p.set('q', inp.value); if (tagAtual) p.set('tag', tagAtual); if (pagina > 1) p.set('pagina', pagina);
    var s = p.toString(); history.replaceState(null, '', s ? '?' + s : location.pathname);
  }
  if (lista && inp) {
    var ps = new URLSearchParams(location.search), q = ps.get('q') || '';
    tagAtual = ps.get('tag') || ''; pagina = Math.max(1, parseInt(ps.get('pagina'), 10) || 1); inp.value = q; filtra(q);
    inp.addEventListener('input', function(){ pagina = 1; filtra(inp.value); });
    inp.form.addEventListener('submit', function(e){ e.preventDefault(); pagina = 1; filtra(inp.value); url(); });
    if (pag) pag.addEventListener('click', function(e){
      var b = e.target.closest('button[data-p]'); if (!b || b.disabled) return;
      pagina = +b.getAttribute('data-p'); paginar(); url();
      var topo = lista.getBoundingClientRect().top + window.pageYOffset - 120; window.scrollTo(0, topo);
    });
    if (tags) tags.addEventListener('click', function(e){
      var a = e.target.closest('a[data-tag]'); if (!a) return;
      e.preventDefault(); var t = a.getAttribute('data-tag'); tagAtual = (t === tagAtual) ? '' : t; pagina = 1; filtra(inp.value); url();
    });
  }

  /* Comentários: chegam por e-mail para aprovação */
  var f = document.getElementById('com-form');
  if (!f) return;
  var st = document.getElementById('com-status'), btn = document.getElementById('com-btn'), t0 = Date.now();
  function status(tipo, txt){ st.className = 'form-status ' + tipo; st.textContent = txt; }
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var fn = document.getElementById('com-nome'), fe = document.getElementById('com-email'), fm = document.getElementById('com-msg');
    var n = fn.value.trim(), em = fe.value.trim(), m = fm.value.trim(), bad = null;
    [fn, fe, fm].forEach(function(x){ x.removeAttribute('aria-invalid'); });
    if (!n) bad = [fn, 'Escreva o seu nome.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) bad = [fe, 'Escreva um e-mail válido.'];
    else if (m.length < 3) bad = [fm, 'Escreva o seu comentário.'];
    if (bad) { bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); status('err', bad[1]); return; }
    var ok = 'Recebemos o seu comentário. Ele está em análise e será publicado em até um dia útil.';
    if (document.getElementById('com-site').value || Date.now() - t0 < 4000) { status('ok', ok); f.reset(); return; }
    btn.disabled = true; btn.textContent = 'Enviando…'; status('', '');
    fetch('https://formsubmit.co/ajax/contato@firmiano.com.br', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify({publicacao: f.getAttribute('data-post'), endereco: location.href.split('#')[0], nome: n, email: em, comentario: m,
        _subject: 'Comentário para aprovar no blog: ' + n, _replyto: em, _template: 'table', _captcha: 'false'})
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return r.ok && String(j.success) === 'true'; }); })
      .then(function(enviado){ if (enviado) { status('ok', ok); f.reset(); } else status('err', 'O comentário não foi enviado. Tente de novo em alguns minutos.'); })
      .catch(function(){ status('err', 'O comentário não foi enviado porque a conexão falhou. Tente de novo.'); })
      .finally(function(){ btn.disabled = false; btn.textContent = 'Publicar'; });
  });
})();
