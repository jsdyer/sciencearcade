"""Publish the offline Lab Next Door collection and reuse its cases on the Arcade shelf."""
from html import escape
import json
import shutil
import subprocess
import sys


def publish(root, stage):
    lab = root / "merged/labnextdoor"
    destination = stage / "labnextdoor"
    if destination.exists() or lab.is_symlink():
        raise ValueError("Invalid or conflicting Lab Next Door directory")
    subprocess.run([sys.executable, "scripts/build.py"], cwd=lab, check=True)
    shutil.copytree(lab / "dist", destination, ignore=shutil.ignore_patterns(".nojekyll"))
    cases = json.loads((destination / "data/labs.json").read_text())["cases"]
    # Reuse the illustration at each instrument's actual default setting.
    command = """
      import {draw} from './art.mjs';
      import {validReading} from './model.mjs';
      import {readFileSync} from 'node:fs';
      const {cases} = JSON.parse(readFileSync('./data/labs.json', 'utf8'));
      console.log(JSON.stringify(cases.map(c => {
        if (!validReading(c,c.start)) throw Error('Invalid initial lab setting');
        return draw[c.id](c.start);
      })));
    """
    pictures = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", command], cwd=destination))
    (destination / "pictures").mkdir()
    for case, art in zip(cases, pictures, strict=True):
        target = destination / "pictures" / (case["id"] + ".svg")
        target.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 310" '
                          'font-family="monospace" font-size="17" fill="#f9f6ff">' + art + '</svg>')
    return cases


def cards(cases, prefix, *, tour=False):
    links = []
    for case in cases:
        slug = case["id"]
        home, instrument, question = (escape(case[k]) for k in ("home", "instrument", "question"))
        terms = " ".join(escape(case[k]) for k in
                         ("home", "tab", "question", "instrument", "signal", "access"))
        terms += " Lab Next Door Canadian laboratories simulated"
        if tour:
            attrs = f'class="card stop" data-kind="Research instrument" data-search="{terms}"'
            label = home
            detail = f'<p>{instrument}</p><span class="playlink">Try a simulated reading →</span>'
        else:
            attrs = (f'class="card" id="card-lab-{slug}" data-lab="{slug}" '
                     f'data-canada="{terms}" data-instrument="{instrument}"')
            label = f'Canadian labs · {instrument}'
            detail = f'<p>{home}</p>'
        links.append(f'<a {attrs} href="{prefix}labnextdoor/{slug}/">'
                     f'<img src="{prefix}labnextdoor/pictures/{slug}.svg" loading="lazy" alt="">'
                     f'<span class="mini">{label}</span><h3>{question}</h3>{detail}</a>')
    return "".join(links)
