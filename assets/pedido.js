/* Página de pedido: plano, dados do negócio, dia e faixa de horário para a ligação.
   O pedido chega por e-mail pelo FormSubmit, o mesmo serviço do formulário de contato. */
(function(){
  var form = document.getElementById('ord-form');
  if (!form) return;
  var t0 = Date.now();
  var PLANS = {
    'landing':          {nome: 'Landing page', preco: 'R$ 690', depois: 'R$ 1.290', ex: 'Pronto em até 1 dia útil.', inicio: 1},
    'landing-emails':   {nome: 'Landing page + e-mails', preco: 'R$ 990', depois: 'R$ 1.690', ex: 'Pronto em até 1 dia útil.', inicio: 1},
    'wordpress':        {nome: 'Site WordPress', preco: 'R$ 1.450', depois: 'R$ 2.490', ex: 'Um exemplo de várias páginas, pronto em até 2 dias úteis.', inicio: 2},
    'wordpress-emails': {nome: 'Site WordPress + e-mails', preco: 'R$ 1.700', depois: 'R$ 2.890', ex: 'Um exemplo de várias páginas, pronto em até 2 dias úteis.', inicio: 2}
  };
  /* Feriados nacionais de data fixa (mês-dia) */
  var FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function util(d){ var w = d.getDay(), md = pad(d.getMonth() + 1) + '-' + pad(d.getDate()); return w > 0 && w < 6 && FERIADOS.indexOf(md) < 0; }
  function proximos(inicio, qtd){
    var out = [], d = new Date(), pulados = 0;
    d.setHours(12, 0, 0, 0);
    while (out.length < qtd) {
      d.setDate(d.getDate() + 1);
      if (!util(d)) continue;
      if (pulados < inicio - 1) { pulados++; continue; }
      out.push(new Date(d));
    }
    return out;
  }
  var $ = function(id){ return document.getElementById(id); };
  var daysBox = $('o-days'), st = $('o-status'), btn = $('o-btn');

  function plano(){ var r = form.querySelector('input[name="plano"]:checked'); return r ? r.value : 'landing'; }
  function desenhaDias(){
    var p = PLANS[plano()], marcado = form.querySelector('input[name="dia"]:checked'), antes = marcado ? marcado.value : '';
    daysBox.innerHTML = '';
    proximos(p.inicio, 5).forEach(function(d){
      var txt = DIAS[d.getDay()] + ', ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1);
      var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      i.type = 'radio'; i.name = 'dia'; i.value = txt; if (txt === antes) i.checked = true;
      s.textContent = txt.charAt(0).toUpperCase() + txt.slice(1);
      l.appendChild(i); l.appendChild(s); daysBox.appendChild(l);
    });
  }
  function resumo(){
    var p = PLANS[plano()];
    $('sum-plan').textContent = p.nome;
    $('sum-price').textContent = p.preco;
    $('sum-note').textContent = 'Valor de lançamento para pedidos até 31/01/2027. Depois, ' + p.depois + '.';
    $('sum-ex').textContent = p.ex;
    desenhaDias();
  }

  var q = new URLSearchParams(location.search).get('plano');
  var ini = form.querySelector('input[name="plano"][value="' + (PLANS[q] ? q : 'landing') + '"]');
  ini.checked = true;
  form.querySelectorAll('input[name="plano"]').forEach(function(r){ r.addEventListener('change', resumo); });
  resumo();

  function status(type, html){ st.className = 'form-status ' + type; st.innerHTML = html; }
  var FALLBACK = ' Se preferir, chame no <a href="https://wa.me/5521998908129" target="_blank" rel="noopener">WhatsApp</a>.';

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = function(id){ return $(id).value.trim(); };
    var dia = form.querySelector('input[name="dia"]:checked'), faixa = form.querySelector('input[name="faixa"]:checked');
    var tel = v('c-tel'), dig = tel.replace(/\D/g, ''), bad = null;
    form.querySelectorAll('[aria-invalid]').forEach(function(f){ f.removeAttribute('aria-invalid'); });
    if (!v('o-neg')) bad = [$('o-neg'), 'Escreva o nome do negócio.'];
    else if (!v('o-seg')) bad = [$('o-seg'), 'Conte o que o seu negócio faz.'];
    else if (!v('o-cid')) bad = [$('o-cid'), 'Escreva a cidade e o estado.'];
    else if (v('o-srv').length < 3) bad = [$('o-srv'), 'Liste os serviços ou produtos principais.'];
    else if (!dia) bad = [daysBox.querySelector('input'), 'Escolha o dia da ligação.'];
    else if (!faixa) bad = [form.querySelector('input[name="faixa"]'), 'Escolha o horário da ligação.'];
    else if (!v('o-nome')) bad = [$('o-nome'), 'Escreva o seu nome.'];
    else if (dig.length !== (dig.charAt(2) === '9' ? 11 : 10)) bad = [$('c-tel'), 'Escreva o WhatsApp com DDD.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('o-mail'))) bad = [$('o-mail'), 'Escreva um e-mail válido, como voce@empresa.com.br.'];
    if (bad) { if (bad[0].type !== 'radio') bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); status('err', bad[1]); return; }

    var p = PLANS[plano()], quando = dia.value + ', ' + faixa.value;
    var ehLanding = plano().indexOf('landing') === 0;
    var msg = ehLanding
      ? 'Seu exemplo fica pronto em até 1 dia útil, e ligamos para você na ' + quando + ' para mostrar.'
      : 'Preparamos um exemplo de várias páginas e ligamos para você na ' + quando + ' para mostrar e combinar os detalhes.';
    function feito(){
      form.reset(); $('order').hidden = true;
      $('done-text').textContent = msg + ' Nada foi cobrado.';
      var d = $('ord-done'); d.hidden = false; d.focus(); d.scrollIntoView({block: 'center'});
    }
    if ($('o-site').value || Date.now() - t0 < 3000) { feito(); return; }
    btn.disabled = true; btn.textContent = 'Enviando…'; status('', '');
    fetch('https://formsubmit.co/ajax/contato@firmiano.com.br', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify({
        plano: p.nome + ' (' + p.preco + ')', negocio: v('o-neg'), segmento: v('o-seg'), cidade: v('o-cid'),
        instagram: v('o-ig') || 'não informado', servicos: v('o-srv'), estilo: v('o-cor') || 'não informado',
        site_ou_dominio_atual: v('o-dom') || 'não informado', ligar_em: quando,
        nome: v('o-nome'), whatsapp: tel, email: v('o-mail'),
        _subject: 'Pedido de exemplo: ' + p.nome + ' para ' + v('o-neg'), _replyto: v('o-mail'), _template: 'table', _captcha: 'false'
      })
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return {ok: r.ok, j: j}; }); })
      .then(function(res){
        if (res.ok && String(res.j.success) === 'true') feito();
        else status('err', 'O pedido não foi enviado.' + FALLBACK);
      })
      .catch(function(){ status('err', 'O pedido não foi enviado porque a conexão falhou.' + FALLBACK); })
      .finally(function(){ btn.disabled = false; btn.textContent = 'Solicitar exemplo'; });
  });
})();
