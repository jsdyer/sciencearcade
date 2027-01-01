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
        def full():
            page.wait_for_selector('#more-controls')
            if page.get_attribute('#more-controls','aria-expanded')=='false':
                page.click('#more-controls')
        detector_files=[]
        def observe_recording(request):
            if "/chirproom/data/" in request.url:
                detector_files.append(request.url)
        page.on("request",observe_recording)
        page.goto(base+"chirp/")
        page.wait_for_selector("#chirp-source")
        assert page.is_visible("#listen") and page.is_visible("#inspect-chirp")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.click("#listen")
        page.wait_for_function("document.querySelector('.chirp-compare [role=status]').textContent.includes('simulated frequencies')")
        page.select_option("#chirp-source","merger")
        page.select_option("#chirp-speed","0.5")
        assert not detector_files
        page.click("#listen")
        page.wait_for_function("document.querySelector('.chirp-compare [role=status]').textContent.includes('filtered LIGO')")
        assert detector_files == [base+"chirproom/data/edition.json"]
        page.select_option("#chirp-source","earlier")
        assert page.inner_text("#listen") == "Play LIGO"
        page.click("#listen")
        page.wait_for_function("document.querySelector('.chirp-compare [role=status]').textContent.includes('filtered LIGO')")
        assert len(detector_files) == 1
        page.click("#listen")
        assert page.inner_text("#listen") == "Play LIGO"
        assert page.locator(".chirp-links a").last.get_attribute("href") == base+"chirproom/#challenge"
        page.click("#inspect-chirp")
        page.wait_for_selector("#explorer")
        assert page.get_attribute("body","data-tool-id")=="chirproom"
        assert page.input_value("#zoom")=="earlier" and page.input_value("#speed")=="0.5"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.click("#challenge-link")
        page.wait_for_selector("#pair-question")
        assert page.url.endswith("/chirproom/#challenge")
        page.remove_listener("request",observe_recording)
        page.goto(base)
        page.select_option("#field", "Astronomy")
        assert page.locator("#cards [data-sky]:visible").count() == 3
        page.fill("#find", "ChromaStar Halifax")
        page.select_option("#kind", "Teaching model")
        assert page.locator("#cards [data-sky]:visible").count() == 1
        page.click("#card-four-stars a")
        page.wait_for_selector("#flux-giant")
        assert page.inner_text("#flux-giant") == "87.1%"
        assert page.inner_text("#flux-dwarf") == "44.2%"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=shots/f'four-stars-{width}.png')
        page.click("#hydrogen")
        assert page.locator("#keys output").count() == 4
        page.locator("#slider").press("ArrowRight")
        assert page.url.endswith("#view=hydrogen&nm=656.283")
        page.reload()
        page.wait_for_selector("#flux-hot")
        assert page.input_value("#slider") == "656.283"
        page.click("#visible")
        page.locator("#slider").press("End")
        assert page.input_value("#slider") == "750"
        page.click("#reset")
        assert page.input_value("#slider") == "500"
        with page.expect_download() as download:
            page.click("#download")
        assert len(download.value.path().read_text().splitlines()) == 3956
        page.goto(base)
        page.select_option("#field", "Astronomy")
        page.fill("#find", "Victoria")
        assert page.locator("#cards [data-sky]:visible").count() == 1
        page.click("#card-plaskettplates button")
        page.click("#card-plaskettplates a")
        page.wait_for_selector("#lab")
        assert page.get_attribute("body", "data-tool-id") == "plaskettplates"
        assert page.input_value("#selected") == "7282"
        page.click("#next")
        assert page.inner_text("#velocity") == "−182.6"
        page.click('a[href*="sparecycles/"]')
        page.wait_for_selector("body[data-ready=true]")
        assert page.get_attribute("body", "data-tool-id") == "sparecycles"
        assert page.input_value("#b") == "j2039"
        page.click("#twins")
        assert page.url.endswith("#compare=j1035,j1744")
        page.click('a[href*="plaskettplates/"]')
        page.wait_for_selector("#lab")
        assert page.input_value("#selected") == "7282" and not page.is_visible("#period")
        page.click('a[href="../#shelf"]')
        page.wait_for_selector("#card-plaskettplates button[aria-pressed=true]", state="attached")
        page.click("#saved")
        assert page.get_attribute("#saved", "aria-pressed") == "true"
        assert page.is_visible("#card-plaskettplates")
        page.click("#card-plaskettplates button")
        page.wait_for_selector("#card-plaskettplates", state="hidden")
        page.click("#clear")
        page.fill("#find", "Einstein@Home")
        assert page.is_visible("#card-sparecycles")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.click("#labs")
        labs = page.locator("#cards [data-lab]:visible")
        assert labs.count() == 4
        assert "4 of " in page.inner_text("#count")
        for link in labs.evaluate_all("cards => cards.map(c => c.href)"):
            case = link.rstrip("/").split("/")[-1]
            page.goto(link)
            page.wait_for_selector("#work")
            assert page.get_attribute("body", "data-tool-id") == "labnextdoor"
            assert page.get_attribute("#tabs [aria-pressed=true]", "data-id") == case
            assert page.inner_text("#access") and page.inner_text("#finding")
            assert "hypothetical" in page.inner_text(".frame .tag").lower()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.click("#keep")
            page.locator("#value").press("End")
            page.click("#share")
            assert "case=" + case in page.url and "kept=" in page.url
            comparison = page.inner_text("#difference")
            page.reload()
            page.wait_for_selector("#difference")
            assert page.inner_text("#difference") == comparison
        page.goto(base + "labnextdoor/?source=saved#case=glider&value=100&kept=-150")
        page.wait_for_selector("#work")
        assert "Halifax" in page.text_content("#home") and "Kept at -150" in page.inner_text("#difference")
        assert page.input_value("#value") == "100"
        page.click("#favorite")
        page.click("#arcade")
        page.click("#saved")
        assert page.is_visible("#card-lab-glider")
        page.click("#clear")
        page.fill("#find", "TRIUMF")
        page.click("#card-lab-muon")
        page.wait_for_selector("#work")
        assert "TRIUMF" in page.text_content("#home")
        page.click("[data-id=plate]")
        page.click("#share")
        assert "/labnextdoor/plate/#case=plate" in page.url
        page.reload()
        page.wait_for_selector("#work")
        assert "Cornell" in page.inner_text("#finding")
        page.goto(base)
        page.click('a[href="./planet-years/"]')
        page.wait_for_selector('#lab')
        assert page.locator('#planets button').count() >= 8
        assert page.inner_text('#laps') == '0 complete orbits'
        page.click('[data-years="84"]')
        assert '99.9%' in page.inner_text('#part')
        page.select_option('#choice','Earth')
        assert page.inner_text('#laps') == '84 complete orbits'
        page.click('[data-years="1"]')
        page.locator('#planets button').filter(has_text='Mercury').click()
        assert page.inner_text('#laps') == '4 complete orbits'
        page.fill('#years', '201')
        assert not page.is_visible('#detail')
        page.fill('#years', '12')
        page.locator('#planets button').filter(has_text='Jupiter').click()
        assert page.inner_text('#laps') == '1 complete orbit'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=str(shots/f'years-{width}.png'),full_page=True)
        page.goto(base)
        page.click('a[href="./field-lab/"]')
        page.click('#knee')
        assert '55%' in page.inner_text('#boneResult')
        page.click('nav a[href="#track"]')
        page.select_option('#tag','307')
        page.click('#restart')
        assert page.inner_text('#legs')=='0 km'
        page.click('#play')
        page.wait_for_function("Number(document.querySelector('#step').value) > 2")
        page.click('#play')
        assert page.inner_text('#direct')!='0 km'
        page.click('nav a[href="#rock"]')
        page.select_option('#oxide','1')
        page.click('#sampleA')
        assert 'SiO₂' in page.inner_text('#rockResult')
        page.click('#next')
        assert page.inner_text('#rockResult')==''
        page.click('nav a[href="#tide"]')
        page.wait_for_selector("#tide-game")
        assert page.inner_text('#tide-forecast')=='4.688 m'
        assert page.locator('#tide-hours tr').count()==72
        assert page.locator('#tide-hours td',has_text='Hidden').count()==24
        assert '4.831 m' not in page.text_content('#tide')
        page.locator('#tide-slider').press('ArrowRight')
        assert page.inner_text('#tide-guess')=='4.698 m'
        page.click('#tide-reveal')
        assert '4.831 m' in page.inner_text('#tide-result')
        assert page.locator('#tide-hours td',has_text='Hidden').count()==0
        assert page.is_disabled('#tide-slider')
        page.click('#tide-next')
        assert 'gauge=00065' in page.url
        assert page.inner_text('#tide-result')=='' and page.is_enabled('#tide-slider')
        page.reload()
        page.wait_for_selector('#tide-game')
        assert page.input_value('#tide-station')=='00065'
        page.click('#tide-table summary')
        assert page.get_attribute('#tide-observation','href').startswith('/tidereceipt/archive/')
        assert page.locator('#tide-plot polyline').count()==2
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.goto(base)
        page.click('a[href="./kepler/"]')
        page.wait_for_selector('#lab')
        for selector in ['#message','#result','#next']:
            assert page.locator(selector).evaluate("node=>getComputedStyle(node).color==='rgb(23, 32, 55)'")
        for _ in range(2):
            page.click('#hint')
            page.click('#mark')
        page.click('#test-pair')
        page.wait_for_selector('#prediction')
        assert page.url.endswith('/kepler/#predict=11446443-1')
        assert page.inner_text('#dip-c')=='Hidden'
        assert not page.is_visible('#answer-card')
        page.press('#guess','ArrowRight')
        assert page.input_value('#day')
        page.fill('#day','6.07')
        page.press('#day','Enter')
        page.wait_for_selector('#answer-card')
        assert 'caught' in page.inner_text('#verdict')
        assert page.inner_text('#dip-c')=='Day 6.069'
        assert page.get_attribute('#papers','href')=='https://coolcode.ca/planetpapers/?planet=TrES-2+b&metric=orbital-period#measurements'
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.click('#challenge-link')
        assert page.input_value('#link-box')==page.url
        page.click('#retry')
        assert page.inner_text('#dip-c')=='Hidden' and not page.input_value('#day')
        page.fill('#day','6.07')
        page.click('#answer')
        page.click('#simulate')
        page.wait_for_selector('#k0')
        assert page.input_value('#k0')=='11.89' and '1.414%' in page.inner_text('#caption')
        page.goto(base+'kepler/#predict=11446443-1')
        page.wait_for_selector('#prediction')
        assert page.inner_text('#dip-c')=='Hidden' and not page.input_value('#day')
        page.click('#whole')
        page.wait_for_selector('#lab')
        for kic in ['11446443','10874614','5780885']:
            page.select_option('#stars',kic)
            page.wait_for_function("id => document.querySelector('#copy').hash==='#'+id",arg=kic)
            page.click('#hint')
            page.click('#mark')
            assert 'found a transit' in page.inner_text('#message')
            page.click('#hint')
            page.click('#mark')
            assert 'one orbit' in page.inner_text('#result')
            assert '#v=' in page.get_attribute('#try','href')
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.click('#show')
        page.screenshot(path=shots/f'kepler-{width}.png')
        page.click('#try')
        page.wait_for_selector('#walk-next')
        assert 'transit/#v=' in page.url
        page.goto(base)
        page.wait_for_selector('#walk-next')
        page.screenshot(path=shots/f'simple-{width}.png')
        full()
        page.screenshot(path=shots/f'{width}.png')
        page.click('#run')
        page.wait_for_function("document.querySelector('#k0').value > 30")
        page.click('#run')
        page.click('#preset')
        assert 'gone' in page.inner_text('#caption')
        page.fill('#find','entanglement')
        page.locator('.card:visible').first.click()
        full()
        page.wait_for_selector('#k0')
        assert page.url.endswith('/bell/') and 'shared plan' in page.inner_text('#title')
        page.click('#save')
        page.reload()
        page.wait_for_selector('#save[aria-pressed=true]')
        paths=page.locator('.card:not([data-lab]):not([data-sky])').evaluate_all('els=>els.map(e=>e.href)')
        for path in paths:
            page.goto(path)
            page.wait_for_selector('#walk-next')
            assert page.inner_text('#title').endswith('?')
            assert not page.is_visible('#controls')
            assert page.is_visible('#diagram')
            if 'three steps' in page.inner_text('#walk-count'):
                page.click('#walk-next')
            assert '1 of 3' in page.inner_text('#walk-count')
            first=page.inner_text('#plain-reading')
            assert first and page.is_visible('#plain-reading')
            page.click('.compare-steps button:last-child')
            assert page.inner_text('#plain-reading') != first
            assert page.locator('.compare-steps button:last-child').get_attribute('aria-pressed')=='true'
            page.click('.compare-steps button:first-child')
            assert page.inner_text('#plain-reading')==first
            page.click('#walk-next')
            page.click('#walk-next')
            assert '3 of 3' in page.inner_text('#walk-count')
            if path.endswith(('/quantum-computer/', '/tunnelling/', '/bb84/')):
                page.click('#walk-try')
                page.wait_for_selector('#walk-result')
                assert page.inner_text('#walk-result')
            assert page.inner_text('#takeaway').startswith('What you just saw')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
            assert page.is_visible('#watch-first')
            answers=page.locator('.check-idea button')
            assert answers.count()==2
            for choice in range(2):
                answers.nth(choice).click()
                assert answers.nth(choice).get_attribute('aria-pressed')=='true'
                assert len(page.inner_text('.check-idea [role=status]'))>30
            page.click('#walk-prev')
            assert not page.inner_text('#takeaway')
            assert '2 of 3' in page.inner_text('#walk-count')
            page.click('#walk-hide')
            assert not page.is_visible('#walk-main')
            page.click('#walk-hide')
            full()
            assert not page.is_visible('#plain-reading')
            page.click('#reset')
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
        page.wait_for_selector('#controls')
        page.wait_for_function("document.querySelector('#caption').textContent.includes('Perfect alignment')")
        # A wrapped toolbar can push the target below the fold on narrow screens.
        page.locator("#diagram").scroll_into_view_if_needed()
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
        page.fill('#where','Victoria Plaskett')
        assert page.locator('.stop:visible[href*="plaskettplates/"]').count() == 1
        page.fill('#where','Montreal')
        assert page.locator('.stop:visible').count()>=2
        page.fill('#where','Halifax')
        assert page.locator('.stop:visible[href*="labnextdoor/glider/"]').count() == 1
        assert page.locator('.stop:visible[href*="four-stars/"]').count() == 1
        page.fill('#where','Halifax neutrinos')
        page.click('#any')
        full()
        page.wait_for_selector('#k0')
        assert '/neutrinos/' in page.url and '3.41' in page.inner_text('.measured')
        page.click('#preset')
        assert page.is_visible('#board-win')
        page.click('#reset')
        page.fill('#find','BlackBerry')
        page.locator('.card:visible').first.click()
        full()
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
        full()
        page.wait_for_function("document.querySelector('#caption').textContent.includes('380 parts')")
        page.click('#reset')
        page.click('.setup')
        assert '380 parts' in page.inner_text('#caption')
        page.goto(base+'quantum-computer/')
        full()
        page.wait_for_selector('#guided')
        page.screenshot(path=shots/f'quantum-{width}.png')
        page.click('#guided')
        assert page.evaluate("document.activeElement.id === 'guided'")
        page.click('#guided')
        assert page.is_visible('#board-win')
        page.get_by_text('100 shots',exact=True).click()
        counts=page.locator('#state-rows tr td:last-child').all_text_contents()
        assert sum(map(int,counts))==100 and set(counts[1:7])=={'0'}
        page.click('#phase-switch')
        assert not page.is_visible('#board-win')
        page.click('#phase-read')
        assert '100 is certain' in page.inner_text('#caption')
        page.click('#phase-sample')
        assert page.locator('#state-rows tr td:last-child').nth(4).text_content()=='100'
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})")
        page.click('#share')
        shared=page.input_value('#share-url')
        page.goto(shared)
        page.reload()
        page.wait_for_selector('#phase-switch')
        assert '100 is certain' in page.inner_text('#caption')
        page.click('#phase-switch')
        assert '000 is certain' in page.inner_text('#caption')
        page.click('#phase-read')
        assert page.is_visible('#board-win')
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
        full()
        page.locator('#choices3 button').nth(1).click()
        assert page.is_visible('#board-win')
        page.goto(base+'error-correction/')
        full()
        page.locator('#choices1 button').nth(2).click()
        assert page.is_visible('#board-win')
        page.locator('#choices0 button').nth(5).click()
        page.get_by_text('Let the two checks choose the repair').click()
        assert 'logical bit flipped' in page.inner_text('#caption')
        page.goto(base)
        assert page.locator('.picks a').count()>=5
        page.fill('#find','DDO 154')
        page.locator('#card-galaxy-rotation').click()
        full()
        page.wait_for_selector('#fit')
        assert '45.50' in page.inner_text('#caption')
        assert 'Vgas 15.64' in page.text_content('#source-row')
        page.click('#hold')
        page.click('#fit')
        assert page.is_visible('#board-win')
        assert page.input_value('#k1')=='48'
        assert '#v=5,48,2.4,1,100' in page.get_attribute('#point-link','href')
        page.click('#swap')
        assert page.input_value('#k1')=='0'
        page.click('#swap')
        assert page.input_value('#k1')=='48'
        page.click('#forget')
        page.select_option('#galaxies',label='NGC2403')
        assert 'NGC2403' in page.inner_text('#caption')
        page.get_by_label('Previous measurement').click()
        assert float(page.input_value('#k4'))<100
        page.get_by_label('Next measurement').click()
        assert float(page.input_value('#k4'))==100
        if width==390:
            page.click('#jump-controls')
            assert page.evaluate("document.activeElement.id==='galaxies'")
        page.goto(base+'tunnelling/')
        full()
        page.click('#send1000')
        assert '1,000 simulated' in page.inner_text('.extra-play')
        page.click('#preset')
        assert 'starts a new count' in page.inner_text('.extra-play')
        page.goto(base+'bb84/')
        full()
        page.click('#eve')
        assert '3 disagreements' in page.inner_text('#reading')
        page.click('#many')
        assert '10,000' in page.inner_text('.extra-play')
        page.goto(base+'starflight/')
        full()
        page.click('#preset')
        assert '36.9°' in page.text_content('#diagram')
        page.goto(base+'chirp/#v=5,5,75')
        page.locator('.extra-play input').check()
        page.click('#listen')
        page.wait_for_function("document.querySelector('#listen').textContent==='Stop sound'")
        page.click('#listen')
        assert page.inner_text('#listen')=='Hear the chirp'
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
