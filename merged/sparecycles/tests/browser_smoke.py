"""Exercise the published tool at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import tempfile
import sys, os, csv
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from build import build


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        shared=Path(temporary)/"assets"
        shared.mkdir()
        (shared/"tool-metrics.js").write_text("// Offline browser test")
        example = Path(temporary) / "preset-fixture"
        example.mkdir()
        shutil.copytree(ROOT / "web", example / "web")
        shutil.copytree(ROOT / "examples/common-pages", example / "common-pages")
        for name in ("tool.json", "README.md"):
            shutil.copyfile(ROOT / name, example / name)
        build(example)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
                for width in (1280,390,320):
                    page=browser.new_page(viewport={"width":width,"height":900})
                    errors=[]
                    page.on("pageerror",lambda err:errors.append(str(err)))
                    page.set_default_timeout(20000)
                    page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                    page.wait_for_selector("body[data-ready=true]")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    page.screenshot(path=str(screenshots / f"{width}.png"),full_page=True)
                    assert "37.7" in page.inner_text('#bb')
                    assert page.locator('#spin-picks').is_visible()
                    assert page.locator('#spin-picks').evaluate("b=>b.getBoundingClientRect().bottom") <= 568
                    page.locator('#spin-picks button').last.press("Enter")
                    assert '10.19' in page.inner_text('#spin-title')
                    assert page.url.endswith('#spin=j1913,j2039&view=answer')
                    page.fill('#spin-time','500')
                    assert '5.09' in page.locator('.spin-total').last.inner_text()
                    page.reload()
                    page.wait_for_selector('body[data-ready=true]')
                    assert '10.19' in page.inner_text('#spin-title')
                    page.click('#spin-replay')
                    page.wait_for_function("document.getElementById('spin-time').value < 1000")
                    page.click('#spin-replay')
                    page.click('#spin-next')
                    assert page.locator('#spin-picks').is_visible()
                    page.click('#spin-open')
                    assert page.url.endswith('#compare=j1913,j2007')
                    page.reload()
                    page.wait_for_selector('body[data-ready=true]')
                    assert not page.locator('#spin').is_visible()
                    page.click('#fast')
                    assert '37 turns/s' in page.inner_text('#fa')
                    page.click('#play')
                    page.wait_for_function("document.getElementById('scrub').value < 100")
                    page.click('#play')
                    page.fill('#query','no-results-here')
                    assert 'No matching' in page.inner_text('#story')
                    page.click('#clear')
                    page.select_option('#project','Asteroids@home')
                    assert '3 of' in page.inner_text('#count')
                    page.locator('#list button').last.click()
                    assert '328' in page.inner_text('#story')
                    page.reload()
                    page.wait_for_selector('body[data-ready=true]')
                    assert '328' in page.inner_text('#story')
                    page.fill('#query','Gaia')

                    with page.expect_download() as out:
                        page.click("#csv")
                    assert len(list(csv.reader(out.value.path().open())))>1
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    assert not errors, errors
                    page.close()
                browser.close()
        finally:
            server.shutdown()
            server.server_close()

if __name__=="__main__":
    main()
