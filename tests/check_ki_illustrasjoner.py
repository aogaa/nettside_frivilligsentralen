"""Local browser checks. All form requests are intercepted; no email is sent.
Run: python tests/check_ki_illustrasjoner.py
Requires Python Playwright and its Chromium browser.
"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from urllib.parse import urlsplit, unquote
import hashlib
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('TEMP', str(ROOT.parent))) / 'ki-illustrasjoner-qa'
OUT.mkdir(exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
path = '/om-oss/ki-illustrasjoner/'
selector = 'article h1, article .ki-lead, .ki-article-text > p, .ki-article-text > h2, .ki-recruit .ki-reading > h2, .ki-recruit .ki-reading > p, .ki-recruit li'
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('https://skjema.frivilligsentralen.org/**', lambda route: route.abort())
        page.goto(base + path)
        actual = ' '.join(' '.join(page.locator(selector).all_text_contents()).split())
        assert hashlib.sha256(actual.encode()).hexdigest() == 'eef442685adee8fc8089b09a3f78f23c10290eaa305da17211693cd828f7f0b1', 'Article differs from supplied text'
        assert page.locator('.ai-image-caption').count() == 2
        assert page.locator('title').text_content() == 'Hvorfor bruker vi KI-genererte bilder? | Vestre Aker Frivilligsentral'
        assert page.locator('link[rel=canonical]').get_attribute('href') == 'https://frivilligsentralen.org' + path
        # Resolve all local links, fragments and resources, including generated footer.
        for node in page.locator('a[href],img[src],script[src],link[href]').all():
            value = node.get_attribute('href') or node.get_attribute('src')
            u = urlsplit(value)
            if u.scheme or u.netloc:
                continue
            target = ROOT / unquote(u.path).lstrip('/') if u.path else ROOT / path.lstrip('/')
            if target.is_dir():
                target /= 'index.html'
            assert target.exists(), value
            if u.fragment:
                assert f'id="{u.fragment}"' in target.read_text(encoding='utf-8-sig'), value
        for width in [320, 390, 768, 1024, 1440]:
            page.set_viewport_size({'width': width, 'height': 960})
            page.goto(base + path)
            page.evaluate('document.fonts.ready')
            page.locator('.ki-team img').scroll_into_view_if_needed()
            page.wait_for_function('Array.from(document.images).every(x=>x.complete && x.naturalWidth>0)')
            assert page.locator('img').evaluate_all('(xs)=>xs.every(x=>x.complete && x.naturalWidth>0)')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            page.evaluate('async()=>{await Promise.all(Array.from(document.images).map(x=>x.decode()));scrollTo(0,0);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}')
            page.screenshot(path=str(OUT / f'page-{width}.png'), full_page=True)
            toggle = page.locator('.nav-toggle')
            if toggle.is_visible():
                toggle.click()
                assert toggle.get_attribute('aria-expanded') == 'true'
                assert page.get_by_role('navigation', name='Hovedmeny').is_visible()
                toggle.click()
        page.set_viewport_size({'width': 390, 'height': 844})
        page.goto(base + path)
        page.get_by_role('button', name='Ta kontakt', exact=True).click()
        assert page.locator('[data-bf-error-summary]').is_visible()
        assert page.locator('[data-bf-error-list] li').count() == 2
        page.locator('#ki-navn').fill('Isolert test Æ Ø Å')
        page.locator('#ki-epost').fill('test@example.invalid')
        page.locator('#ki-portefolje').fill('ikke-en-lenke')
        page.get_by_role('button', name='Ta kontakt', exact=True).click()
        assert page.locator('#ki-portefolje').get_attribute('aria-invalid') == 'true'
        page.locator('#ki-portefolje').fill('https://example.invalid/arbeider')
        page.locator('#ki-telefon').fill('+47 00000000')
        page.locator('#ki-erfaring').fill('Isolert test av erfaring')
        page.locator('#ki-ideer').fill('Isolert test av ideer')
        page.get_by_label('Fotografering', exact=True).check()
        page.get_by_label('Videoredigering', exact=True).check()
        calls = []
        mode = ['rejected']
        def handle(route):
            calls.append({'url': route.request.url, 'body': route.request.post_data_json, 'key': route.request.headers['idempotency-key']})
            if mode[0] == 'network':
                route.abort()
            elif mode[0] == 'malformed':
                route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
            elif mode[0] == 'success':
                route.fulfill(status=201, content_type='application/json', body='{"ok":true,"status":"registered","submissionId":"isolated-test"}')
            else:
                route.fulfill(status=503, content_type='application/json', body='{"ok":false}')
        page.unroute('https://skjema.frivilligsentralen.org/**')
        page.route('https://skjema.frivilligsentralen.org/**', handle)
        for outcome in ['rejected', 'network', 'malformed']:
            mode[0] = outcome
            page.get_by_role('button', name='Ta kontakt', exact=True).click()
            page.locator('.bf-form-message.is-error').wait_for()
            assert not page.locator('[data-bf-success]').is_visible()
            assert page.locator('#ki-navn').input_value() == 'Isolert test Æ Ø Å'
            assert 'post@vestreaker.frivilligsentral.no' in page.locator('.bf-form-message a').get_attribute('href')
        mode[0] = 'success'
        page.get_by_role('button', name='Ta kontakt', exact=True).click()
        page.locator('[data-bf-success]').wait_for()
        assert page.locator('[data-bf-success]').text_content() == 'Takk for at du ønsker å bidra! Vi tar kontakt med deg for en hyggelig prat om hva vi kan skape sammen.'
        assert page.locator('#ki-navn').input_value() == ''
        assert len(calls) == 4
        assert len({x['key'] for x in calls}) == 1
        assert all('/forms/kreativ-innholdsproduksjon/submissions' in x['url'] for x in calls)
        assert calls[-1]['body']['data'] == {
            'navn':'Isolert test Æ Ø Å', 'epost':'test@example.invalid',
            'telefon':'+47 00000000', 'bidrag':['Fotografering','Videoredigering'],
            'erfaring':'Isolert test av erfaring', 'ideer':'Isolert test av ideer',
            'portefolje':'https://example.invalid/arbeider'}
        assert not errors, errors
        browser.close()
        print(json.dumps({'passed':True,'widths':[320,390,768,1024,1440], 'article':'exact supplied text', 'form':'validation, all fields, rejection, network failure, malformed receipt, success and idempotency', 'screenshots':str(OUT)}, ensure_ascii=False))
finally:
    server.shutdown()
