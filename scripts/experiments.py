"""Generate searchable, shareable static pages from the browser's model catalogue."""
import json, re, subprocess
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlsplit
from astronomy import cards as sky_cards
from laboratories import cards as lab_cards
from canada import keywords, panel, read_stories, tour

FEATURED = [('tunnelling','Cross a barrier'),('starflight','Fly near light speed'),
            ('chirp','Hear black holes'),('galaxy-rotation','Fit a galaxy'),
            ('bb84','Catch a listener'),('quantum-computer','Build a circuit')]

CROSS = {
    'bb84': [('datadrawer/?card=perimeter-talks','Explore physics talks in Waterloo')],
    'quantum-computer': [('datadrawer/?card=perimeter-talks','How many talks does Perimeter host?')],
    'error-correction': [('datadrawer/?card=perimeter-papers','Explore Perimeter research counts')],
    'hawking': [('datadrawer/?card=perimeter-postdocs','Who works at Perimeter?')],
    'grover': [('datadrawer/?card=perimeter-videos','Inside the recorded seminar archive')],
    'warming': [('datadrawer/?card=warming','See observed temperatures in Data Drawer'),('weatherarchive/','Local weather records')],
    'orbit': [('eclipseatlas/','Replay an eclipse'),('planetpapers/','Explore other planetary systems')],
    'transit': [('planetpapers/','Exoplanet discoveries'),('datadrawer/?card=planet-transits','Count discoveries by year')],
    'clocks': [('clockchanges/','Explore civil clock changes')],
    'detour': [('slowweb/','Simulate network delays')],
    'chaos': [('datadrawer/?card=english-winters','Explore real winter variability')],
}
class References(HTMLParser):
    """Publish the external reading links already shown with the model."""

    def __init__(self, notes):
        super().__init__()
        self.links = []
        self.href = None
        self.parts = []
        self.feed(notes)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.href = dict(attrs).get("href") or ""
            self.parts = []

    def handle_data(self, data):
        if self.href is not None:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag != "a" or self.href is None:
            return
        href, self.href = self.href, None
        target = urlsplit(href)
        if not target.netloc or target.hostname == "coolcode.ca":
            return
        label = " ".join("".join(self.parts).split())
        if (not label or target.scheme != "https" or not target.hostname
                or target.username is not None or any(c.isspace() for c in href)):
            raise ValueError("Check the experiment reference")
        if [label, href] not in self.links:
            self.links.append([label, href])


def feed_item(d):
    links = References(d["notes"]).links
    if not links:
        raise ValueError("Add a reading link for " + d["slug"])
    return dict(slug=d["slug"], title=d["title"], label=d["field"] + " · " + d["kind"],
                intro=d["hook"], references=links)


