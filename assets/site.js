(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/5521998908129';

  /* WhatsApp links */
  document.querySelectorAll('[data-wa]').forEach(function(a){
    a.href = WA + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
  });

  /* Menu */
  var nav = document.getElementById('nav'), burger = document.getElementById('burger');
  function closeMenu(){ nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); burger.setAttribute('aria-label', 'Abrir menu'); burger.textContent = 'Menu'; document.body.style.overflow = ''; }
  if (burger) {
    burger.addEventListener('click', function(){
      if (nav.classList.contains('open')) { closeMenu(); return; }
      nav.classList.add('open'); burger.setAttribute('aria-expanded', true); burger.setAttribute('aria-label', 'Fechar menu'); burger.textContent = 'Fechar';
      document.body.style.overflow = 'hidden';
    });
    document.querySelectorAll('#menu a').forEach(function(a){ a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); burger.focus(); } });
  }

  /* Hero: as linhas sobem depois que a fonte carrega */
  var hero = document.querySelector('.wl');
  function play(){ if (hero) hero.classList.add('ready'); }
  if (hero) {
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function(r){ setTimeout(r, 900); })]).then(function(){ requestAnimationFrame(play); });
    else play();
  }

  /* Hero: palavra da manchete que troca */
  var word = document.querySelector('.wl-word');
  if (word && !reduce) {
    var words = word.getAttribute('data-words').split('|'), wi = 0;
    setInterval(function(){
      word.classList.add('out');
      setTimeout(function(){
        wi = (wi + 1) % words.length;
        word.textContent = words[wi];
        word.classList.remove('out'); word.classList.add('in');
        void word.offsetWidth;
        word.classList.remove('in');
      }, 350);
    }, 2600);
  }

  /* Faixas verdes: rede de pontos; perto do mouse (ou do dedo) as linhas ficam amarelas */
  document.querySelectorAll('.wl, .page-hero, .cta, .trilha').forEach(function(box){
    var net = document.createElement('canvas');
    if (!net.getContext) return;
    net.className = 'net'; net.setAttribute('aria-hidden', 'true'); box.insertBefore(net, box.firstChild);
    var ctx = net.getContext('2d'), w = 0, h = 0, pts = [], mx = -9999, my = -9999, vis = true, raf = 0;
    function size(){
      var r = box.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      w = r.width; h = r.height; net.width = w * d; net.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(36, Math.min(110, Math.round(w * h / 9500)));
      while (pts.length < n) pts.push({x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: 1 + Math.random() * 1.6});
      pts.length = n;
    }
    function line(x1, y1, x2, y2, color, width){ ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    function frame(){
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) { p.vx *= -1; p.x = Math.max(0, Math.min(w, p.x)); }
          if (p.y < 0 || p.y > h) { p.vy *= -1; p.y = Math.max(0, Math.min(h, p.y)); }
        }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 135) line(p.x, p.y, q.x, q.y, 'rgba(0,0,0,' + (.45 * (1 - d / 135)) + ')', 1);
        }
        var md = Math.hypot(p.x - mx, p.y - my);
        if (md < 170) line(p.x, p.y, mx, my, 'rgba(255,255,0,' + (.75 * (1 - md / 170)) + ')', 1.2);
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      if (!reduce && vis) raf = requestAnimationFrame(frame);
    }
    function redraw(){ cancelAnimationFrame(raf); frame(); }
    size(); frame();
    window.addEventListener('resize', function(){ size(); redraw(); });
    box.addEventListener('pointermove', function(e){ var r = box.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (reduce) redraw(); });
    ['pointerleave', 'pointercancel'].forEach(function(ev){ box.addEventListener(ev, function(){ mx = my = -9999; if (reduce) redraw(); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !reduce) redraw(); }).observe(box);
  });

  /* Trilha: a linha amarela liga os pontos conforme a página rola ou o mouse passa */
  var trilha = document.querySelector('.nos');
  if (trilha) {
    var itens = trilha.querySelectorAll('li'), rolagem = 0, apontado = null;
    var pinta = function(){
      var p = apontado !== null ? apontado : rolagem;
      trilha.style.setProperty('--p', p);
      itens.forEach(function(li, i){ li.classList.toggle('on', p >= i / (itens.length - 1) - .001); });
    };
    var mede = function(){
      var r = trilha.getBoundingClientRect();
      rolagem = reduce ? 1 : Math.max(0, Math.min(1, (window.innerHeight * .95 - r.top) / (window.innerHeight * .45)));
      pinta();
    };
    itens.forEach(function(li, i){
      ['pointerenter', 'focus'].forEach(function(ev){ li.addEventListener(ev, function(){ apontado = i / (itens.length - 1); pinta(); }); });
      ['pointerleave', 'blur'].forEach(function(ev){ li.addEventListener(ev, function(){ apontado = null; pinta(); }); });
    });
    window.addEventListener('scroll', mede, {passive: true}); window.addEventListener('resize', mede);
    trilha.classList.add('viva'); mede();
  }

  /* Números que contam ao aparecer */
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return; co.unobserve(e.target);
      var el = e.target, end = +el.getAttribute('data-count'), start = end > 1000 ? end - 30 : 0, t = null;
      requestAnimationFrame(function step(now){ t = t || now; var k = Math.min(1, (now - t) / 1200); el.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); });
    }); }, {threshold: .6});
    document.querySelectorAll('[data-count]').forEach(function(el){ co.observe(el); });
  }

  /* Pergunta apontada pelo endereço já abre */
  function openHash(){ var t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; }
  openHash(); window.addEventListener('hashchange', openHash);

  /* Entradas: cada parte de uma seção entra uma vez, em sequência */
  var rev = document.querySelectorAll('[data-reveal]');
  rev.forEach(function(el){
    if (el.style.getPropertyValue('--d')) return;
    var sib = Array.prototype.filter.call(el.parentNode.children, function(c){ return c.hasAttribute('data-reveal'); });
    var i = sib.indexOf(el); if (i > 0) el.style.setProperty('--d', Math.min(i * 0.07, 0.42).toFixed(2) + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -6% 0px', threshold:.08});
    rev.forEach(function(el){ io.observe(el); });
  } else rev.forEach(function(el){ el.classList.add('in'); });

  /* Pedido vindo de um botão: já chega escrito no formulário */
  var pedido = new URLSearchParams(location.search).get('pedido'), campo = document.getElementById('c-msg');
  if (pedido && campo && !campo.value) campo.value = pedido.slice(0, 200);

  /* Contact form: envio direto (FormSubmit) */
  var cf = document.getElementById('contact-form'), cBtn = document.getElementById('c-btn'), cSt = document.getElementById('c-status'), t0 = Date.now();

  /* Telefone: (DD) 0000-0000 para fixo e (DD) 90000-0000 para celular */
  var tf = document.getElementById('c-tel');
  function digitos(v){
    var d = v.replace(/\D/g, '');
    if (/^\s*\+\s*55/.test(v) || (d.length > 11 && d.slice(0, 2) === '55')) d = d.slice(2);
    return d.slice(0, d.charAt(2) === '9' ? 11 : 10);
  }
  function formata(d){
    if (d.length < 3) return d ? '(' + d : '';
    var corte = d.charAt(2) === '9' ? 7 : 6;
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, corte) + (d.length > corte ? '-' + d.slice(corte) : '');
  }
  if (tf) {
    var antes = '';
    tf.addEventListener('input', function(e){
      var v = tf.value, pos = tf.selectionStart, n = v.slice(0, pos).replace(/\D/g, '').length, d = digitos(v);
      /* apagar um parêntese, espaço ou traço apaga o número antes dele */
      if (e.inputType === 'deleteContentBackward' && d === antes && n > 0) { d = d.slice(0, n - 1) + d.slice(n); n--; }
      var novo = formata(d), i = 0;
      for (var c = 0; i < novo.length && c < n; i++) if (/\d/.test(novo.charAt(i))) c++;
      tf.value = novo; antes = d;
      if (document.activeElement === tf) tf.setSelectionRange(i, i);
    });
    tf.form.addEventListener('reset', function(){ antes = ''; });
  }
  if (cf) {
  function status(type, html){ cSt.className = 'form-status ' + type; cSt.innerHTML = html; }
  var FALLBACK = ' Se preferir, chame no <a href="https://wa.me/5521998908129" target="_blank" rel="noopener">WhatsApp</a> ou escreva para <a href="mailto:contato@firmiano.com.br">contato@firmiano.com.br</a>.';
  cf.addEventListener('submit', function(e){
    e.preventDefault();
    var fN = document.getElementById('c-name'), fE = document.getElementById('c-email'), fM = document.getElementById('c-msg'), fT = document.getElementById('c-tel');
    var n = fN.value.trim(), em = fE.value.trim(), m = fM.value.trim(), tel = fT.value.trim(), dig = tel.replace(/\D/g, ''), bad = null;
    [fN, fE, fT, fM].forEach(function(f){ f.removeAttribute('aria-invalid'); });
    if (!n) bad = [fN, 'Escreva o seu nome.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) bad = [fE, 'Escreva um e-mail válido, como voce@empresa.com.br.'];
    else if (tel && dig.length !== (dig.charAt(2) === '9' ? 11 : 10)) bad = [fT, 'Escreva o telefone com DDD, ou deixe em branco.'];
    else if (m.length < 5) bad = [fM, 'Escreva a sua mensagem.'];
    if (bad) { bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); status('err', bad[1]); return; }
    if (document.getElementById('c-site').value || Date.now() - t0 < 3000) { status('ok', 'Mensagem enviada. Respondemos em até 1 dia útil.'); cf.reset(); return; }
    cBtn.disabled = true; cBtn.textContent = 'Enviando…'; status('', '');
    fetch('https://formsubmit.co/ajax/contato@firmiano.com.br', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify({nome: n, email: em, telefone: tel || 'não informado', mensagem: m, _subject: 'Contato pelo site: ' + n, _replyto: em, _template: 'table', _captcha: 'false'})
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return {ok: r.ok, j: j}; }); })
      .then(function(res){
        if (res.ok && String(res.j.success) === 'true') { status('ok', 'Mensagem enviada. Respondemos no e-mail ' + em.replace(/[<>&"]/g, '') + ' em até 1 dia útil.'); cf.reset(); }
        else status('err', 'A mensagem não foi enviada.' + FALLBACK);
      })
      .catch(function(){ status('err', 'A mensagem não foi enviada porque a conexão falhou.' + FALLBACK); })
      .finally(function(){ cBtn.disabled = false; cBtn.textContent = 'Enviar mensagem'; });
  });
  }

})();

