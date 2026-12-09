from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,threading
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
shots=root/'browser-checks'
shots.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root/'dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for width in [390,1280]:
        page=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        page.route('**/assets/tool-metrics.js',lambda route:route.fulfill(body='',content_type='application/javascript'))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base)
        page.wait_for_selector('#k0')
        page.screenshot(path=shots/f'{width}.png')
        page.click('#run')
        page.wait_for_function("document.querySelector('#k0').value > 30")
        page.click('#run')
        page.click('#preset')
        assert 'gone' in page.inner_text('#caption')
        page.fill('#find','entanglement')
        page.locator('.card:visible').first.click()
        page.wait_for_selector('#k0')
        assert page.url.endswith('/bell/') and 'classical limit' in page.inner_text('#title')
        page.click('#save')
        page.reload()
        page.wait_for_selector('#save[aria-pressed=true]')
        paths=page.locator('.card').evaluate_all('els=>els.map(e=>e.href)')
        for path in paths:
            page.goto(path)
            page.wait_for_selector('#k0')
            page.locator('#answers button').first.click()
            assert page.inner_text('#result')
            page.click('#notes summary')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
            page.click('#reset')
        page.goto(base+'lens/#v=0,0.12')
        page.wait_for_function("document.querySelector('#caption').textContent.includes('Perfect alignment')")
        page.goto(base+'#five')
        for i in range(5):
            page.locator('#quiz-options button').first.click()
            assert page.locator('#reveal svg').count()==1
            page.click('#advance')
        assert 'of 5' in page.inner_text('#quiz-title')
        page.click('#quiz-close')
        assert not errors,errors
        page.close()
    b.close()
server.shutdown()