def generate(stage,page,tool,render,labs,sky):
    command="""import {demos,state} from './model.mjs';
    import {walks} from './walkthroughs.mjs';
    console.log(JSON.stringify(demos.map(d=>({...d,hook:walks[d.slug]?.[0]||d.hook,picture:d.draw(state(d))[0]}))))"""
    items=json.loads(subprocess.check_output(['node','--input-type=module','-e',command],cwd=stage))
    by={d['slug']:d for d in items}
    if len(by)!=len(items) or any(not re.fullmatch('[a-z0-9-]+',k) for k in by):
        raise ValueError('Invalid experiment slugs')
    stories=read_stories(stage,by)
    tour(stage,tool,by,stories,render,lab_cards(labs, "../", tour=True)
         + sky_cards(sky, "../", tour=True))
    template = stage / 'four-stars' / 'index.html'
    info = dict(tool, title='Compare four stellar spectra', url=tool['url']+'four-stars/',
                description='Which 4,000 K star is the giant? Compare sodium and hydrogen absorption '
                            'in synthetic ChromaStar spectra from Saint Mary’s University.')
    template.write_text(render(template.read_text(), info, '../'))
    template = stage / 'kepler.html'
    info = dict(tool, title='Find a real exoplanet transit', url=tool['url']+'kepler/',
                description='Mark dips in Kepler measurements for three stars. Predict a third dip, compare it with NASA readings and try its depth in the simulator.')
    out = stage / 'kepler'
    out.mkdir()
    (out/'index.html').write_text(render(template.read_text(),info,'../'))
    template.unlink()
    from planet_years import reference
    out = stage/'planet-years'
    _, edition = reference(out)
    info = dict(tool, title='Compare years on the eight planets', url=tool['url']+'planet-years/',
                description='Choose an Earth time span, then compare complete orbits and partial years on each planet. See how two sources compare for year lengths.')
    template = out/'index.html'
    template.write_text(render(template.read_text().replace('PERIOD_EDITION', edition), info, '../'))
    shelf = dict.fromkeys([k for k,_ in FEATURED if k in by] + list(by))
    export = dict(schema="coolcode.science.v1", items=[feed_item(by[k]) for k in shelf])
    (stage / "feed.json").write_text(
        json.dumps(export, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    thumbs=stage/'pictures';thumbs.mkdir()
    for k,d in by.items():
        (thumbs/(k+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 265" font-family="system-ui,sans-serif">'+d['picture']+'</svg>')
    for slug in ['',*by]:
        d=by[slug] if slug else items[0]
        out=stage/slug
        prefix='../' if slug else './'
        record=dict(tool)
        # Keep the lesson toolbar compact. Astronomy also appears in search
        # and in related links beside the relevant experiments.
        sky_links = ('<a class="pill" href="./four-stars/">Compare four stars</a>'
                     '<a class="pill" href="./plaskettplates/">Trace a binary orbit</a>'
                     '<a class="pill" href="./sparecycles/">Race two pulsars</a>')
        body=page.replace("SKY_LINKS", "" if slug else sky_links)
        if slug:
            out.mkdir()
            record.update(url=tool['url']+slug+'/',title=d['title'],description=d['hook'])
            body=re.sub(r'<title>.*?</title>','<title>'+escape(d['short'])+' · '+escape(d['title'])+' · Science Arcade</title>',page,flags=re.S)
        cards=''.join(f'<a class="card" id="card-{k}" data-canada="{escape(keywords(stories.get(k)))}" href="{prefix}{k}/"><img src="{prefix}pictures/{k}.svg" alt="" loading="lazy"><span class="mini">{escape(v["field"])} · {escape(v["kind"])}</span><h3>{escape(v["title"])}</h3></a>' for k,v in ((key,by[key]) for key in shelf))
        cards += lab_cards(labs, prefix) + sky_cards(sky, prefix)
        chip,story=panel(prefix,d["slug"],stories)
        body=body.replace("CANADA_CHIP",chip).replace("CANADA_STORY",story)
        links=[(prefix+k+'/',by[k]['short']) for k in d['related']]
        if slug in ("orbit", "transit", "galaxy-rotation", "starflight"):
            links.append((prefix + "plaskettplates/?view=published&plate=7282&line=he", "Trace a star’s orbit on photographic plates"))
        if slug in ("transit", "starflight", "absorption", "galaxy-rotation"):
            links.append((prefix + "four-stars/", "Compare absorption lines in four stars"))
        if slug in ("clocks", "gravity-clock", "chirp", "hawking"):
            links.append((prefix + "sparecycles/#compare=j2007,j2039", "Race two pulsars for 100 ms"))
        if slug in ('orbit','transit'):
            links.insert(0,('../planet-years/', 'Compare the lengths of planetary years'))
        if slug == 'transit':
            links.insert(0,('../kepler/', 'Try this with real Kepler observations'))
        if slug == "chirp":
            links[:0] = [(prefix + "chirproom/#merger", "Hear the LIGO recording"),
                         (prefix + "chirproom/#challenge", "Try the blind listening challenge"),
                         (prefix + "chirproom/#three-sites", "Compare LIGO and Virgo")]
        if slug in ("lens", "gravity-clock"):
            links.append((prefix + "chirproom/", "Hear gravitational waves in Chirp Room"))
        lab_links = {
            "double-slit": ("plate", "Use X-rays to reveal a hidden portrait"),
            "neutrinos": ("muon", "Compare two particle counters at TRIUMF"),
            "polarizers": ("plate", "Scan a photograph with X-rays"),
            "clocks": ("muon", "Count detections from muon decays"),
        }
        if d["slug"] in lab_links:
            key, label = lab_links[d["slug"]]
            links.append((prefix + "labnextdoor/" + key + "/", label))
        links.extend(('https://coolcode.ca/'+path,label) for path,label in CROSS.get(d['slug'],[]))
        body=body.replace('EXPERIMENT_SLUG',d['slug']).replace('EXPERIMENT_CARDS',cards).replace('EXPERIMENT_NOTES',d['notes']).replace('EXPERIMENT_HOOK',escape(d['hook'])).replace('EXPERIMENT_LINKS',''.join(f'<a href="{escape(href)}">{escape(label)}</a>' for href,label in links))
        trail = ''
        if not slug or slug in ('quantum-computer','error-correction','teleportation','grover','bb84'):
            steps = [('quantum-computer','Build a circuit'),('error-correction','Fix an error'),
                     ('teleportation','Teleport a state'),('grover','Run a search'),('bb84','Send a quantum key')]
            trail = '<nav class="quantum-path" aria-label="Quantum computing"><b>Quantum computing</b>' + ''.join(
                f'<a href="{prefix}{k}/"'+(' aria-current="page"' if slug==k else '')+f'>{label}</a>'
                for k,label in steps) + '</nav>'
        if not slug:
            choices = ''.join(f'<a href="./{k}/"><img src="./pictures/{k}.svg" width="180" height="92" alt=""><span>{label}</span></a>'
                              for k,label in FEATURED if k in by)
            gallery = ('<div class="split pick"><b>Try an experiment</b>'
                       f'<a href="#shelf">Browse all {len(by) + len(labs) + len(sky)} ↓</a></div>'
                       f'<nav id="quick" class="picks" aria-label="Try an experiment">{choices}</nav>')
            body=body.replace('<nav id="quick" aria-label="Popular experiments"></nav>',gallery)
            body=body.replace('QUANTUM_PATH','').replace('<noscript>',trail+'<noscript>')
        else:
            body=body.replace('QUANTUM_PATH',trail)
        body=render(body,record,prefix)
        if not slug:
            body=body.replace('<h1 id="title">'+escape(tool['title'],quote=True)+'</h1>','<h1 id="title">'+escape(d['title'])+'</h1>')
        (out/'index.html').write_text(body)
    if tool['source'].startswith('https://github.com/jsdyer/'):
        base='https://coolcode.ca'+tool['url']
        urls=[base,base+"canada/",base+"kepler/",base+"field-lab/",base+"planet-years/",base+"chirproom/"]+[base+k+'/' for k in by]
        urls.extend(base + slug + "/" for slug in sky)
        urls.extend(base + page.parent.relative_to(stage).as_posix() + "/"
                    for page in sorted((stage / "labnextdoor").rglob("index.html")))
        (stage/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>')
