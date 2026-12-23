#!/usr/bin/env python3
# Tworzy podstrony gmin dla Google, kafelki gmin w index.html i sitemap.xml na podstawie dane.json.
# Uruchomienie w katalogu z plikami: python3 generuj-podstrony.py
import json,re,html,locale
from urllib.parse import quote
U='https://smieci.naszlastminute.pl/'
d=json.load(open('dane.json',encoding='utf-8'));rok=d['rok'];e=html.escape
AZ='0123456789aąbcćdeęfghijklłmnńoópqrsśtuvwxyzźż'
key=lambda s:[AZ.find(c) for c in s.lower()]
zl=lambda v:(f'{v:.2f}'.rstrip('0').rstrip('.')).replace('.',',')+' zł'
G=d['gminy'];pl=lambda g:f"wywoz-smieci-{g['slug']}.html"
idx=open('index.html',encoding='utf-8').read()
kr=lambda g:{'slupsk':'Słupsk – miasto','ustka':'Ustka – miasto','gustka':'Ustka – gmina'}.get(g['id'],g['n'].replace('Gmina ',''))
li=''.join(f'<li><a href="{pl(g)}" data-gm="{g["id"]}" title="{e(g["n"])}">{e(kr(g))}{" <small>dawna gm. Słupsk</small>" if g["id"]=="redzikowo" else ""}</a></li>' for g in G)
idx=re.sub(r'<!--GMINY-->.*?<!--/GMINY-->',lambda m:f'<!--GMINY-->{li}<!--/GMINY-->',idx,flags=re.S);open('index.html','w',encoding='utf-8').write(idx)
for g in G:
    P=sorted([p for p in d['places'] if p['gm']==g['id']],key=lambda p:key(p['n']));wkr=g.get('wkr')
    co='ulic' if g['typ']=='ulica' else 'miejscowości'
    tyt=f"Wywóz śmieci {kr(g).replace(' – miasto','').replace('Ustka – gmina','gmina Ustka')} {rok} – harmonogram odbioru odpadów"
    op=(f"{wkr} Dodamy terminy, gdy zostaną opublikowane." if wkr else f"Kiedy wywóz śmieci – {g['n']}{' ('+g['alt']+')' if g.get('alt') else ''}: terminy odbioru odpadów na {rok} rok dla {co}. Przypomnienie w telefonie.")
    gr={}
    for p in P:gr.setdefault('1–9' if p['n'][0].isdigit() else p['n'][0].upper(),[]).append(p)
    q=lambda p:f"./?gmina={g['id']}&amp;ulica={quote(p['n'])}"
    az=''.join(f'<div class="azg"><h3 class="azl">{k}</h3><ul class="azul">'+''.join(f'<li><a href="{q(p)}">{e(p["n"])}</a></li>' for p in v)+'</ul></div>' for k,v in gr.items())
    o=g['opl']
    if o.get('brak'):opl=f"<p>Stawki na {rok} rok jeszcze nie mamy. {e(o.get('uw',''))}</p>"
    else:opl=f"<p><b>{zl(o['st'])}</b> miesięcznie od osoby przy segregacji odpadów"+(f", z domowym kompostownikiem {zl(o['st']-o['kp'])}" if o.get('kp') else '')+(f"; bez segregacji {zl(o['pw'])}" if o.get('pw') else '')+f" ({e(o['od'])}.). {e(o.get('uw',''))}</p><p class=\"muted small\">Źródło: <a href=\"{e(o['zr'])}\" rel=\"noopener\">{e(o['zn'])}</a>. Wiążąca jest kwota z zawiadomienia z urzędu.</p>"
    lista='' if wkr else f'<section class="card">\n<h2 class="h2">{"Ulice" if g["typ"]=="ulica" else "Miejscowości i ulice"} ({len(P)})</h2>\n<div class="az">{az}</div>\n</section>\n'
    inne=''.join(f'<li><a href="{pl(x)}">{e(x["n"])}</a></li>' for x in G if x is not g)
    open(pl(g),'w',encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(tyt)}</title>
<meta name="description" content="{e(op)}">
<link rel="canonical" href="{U}{pl(g)}">
<meta property="og:title" content="{e(tyt)}">
<meta property="og:description" content="{e(op)}">
<meta property="og:url" content="{U}{pl(g)}">
<meta property="og:type" content="website">
<meta property="og:image" content="{U}og-grafika-2.png">
<meta property="og:locale" content="pl_PL">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14532d">
<link rel="icon" href="ikona.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css?v={d['wersja']}">
</head>
<body>
<header class="top"><div class="brand"><img src="ikona.svg" alt="" width="40" height="40"><div>
<p class="h1like">Kiedy wywóz?</p><p class="sub">Słupsk, Ustka i okolice – terminy dla Twojego domu</p></div></div></header>
<main>
<section class="card">
<h1 class="h1page">Wywóz śmieci – {e(g['n'])} ({rok})</h1>
<p>{e(op)}</p>
{'<p>'+e(g['uwaga'])+'</p>' if g.get('uwaga') else ''}
<p><a class="btn" href="./?gmina={g['id']}">{'Otwórz aplikację' if wkr else 'Sprawdź terminy dla swojego adresu'} →</a></p>
</section>
{lista}<section class="card">
<h2 class="h2">Kto odbiera odpady</h2>
<p>Odbiór: {e(g['firma'])}. Tel. {e(g['tel'])}.{'' if wkr else ' Odpady wystaw przed posesję w dniu wywozu do godz. '+g['godz']+'.'}</p>
<p class="muted small">Źródło: <a href="{e(g['zrodlo'])}" rel="noopener">strona gminy lub firmy</a>. Strona prywatna, niezwiązana z urzędem ani firmą odbierającą odpady.</p>
</section>
<section class="card">
<h2 class="h2">Opłata za śmieci</h2>
{opl}
</section>
<section class="card">
<h2 class="h2">Inne gminy</h2>
<ul class="plist">{inne}</ul>
</section>
</main>
<footer class="foot"><p><a href="./">Kiedy wywóz? – strona główna</a></p></footer>
</body>
</html>
''')
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f"  <url><loc>{U}{p}</loc><lastmod>{d['akt']}</lastmod><priority>{r}</priority></url>\n" for p,r in [('','1.0')]+[(pl(g),'0.8') for g in G])+'</urlset>\n')
print('Gotowe:',len(G),'podstron')
