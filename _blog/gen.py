import re, json, html, sys, os, glob
import datetime
SRC = os.path.dirname(os.path.abspath(__file__))
REPO = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else REPO
NOW = sys.argv[3] if len(sys.argv) > 3 else datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M')
BASE = 'https://firmiano.com.br'
# agenda.txt: slug  AAAA-MM-DDTHH:MM (horário de Brasília)
AG = {}
for l in open(os.path.join(SRC, 'agenda.txt'), encoding='utf-8'):
    if l.strip() and not l.startswith('#'):
        k, v = l.split(); AG[k] = v
def utc(br):
    d = datetime.datetime.strptime(br, '%Y-%m-%dT%H:%M') + datetime.timedelta(hours=3)
    return d.strftime('%Y-%m-%dT%H:%M')
PUB = set()

tpl = open(os.path.join(REPO, 'servicos/landing-page.html'), encoding='utf-8').read()
head_common = tpl[tpl.index('<script src="/assets/analytics.js'):tpl.index('</head>')]
header = tpl[tpl.index('<a class="skip"'):tpl.index('<main id="conteudo">')].replace(' aria-current="page"', '')
footer = tpl[tpl.index('<footer class="foot">'):tpl.index('</body>')]
if 'href="/blog/">Blog</a></li>' not in footer:
    footer = footer.replace('<li><a href="/portfolio/">Portfólio</a></li>', '<li><a href="/portfolio/">Portfólio</a></li>\n        <li><a href="/blog/">Blog</a></li>', 1)
header = header.replace('<a href="/blog/">Blog</a>', '<a href="/blog/" aria-current="page">Blog</a>')
head_common = head_common.replace('<link rel="stylesheet" href="/assets/firmiano.css?v=5">', '<link rel="stylesheet" href="/assets/firmiano.css?v=5">\n<link rel="stylesheet" href="/assets/blog.css?v=3">')

def parse():
    arts = []
    for f in sorted(glob.glob(os.path.join(SRC, 'artigos*.txt'))):
        for chunk in open(f, encoding='utf-8').read().split('@@ ')[1:]:
            meta, body = chunk.split('\n---\n', 1)
            lines = meta.strip().split('\n')
            a = {'slug': lines[0].strip()}
            for l in lines[1:]:
                k, v = l.split(':', 1); a[k.strip()] = v.strip()
            a['rel'] = [s.strip() for s in a['rel'].split(',')]
            a['body'] = body.strip()
            arts.append(a)
    return arts

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    def lk(m):
        u = m.group(2)
        if u.startswith('/blog/') and u[6:] and u[6:] not in PUB: return m.group(1)
        return '<a href="%s">%s</a>' % (u, m.group(1))
    t = re.sub(r'\[(.+?)\]\((.+?)\)', lk, t)
    return t

def md(body):
    out, lst, h2s = [], None, []
    def close():
        nonlocal lst
        if lst: out.append('</%s>' % lst); lst = None
    for blk in body.split('\n'):
        s = blk.rstrip()
        if not s: close(); continue
        if s.startswith('## '):
            close(); out.append('<h2>%s</h2>' % inline(s[3:])); h2s.append(s[3:]); continue
        m = re.match(r'^(- |\d+\. )(.*)', s)
        if m:
            kind = 'ul' if m.group(1) == '- ' else 'ol'
            if lst != kind: close(); out.append('<%s>' % kind); lst = kind
            out.append('<li>%s</li>' % inline(m.group(2))); continue
        close(); out.append('<p>%s</p>' % inline(s))
    close()
    return '\n'.join(out)

def words(t): return len(re.findall(r'\w+', t))
MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
def data_br(d):
    y, m, dd = d.split('-'); return '%d de %s de %s' % (int(dd), MESES[int(m)-1], y)

CRED={}
for l in open(os.path.join(SRC,'creditos.txt'),encoding='utf-8'):
    if '|' in l and not l.startswith('#'):
        k,v=l.split('|',1); CRED[k.strip()]=v.strip()
def img(slug, small=False):
    f='/img/blog/%s%s.webp' % (slug, '-p' if small else '')
    return f if os.path.exists(os.path.join(REPO, f[1:])) else ''

def page(title, desc, url, ld, main, ogtype='website', og=None):
    e = lambda s: html.escape(s, quote=True)
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0B3D2E">
<link rel="icon" type="image/svg+xml" href="/firmiano-identidade/firmiano-icone-quadrado.svg">
<link rel="icon" type="image/png" sizes="1024x1024" href="/firmiano-identidade/firmiano-icone-quadrado.png">
<link rel="apple-touch-icon" href="/firmiano-identidade/firmiano-icone-quadrado.png">
<meta property="og:type" content="{ogtype}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Firmiano">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}{og or '/firmiano-identidade/firmiano-icone-quadrado.png'}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
{head_common}</head>
<body id="top">

