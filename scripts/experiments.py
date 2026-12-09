"""Generate searchable, shareable static pages from the browser's model catalogue."""
import json, re, subprocess
from html import escape
from canada import keywords, panel, read_stories, tour

CROSS = {
    'quantum-computer': [('datadrawer/?card=perimeter-talks','How many talks does Perimeter host?')],
    'error-correction': [('datadrawer/?card=perimeter-papers','Explore Perimeter research counts')],
    'hawking': [('datadrawer/?card=perimeter-postdocs','Who works at Perimeter?')],
    'grover': [('datadrawer/?card=perimeter-videos','Inside the recorded seminar archive')],
    'warming': [('datadrawer/?card=warming','See observed temperatures in Data Drawer'),('weatherarchive/','Local weather records')],
    'orbit': [('eclipseatlas/','Replay an eclipse'),('planetpapers/','Explore other planetary systems')],
    'transit': [('planetpapers/','Exoplanet discoveries'),('datadrawer/?card=planet-transits','Count discoveries by year')],
    'lens': [('chirproom/','Hear gravitational waves')], 'gravity-clock': [('chirproom/','Black hole mergers')],
    'clocks': [('clockchanges/','Explore civil clock changes')],
    'detour': [('slowweb/','Simulate network delays')],
    'chaos': [('datadrawer/?card=english-winters','Explore real winter variability')],
    'double-slit': [('labnextdoor/','Explore Canadian research instruments')],
}
def generate(stage,page,tool,render):
    command="""import {demos,state} from './model.mjs';
    console.log(JSON.stringify(demos.map(d=>({...d,picture:d.draw(state(d))[0]}))))"""
    items=json.loads(subprocess.check_output(['node','--input-type=module','-e',command],cwd=stage))
    by={d['slug']:d for d in items}
    if len(by)!=len(items) or any(not re.fullmatch('[a-z0-9-]+',k) for k in by):
        raise ValueError('Invalid experiment slugs')
    stories=read_stories(stage,by)
    tour(stage,tool,by,stories,render)
    thumbs=stage/'pictures';thumbs.mkdir()
    for k,d in by.items():
        (thumbs/(k+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 265" font-family="system-ui,sans-serif">'+d['picture']+'</svg>')
    for slug in ['',*by]:
        d=by[slug] if slug else items[0]
        out=stage/slug
        prefix='../' if slug else './'
        record=dict(tool)
        body=page
        if slug:
            out.mkdir()
            record.update(url=tool['url']+slug+'/',title=d['title'],description=d['hook'])
            body=re.sub(r'<title>.*?</title>','<title>'+escape(d['short'])+' · '+escape(d['title'])+' · Science Arcade</title>',page,flags=re.S)
        cards=''.join(f'<a class="card" id="card-{k}" data-canada="{escape(keywords(stories.get(k)))}" href="{prefix}{k}/"><img src="{prefix}pictures/{k}.svg" alt="" loading="lazy"><span class="mini">{escape(v["field"])} · {escape(v["kind"])}</span><h3>{escape(v["title"])}</h3></a>' for k,v in by.items())
        chip,story=panel(prefix,d["slug"],stories)
        body=body.replace("CANADA_CHIP",chip).replace("CANADA_STORY",story)
        links=[(prefix+k+'/',by[k]['short']) for k in d['related']]
        links.extend(('https://coolcode.ca/'+path,label) for path,label in CROSS.get(d['slug'],[]))
        body=body.replace('EXPERIMENT_SLUG',d['slug']).replace('EXPERIMENT_CARDS',cards).replace('EXPERIMENT_NOTES',d['notes']).replace('EXPERIMENT_HOOK',escape(d['hook'])).replace('EXPERIMENT_LINKS',''.join(f'<a href="{escape(href)}">{escape(label)}</a>' for href,label in links))
        trail = ''
        if not slug or slug in ('quantum-computer','error-correction','teleportation','grover'):
            steps = [('quantum-computer','Build a circuit'),('error-correction','Fix an error'),
                     ('teleportation','Teleport a state'),('grover','Run a search')]
            trail = '<nav class="quantum-path" aria-label="Quantum computing"><b>Quantum computing</b>' + ''.join(
                f'<a href="{prefix}{k}/"'+(' aria-current="page"' if slug==k else '')+f'>{label}</a>'
                for k,label in steps) + '</nav>'
        body=body.replace('QUANTUM_PATH',trail)
        body=render(body,record,prefix)
        if not slug:
            body=body.replace('<h1 id="title">'+escape(tool['title'],quote=True)+'</h1>','<h1 id="title">'+escape(d['title'])+'</h1>')
        (out/'index.html').write_text(body)
    if tool['source'].startswith('https://github.com/jsdyer/'):
        base='https://coolcode.ca'+tool['url']
        urls=[base,base+"canada/"]+[base+k+'/' for k in by]
        (stage/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>')