(function(){
  var form=document.getElementById('dom-form'), input=document.getElementById('dom-input'),
      btn=document.getElementById('dom-btn'), out=document.getElementById('dom-out');
  if(!form) return;
  var SUF=['oficial','digital','online','web','site','br','brasil'];
  function names(raw){
    var v=String(raw||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\.(com\.br|net\.br|com|net|org|br)$/,'');
    v=v.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/&/g,' e ');
    var words=v.replace(/[^a-z0-9\s-]/g,'').split(/[\s-]+/).filter(Boolean);
    var joined=words.join('');
    if(joined.length<2||joined.length>50) return null;
    return {joined:joined, hyphen:words.length>1?words.join('-'):null};
  }
  function tfetch(url,opts){
    var c=new AbortController(), t=setTimeout(function(){c.abort();},8000);
    opts=opts||{}; opts.signal=c.signal;
    return fetch(url,opts).finally(function(){clearTimeout(t);});
  }
  function doh(host){
    return tfetch('https://dns.google/resolve?name='+encodeURIComponent(host)+'&type=NS')
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .catch(function(){return tfetch('https://cloudflare-dns.com/dns-query?name='+encodeURIComponent(host)+'&type=NS',{headers:{Accept:'application/dns-json'}}).then(function(r){if(!r.ok)throw 0;return r.json();});})
      .then(function(j){return j.Status===3?'free':(j.Status===0?'taken':'unk');})
      .catch(function(){return 'unk';});
  }
  function rdap(url){
    return tfetch(url,{headers:{Accept:'application/rdap+json, application/json'}})
      .then(function(r){return r.status===404?'free':(r.status===200?'taken':'unk');})
      .catch(function(){return 'unk';});
  }
  function el(tag,cls,text){var e=document.createElement(tag); if(cls)e.className=cls; if(text!=null)e.textContent=text; return e;}
  function pill(st,free){ return el('span','pill '+st,{free:free||'Disponível',taken:'Já registrado',unk:'Não foi possível verificar'}[st]); }
  function want(domain){
    var a=el('a','dom-want','Quero este domínio');
    a.href='/contato?pedido='+encodeURIComponent('Quero registrar o domínio '+domain+' e fazer o meu site.')+'#formulario';
    return a;
  }
  function row(domain,st,freeLabel,i){
    var li=el('li'); li.style.animationDelay=(i||0)*0.05+'s'; li.appendChild(el('span','n',domain));
    var r=el('span','r'); r.appendChild(pill(st,freeLabel)); if(st==='free') r.appendChild(want(domain));
    li.appendChild(r); return li;
  }
  function render(base,res,vars){
    out.textContent='';
    var main=base+'.com.br', card=el('div','dom-main');
    card.appendChild(el('div','dom-name',main)); card.appendChild(pill(res.br,'Parece disponível'));
    card.appendChild(el('p','dom-sub',{
      free:'Esse endereço parece livre. Antes de registrar para você, confirmamos a disponibilidade no Registro.br.',
      taken:'Esse .com.br já tem dono. Veja as alternativas abaixo.',
      unk:'Não foi possível consultar agora. Tente de novo em instantes ou fale com a gente.'}[res.br]));
    if(res.br==='free'){var b=want(main); b.className='btn'; b.textContent='Quero este domínio'; card.appendChild(b);}
    out.appendChild(card);
    out.appendChild(el('h3','dom-h','Mesmo nome em outras terminações'));
    var ul=el('ul','dom-list');
    ul.appendChild(row(base+'.com',res.com,null,0)); ul.appendChild(row(base+'.net',res.net,null,1)); ul.appendChild(row(base+'.org',res.org,null,2));
    out.appendChild(ul);
    if(vars){
      out.appendChild(el('h3','dom-h','Variações disponíveis com .com.br'));
      if(vars.length){ var vl=el('ul','dom-list'); vars.forEach(function(d,i){vl.appendChild(row(d,'free','Parece disponível',i));}); out.appendChild(vl); }
      else out.appendChild(el('p','dom-sub','Não encontramos variações livres automaticamente. Fale com a gente que ajudamos a achar um bom nome.'));
    }
  }
  function run(raw){
    var n=names(raw);
    if(!n){ out.textContent=''; out.appendChild(el('p','dom-sub','Digite o nome da sua empresa, com 2 a 50 letras ou números.')); input.focus(); return; }
    btn.disabled=true; btn.textContent='Consultando…';
    var base=n.joined;
    Promise.all([
      doh(base+'.com.br'),
      rdap('https://rdap.verisign.com/com/v1/domain/'+encodeURIComponent(base)+'.com'),
      rdap('https://rdap.verisign.com/net/v1/domain/'+encodeURIComponent(base)+'.net'),
      rdap('https://rdap.publicinterestregistry.org/rdap/domain/'+encodeURIComponent(base)+'.org')
    ]).then(function(r){
      var res={br:r[0],com:r[1],net:r[2],org:r[3]};
      if(res.br==='free'){render(base,res,null);return;}
      var cands=[]; if(n.hyphen) cands.push(n.hyphen);
      SUF.forEach(function(s){cands.push(base+s);});
      cands=cands.filter(function(c){return c.length<=63;});
      return Promise.all(cands.map(function(c){return doh(c+'.com.br').then(function(st){return st==='free'?c+'.com.br':null;});}))
        .then(function(list){render(base,res,list.filter(Boolean).slice(0,6));});
    }).catch(function(){
      out.textContent=''; out.appendChild(el('p','dom-sub','Não foi possível consultar agora. Tente de novo em instantes.'));
    }).finally(function(){btn.disabled=false; btn.textContent='Consultar';});
  }
  form.addEventListener('submit',function(e){e.preventDefault(); run(input.value);});
  var q=new URLSearchParams(location.search).get('q');
  if(q && !form.hasAttribute('action')){ input.value=q; run(q); }
})();

/* Portfólio: mostra os demais projetos ao pedir */
(function(){
  var b = document.getElementById('pf-more'), g = document.getElementById('pf-grid');
  if (!b || !g) return;
  b.addEventListener('click', function(){
    g.classList.add('pf-open'); b.setAttribute('aria-expanded','true');
    var first = g.querySelector('.pf-extra'); if (first) first.querySelector('.btn') && first.focus({preventScroll:true});
  });
})();

/* Menu acompanha a rolagem: some ao descer, volta ao subir */
(function(){
  var nav = document.getElementById('nav'); if (!nav) return;
  var last = window.scrollY, ticking = false;
  function upd(){
    var y = window.scrollY;
    nav.classList.toggle('solid', y > 40);
    if (y > 160 && y > last + 4) nav.classList.add('hide');
    else if (y < last - 4 || y <= 160) nav.classList.remove('hide');
    last = y; ticking = false;
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, {passive:true});
  nav.addEventListener('focusin', function(){ nav.classList.remove('hide'); });
  upd();
})();