{header}<main id="conteudo">
{main}
</main>

{footer}</body>
</html>
'''

def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i+1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}

allarts = parse()
by = {a['slug']: a for a in allarts}
allarts = [a for a in allarts if a['slug'] in AG]
for a in allarts: a['date'] = AG[a['slug']][:10]
arts = sorted([a for a in allarts if utc(AG[a['slug']]) <= NOW], key=lambda a: AG[a['slug']], reverse=True)
PUB.update(a['slug'] for a in arts)
os.makedirs(os.path.join(OUT, 'blog'), exist_ok=True)
for f in glob.glob(os.path.join(OUT, 'blog', '*.html')):
    if os.path.basename(f)[:-5] not in PUB and not f.endswith('index.html'): os.remove(f)
org = {"@type": "Organization", "name": "Firmiano", "url": BASE + "/", "logo": BASE + "/firmiano-identidade/firmiano-icone-quadrado.png"}

for a in arts:
    url = f"{BASE}/blog/{a['slug']}"
    body = md(a['body'])
    mins = max(2, round(words(a['body']) / 200))
    rl = [r for r in a['rel'] if r in PUB] + [b['slug'] for b in arts if b['slug'] != a['slug'] and b['slug'] not in a['rel']]
    rel = ''.join(f'<li><a href="/blog/{r}">{html.escape(by[r]["title"])}</a></li>' for r in rl[:3])
    plain_h1 = re.sub('<.*?>', '', a['h1'])
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": a['title'], "description": a['desc'], "datePublished": "", "dateModified": "",
         "inLanguage": "pt-BR", "mainEntityOfPage": url, "author": org, "publisher": org,
         "image": BASE + (img(a['slug']) or "/firmiano-identidade/firmiano-icone-quadrado.png")},
        crumbs([("Início", BASE + "/"), ("Blog", BASE + "/blog/"), (plain_h1, url)])]}
    DATE = a['date']
    ld['@graph'][0]['datePublished'] = ld['@graph'][0]['dateModified'] = DATE
    im = img(a['slug'])
    fig = (f'<figure class="post-img"><img src="{im}" alt="" width="1200" height="675" fetchpriority="high">' + (f'<figcaption>{CRED[a["slug"]]}</figcaption>' if a['slug'] in CRED else '') + '</figure>') if im else ''
    main = f'''<section class="hero page-hero" id="hero">
  <div class="wrap">
    <h1>{a['h1']}</h1>
    <p class="lead">{html.escape(a['lead'])}</p>
    <p class="post-meta"><time datetime="{DATE}">{data_br(DATE)}</time> · {mins} min de leitura</p>
  </div>
</section>

<section class="s">
  <div class="wrap">
    {fig}
    <article class="post">
{body}
    </article>
    <nav class="post-rel" aria-label="Leia também">
      {('<h2>Leia também</h2><ul>' + rel + '</ul>') if rel else ''}
      <a class="post-all" href="/blog/">Ver todas as publicações</a>
    </nav>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>Ficou com alguma <b>dúvida?</b></h2>
    <p>Fale com a gente. A gente tira suas dúvidas sobre o seu site, sem compromisso.</p>
    <div class="btns"><a class="btn" href="/contato?pedido=Li%20uma%20publica%C3%A7%C3%A3o%20no%20blog%20e%20tenho%20uma%20d%C3%BAvida.#formulario">Falar com a gente</a><a class="btn o" href="/">Conhecer a Firmiano</a></div>
  </div>
</section>'''
    open(os.path.join(OUT, 'blog', a['slug'] + '.html'), 'w', encoding='utf-8').write(
        page(a['title'] + ' | Firmiano', a['desc'], url, ld, main, 'article', img(a['slug']) or None))

# índice
cards = ''.join(f'''<li><a class="post-card" href="/blog/{a['slug']}">{('<img class="post-thumb" src="'+img(a['slug'],True)+'" alt="" width="600" height="338" loading="lazy">') if img(a['slug'],True) else ''}<h3>{html.escape(a['title'])}</h3><p>{html.escape(a['lead'])}</p><p class="post-meta">{data_br(a['date'])}</p></a></li>''' for a in arts)
secs = f'''
<section class="s">
  <div class="wrap">
    <ul class="post-list">{cards}</ul>
  </div>
