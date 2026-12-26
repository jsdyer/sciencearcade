"""Render the same sourced Canadian stories in the tour and beside experiments."""
from html import escape
import json
from urllib.parse import urlsplit


def read_stories(stage, catalogue):
    stories = json.loads((stage / 'canada.json').read_text())
    for slug, row in stories.items():
        if slug not in catalogue or not row['sources']:
            raise ValueError(f'Unlinked Canadian story: {slug}')
        for label, href in row['sources']:
            if not label or urlsplit(href).scheme != 'https' or not urlsplit(href).hostname:
                raise ValueError(f'Invalid source for {slug}')
    return stories


def keywords(row):
    if not row:
        return ''
    return ' '.join(['Canada Canadian', row['place'], row['kind'], row['title'],
                     row['story'], *(name for name, _ in row['sources'])])


def setup_path(slug, row):
    fragment = '#v=' + ','.join(map(str, row['setup'][1])) if 'setup' in row else ''
    return slug + '/' + fragment


def observation(row):
    if 'observation' not in row:
        return ''
    data = row['observation']
    maximum = max(v for _, v in data['bars'])
    bars = ''.join(f'<div>{escape(label)} · <b>{v:g}</b></div>'
                   f'<div class="bar" style="width:{100 * v / maximum:.3f}%"></div>'
                   for label, v in data['bars'])
    return (f'<figure class="measured"><figcaption><b>{escape(data["title"])}</b><br>'
            f'{escape(data["unit"])}</figcaption>{bars}'
            f'<p class="small">{escape(data["detail"])}</p></figure>')


def panel(prefix, slug, stories):
    if slug not in stories:
        return '', ''
    row = stories[slug]
    place = escape(row['place'])
    links = ' · '.join(f'<a href="{escape(href)}">{escape(label)}</a>'
                       for label, href in row['sources'])
    setup = (f'<a class="primary setup" href="{prefix}{setup_path(slug,row)}">'
             f'{escape(row["setup"][0])}</a>') if 'setup' in row else ''
    order = list(stories)
    following = order[(order.index(slug) + 1) % len(order)]
    chip = f'<a class="place" href="#canadian">Canada · {place.removeprefix("Canada · ")} ↓</a>'
    return chip, f"""<section class="more connection" id="canadian">
    <div class="eyebrow">Canadian connection · {escape(row['kind'])}</div>
    <h2>{escape(row['title'])}</h2><p class="location">{place}</p>
    <p>{escape(row['story'])}</p>{observation(row)}{setup}<p class="sources">{links}</p>
    <div class="split"><a href="{prefix}canada/#stops">Canadian tour and Waterloo timeline</a>
    <a href="{prefix}{setup_path(following, stories[following])}">Next stop · {escape(stories[following]['place'])} →</a></div></section>"""


def tour(stage, tool, catalogue, stories, render, labs):
    cards = []
    for slug, row in stories.items():
        d = catalogue[slug]
        cards.append(f"""<a class="card stop" data-kind="{escape(row['kind'])}"
        data-search="{escape(keywords(row)+' '+d['tags']+' '+d['title'])}" href="../{setup_path(slug,row)}">
        <img src="../pictures/{slug}.svg" loading="lazy" alt="">
        <span class="mini">{escape(row['place'])}</span><h3>{escape(row['title'])}</h3>
        <p>{escape(row['kind'])} · {escape(d['short'])}</p>
        <span class="playlink">Try the experiment →</span></a>""")
    template = stage / 'tour.html'
    page = template.read_text().replace('CANADIAN_STOPS', ''.join(cards) + labs)
    template.unlink()
    out = stage / 'canada'
    out.mkdir()
    info = dict(tool, title='Canadian connections in Science Arcade',
                description='Play the science behind Canadian discoveries, from Stephen Hawking in Waterloo to the missing solar neutrinos in Sudbury and a planet spotted by Canada’s MOST telescope.',
                url=tool['url'] + 'canada/')
    (out / 'index.html').write_text(render(page, info, '../'))
