/* Página de pedido: plano, dados do negócio, dia e faixa de horário para a ligação.
   O pedido chega por e-mail pelo FormSubmit, o mesmo serviço do formulário de contato. */
(function(){
  var form = document.getElementById('ord-form');
  if (!form) return;
  var t0 = Date.now();
  var ASS = {pay1: '1ª mensalidade, paga na contratação, para começar a versão final.', pay2: 'As outras mensalidades, uma por mês, com fidelidade de 12 meses. Depois, só o valor da manutenção.'};
  var VISTA = {pay1: '50% para começar a versão final.', pay2: 'Os outros 50% na entrega.'};
  var PLANS = {
    'landing-assinatura':   {nome: 'Landing page por assinatura', preco: 'R$ 119/mês', nota: '1ª mensalidade paga na contratação, com criação, hospedagem, domínio e alterações inclusos. Fidelidade de 12 meses; depois, R$ 59 por mês de manutenção. Valor para pedidos até 31/01/2027, fixo por 12 meses. A partir de 01/02/2027, R$ 149 por mês.', ex: 'Pronto em até 1 dia útil.', inicio: 1, pg: ASS},
    'landing':              {nome: 'Landing page à vista', preco: 'R$ 790', nota: 'Pagamento único do site, sem fidelidade. Hospedagem grátis com a Firmiano, sem prazo. Registro e 1º ano do domínio inclusos; depois, a renovação anual fica por sua conta, cerca de R$ 40 por ano. Alterações a R$ 50 cada, ou manutenção opcional por R$ 59 por mês. Valor para pedidos até 31/01/2027; depois, R$ 1.190.', ex: 'Pronto em até 1 dia útil.', inicio: 1, pg: VISTA},
    'wordpress-assinatura': {nome: 'Site WordPress por assinatura', preco: 'R$ 249/mês', nota: '1ª mensalidade paga na contratação, com criação, hospedagem, domínio e alterações inclusos. Fidelidade de 12 meses; depois, R$ 49 por mês de hospedagem. Valor para pedidos até 31/01/2027, fixo por 12 meses. A partir de 01/02/2027, R$ 299 por mês.', ex: 'Um exemplo de várias páginas, pronto em até 2 dias úteis.', inicio: 2, pg: ASS},
    'wordpress':            {nome: 'Site WordPress à vista', preco: 'R$ 1.890', nota: 'Pagamento único do site, sem fidelidade. Hospedagem com a Firmiano por R$ 49 por mês, com SSL, backups e atualizações; alterações a R$ 50 cada. Domínio incluso no 1º ano; depois, cerca de R$ 40 por ano. Valor para pedidos até 31/01/2027; depois, R$ 2.490.', ex: 'Um exemplo de várias páginas, pronto em até 2 dias úteis.', inicio: 2, pg: VISTA}
  };
  /* Endereços antigos dos planos com e-mails */
  var ANTIGOS = {'landing-emails': 'landing', 'wordpress-emails': 'wordpress'};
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

  function plano(){ var r = form.querySelector('input[name="plano"]:checked'); return r ? r.value : 'landing-assinatura'; }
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
    $('sum-note').textContent = p.nota;
    $('sum-pay1').textContent = p.pg.pay1;
    $('sum-pay2').textContent = p.pg.pay2;
    $('sum-ex').textContent = p.ex;
    desenhaDias();
  }

  var q = new URLSearchParams(location.search).get('plano');
  if (ANTIGOS[q]) q = ANTIGOS[q];
  var ini = form.querySelector('input[name="plano"][value="' + (PLANS[q] ? q : 'landing-assinatura') + '"]');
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
    // Uma cópia vai para a aba Orçamentos do portal. Se falhar, o e-mail abaixo continua valendo.
    try {
      fetch('https://portal.firmiano.com.br/publico/orcamentos', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, keepalive: true, mode: 'cors',
        body: JSON.stringify({
          origem: 'site', plano: p.nome + ' (' + p.preco + ')', negocio: v('o-neg'), segmento: v('o-seg'), cidade: v('o-cid'),
          instagram: v('o-ig'), servicos: v('o-srv'), estilo: v('o-cor'), dominio_atual: v('o-dom'), ligar_em: quando,
          nome: v('o-nome'), whatsapp: tel, email: v('o-mail')
        })
      }).catch(function(){});
    } catch (_) {}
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