</section>
'''
url = BASE + '/blog/'
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "Blog", "name": "Blog da Firmiano", "url": url, "inLanguage": "pt-BR", "publisher": org,
     "blogPost": [{"@type": "BlogPosting", "headline": a['title'], "url": f"{BASE}/blog/{a['slug']}", "datePublished": a["date"]} for a in arts]},
    crumbs([("Início", BASE + "/"), ("Blog", url)])]}
main = f'''<section class="hero page-hero" id="hero">
  <div class="wrap">
    <h1>Blog da <b>Firmiano</b></h1>
    <p class="lead">O que colocar no site, regras de divulgação de cada profissão e dúvidas de quem vai fazer o primeiro site.</p>
  </div>
</section>
{secs}
<section class="cta">
  <div class="wrap">
    <h2>Ficou com alguma <b>dúvida?</b></h2>
    <p>Fale com a gente. A gente tira suas dúvidas sobre o seu site, sem compromisso.</p>
    <div class="btns"><a class="btn" href="/contato?pedido=Vim%20pelo%20blog%20e%20tenho%20uma%20d%C3%BAvida.#formulario">Falar com a gente</a><a class="btn o" href="/">Conhecer a Firmiano</a></div>
  </div>
</section>'''
open(os.path.join(OUT, 'blog', 'index.html'), 'w', encoding='utf-8').write(
    page('Blog: sites para pequenos negócios e profissionais | Firmiano',
         'Publicações da Firmiano sobre sites para pequenos negócios e profissionais: o que colocar, regras de divulgação de cada profissão e dúvidas sobre o primeiro site.',
         url, ld, main))

# página inicial: últimas publicações (entre os marcadores)
def card(a):
    return f'''<li><a class="post-card" href="/blog/{a['slug']}">{('<img class="post-thumb" src="'+img(a['slug'],True)+'" alt="" width="600" height="338" loading="lazy">') if img(a['slug'],True) else ''}<h3>{html.escape(a['title'])}</h3><p>{html.escape(a['lead'])}</p><p class="post-meta">{data_br(a['date'])}</p></a></li>'''
ini = ''
if arts:
    ini = f'''
<section class="s" id="publicacoes">
  <div class="wrap">
    <div class="head"><h2>Últimas <b>publicações</b></h2></div>
    <ul class="post-list home">{''.join(card(a) for a in arts[:3])}</ul>
    <div class="btns post-more"><a class="btn" href="/blog/">Ver todas as publicações</a></div>
  </div>
</section>
'''
for f in ('index.html', 'previa-inicio.html'):
    fp = os.path.join(REPO, f)
    if not os.path.exists(fp): continue
    t = open(fp, encoding='utf-8').read()
    m = re.search(r'<!-- blog:inicio -->.*?<!-- blog:fim -->', t, re.S)
    if not m: continue
    t = t[:m.start()] + '<!-- blog:inicio -->' + ini + '<!-- blog:fim -->' + t[m.end():]
    if '/assets/blog.css' not in t:
        t = t.replace('<link rel="stylesheet" href="/assets/firmiano.css?v=5">', '<link rel="stylesheet" href="/assets/firmiano.css?v=5">\n<link rel="stylesheet" href="/assets/blog.css?v=3">')
    open(os.path.join(OUT, f), 'w', encoding='utf-8').write(t)

# sitemap
sm = os.path.join(OUT, 'sitemap.xml')
x = open(os.path.join(REPO, 'sitemap.xml'), encoding='utf-8').read()
x = re.sub(r'\s*<url><loc>https://firmiano.com.br/blog/[^<]*</loc><lastmod>[^<]*</lastmod></url>', '', x)
add = (f'\n  <url><loc>{BASE}/blog/</loc><lastmod>{arts[0]["date"]}</lastmod></url>' if arts else '') + ''.join(
    f'\n  <url><loc>{BASE}/blog/{a["slug"]}</loc><lastmod>{a["date"]}</lastmod></url>' for a in arts)
x = x.replace('\n</urlset>', add + '\n</urlset>')
open(sm, 'w', encoding='utf-8').write(x)
print(len(arts), 'publicados de', len(allarts), ';', sum(words(a['body']) for a in allarts), 'palavras no total')
missing = [(a['slug'], r) for a in allarts for r in a['rel'] if r not in by]
links = set(re.findall(r'\]\((/blog/[^)]+)\)', ''.join(a['body'] for a in allarts)))
print('rel faltando:', missing, '| links blog faltando:', [l for l in links if l[6:] not in by])
