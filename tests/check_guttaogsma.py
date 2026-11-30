"""Bevaringskontroll for publisert Gutta & små-side. Kjør før push av andre sider."""
from pathlib import Path
from html.parser import HTMLParser
import re
import xml.etree.ElementTree as ET
from urllib.parse import unquote

ROOT=Path(__file__).resolve().parents[1]
PAGE=ROOT/'guttaogsma'
required=['index.html','styles.css','assets/Manrope-Variable.ttf','assets/OFL.txt',
          'assets/favicon.png','assets/guttaogsma-oppstart.ics','assets/hero-01-onsdagsavtalen.jpg',
          'assets/pappa-og-barn-1280.webp','assets/pappa-og-barn-640.webp',
          'assets/pappa-og-barn-960.webp','assets/pappa-og-barn-960.jpg','assets/vestre-aker-logo.png']
for name in required:
    assert (PAGE/name).is_file(),f'Mangler publisert ressurs: guttaogsma/{name}'
    assert (PAGE/name).stat().st_size>0,f'Tom fil: {name}'

class Check(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.refs=[];self.h1=0;self.main=0;self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        if tag=='h1':self.h1+=1
        if tag=='main':self.main+=1
        for attr in ('href','src'):
            if attr in a:self.refs.append(a[attr])
        if 'srcset' in a:self.refs.extend(p.strip().split()[0] for p in a['srcset'].split(','))
        if tag=='link' and a.get('rel')=='canonical':self.canonical=a['href']

p=Check();p.feed((PAGE/'index.html').read_text(encoding='utf-8-sig'))
assert p.h1==1 and p.main==1,'Siden mangler forventet hovedstruktur'
assert p.canonical=='https://frivilligsentralen.org/guttaogsma/','Canonical peker feil'
for ref in p.refs:
    if ref.startswith('#'):assert ref[1:] in p.ids,f'Brutt anker: {ref}'
    elif ref.startswith('./'):assert (PAGE/unquote(ref)).is_file(),f'Brutt ressurs: {ref}'
for ref in re.findall(r"url\(['\"]?([^)'\"]+)",(PAGE/'styles.css').read_text(encoding='utf-8-sig')):
    assert (PAGE/ref).is_file(),f'Mangler CSS-ressurs: {ref}'
sitemap=ET.parse(ROOT/'sitemap.xml')
locations=[node.text for node in sitemap.iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert 'https://frivilligsentralen.org/guttaogsma/' in locations,'Gutta & små er fjernet fra sitemap'
print('PASS: Gutta & små, produksjonsressurser, ankre og sitemap er bevart.')
