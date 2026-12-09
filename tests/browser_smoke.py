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
            page.wait_for_selector('#challenge')
            page.click('#hint')
            assert page.is_visible('#clue')
            page.click('#solve')
            assert page.is_visible('#another') and 'Target reached' in page.inner_text('#reading')
            page.click('#reset')
            assert not page.is_visible('#another')
            page.locator('#answers button').first.click()
            assert page.inner_text('#result')
            page.click('#notes summary')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
            page.click('#reset')
        page.goto(base+'lens/#v=0,0.12')
        page.wait_for_function("document.querySelector('#caption').textContent.includes('Perfect alignment')")
        # Click in SVG coordinates, including when CSS letterboxes the plot.
        point=page.eval_on_selector('#diagram',"""s=>{let p=new DOMPoint(170,130).matrixTransform(s.getScreenCTM());return [p.x,p.y]}""")
        page.mouse.click(*point)
        assert float(page.input_value('#k0'))>0.5
        point=page.eval_on_selector('#diagram',"""s=>{let p=new DOMPoint(129,130).matrixTransform(s.getScreenCTM());return [p.x,p.y]}""")
        page.mouse.click(*point)
        assert page.input_value('#k0')=='0'
        page.goto(base+'canada/')
        page.wait_for_selector('#where')
        page.screenshot(path=shots/f'tour-{width}.png')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.fill('#where','Montreal')
        assert page.locator('.stop:visible').count()>=2
        page.fill('#where','Halifax')
        page.click('#any')
        page.wait_for_selector('#k0')
        assert '/neutrinos/' in page.url and '3.41' in page.inner_text('.measured')
        page.click('#preset')
        assert page.is_visible('#board-win')
        page.click('#reset')
        page.fill('#find','BlackBerry')
        page.locator('.card:visible').first.click()
        page.wait_for_selector('#k0')
        assert '/hawking/' in page.url
        page.get_by_text('Moon’s mass',exact=True).click()
        assert 'Colder' in page.inner_text('#caption')
        page.locator('#k0').press('ArrowLeft')
        assert page.input_value('#k0')=='-7.44'
        page.get_by_label('Increase Mass in Suns one step').click()
        assert page.input_value('#k0')=='-7.43'
        if width==390:
            page.locator('#controls').evaluate('e=>e.scrollIntoView({block:"center"})')
            assert page.locator('#diagram').bounding_box()['y']>=0
            page.click('#pin')
            assert page.get_attribute('#pin','aria-pressed')=='false'
        page.goto(base+'canada/#stops')
        page.fill('#where','55 Cancri')
        page.locator('.stop:visible').click()
        page.wait_for_function("document.querySelector('#caption').textContent.includes('380 parts')")
        page.click('#reset')
        page.click('.setup')
        assert '380 parts' in page.inner_text('#caption')
        page.goto(base+'quantum-computer/')
        page.wait_for_selector('#guided')
        page.screenshot(path=shots/f'quantum-{width}.png')
        page.click('#guided')
        page.click('#guided')
        assert page.is_visible('#board-win')
        page.get_by_text('100 shots',exact=True).click()
        counts=page.locator('#state-rows tr td:last-child').all_text_contents()
        assert sum(map(int,counts))==100 and set(counts[1:7])=={'0'}
        page.click('#wire [data-i="1"]')
        assert '100' in page.inner_text('#caption') and 'Measured' not in page.inner_text('#caption')
        page.click('#run')
        page.wait_for_selector('#board-win:visible')
        page.click('#empty')
        page.locator('#one button').first.click()
        page.select_option('#target','B')
        page.select_option('#control','A')
        page.locator('#two button').first.click()
        page.select_option('#target','C')
        page.locator('#two button').first.click()
        assert page.is_visible('#board-win')
        page.click('#remove')
        assert not page.is_visible('#board-win')
        page.select_option('#recipes','Search for 11')
        assert '110 is certain' in page.inner_text('#caption')
        page.goto(base+'quantum-computer/#v=1,1,19')
        page.wait_for_function("document.querySelector('#k0').value==='1'")
        page.locator('#k0').press('ArrowRight')
        assert '110' in page.inner_text('#caption')
        page.goto(base+'teleportation/')
        page.locator('#choices3 button').nth(1).click()
        assert page.is_visible('#board-win')
        page.goto(base+'error-correction/')
        page.locator('#choices1 button').nth(2).click()
        assert page.is_visible('#board-win')
        page.locator('#choices0 button').nth(5).click()
        page.get_by_text('Let the two checks choose the repair').click()
        assert 'logical bit flipped' in page.inner_text('#caption')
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
