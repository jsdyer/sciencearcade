"""Create searchable experiment previews from the published astronomy data."""
import csv
from html import escape
import json


QUESTIONS = {
    "plaskettplates": "Can you find a star’s orbit in old photographs?",
    "sparecycles": "One pulsar spins once. How many turns does the other make?",
}


def plate_plot(section):
    """Plot the actual phase and helium velocity, preserving the plate credit."""
    with (section / "plates.csv").open(newline="", encoding="utf-8") as stream:
        rows = list(csv.DictReader(stream))
    marks = []
    for row in rows:
        phase = float(row["published_phase"])
        velocity = float(row["helium_kms"])
        if not 0 <= phase <= 1 or not -250 <= velocity <= 250:
            raise ValueError("Check the plate preview scale")
        x = 92 + phase * 396
        y = 133 - velocity * .32
        colour = "#7eedd8" if velocity > 0 else "#ffc47d"
        marks.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7.5" fill="{colour}"/>')
    return (
        '<metadata>Helium velocities by published orbital phase. Adapted from '
        'T. J. Davidge, doi:10.3847/1538-3881/ad9389, CC BY 4.0, '
        'https://creativecommons.org/licenses/by/4.0/</metadata>'
        '<text x="26" y="34">Helium velocity · km/s</text>'
        '<g fill="none" stroke="#8098af"><path d="M92 53V213H488M92 133H488"/></g>'
        '<text x="73" y="79" text-anchor="end">+200</text>'
        '<text x="73" y="141" text-anchor="end">0</text>'
        '<text x="73" y="205" text-anchor="end">−200</text>'
        + ''.join(marks) +
        '<text x="90" y="245">0</text><text x="290" y="245" text-anchor="middle">Orbital phase</text>'
        '<text x="488" y="245" text-anchor="end">1</text>'
    )


def spin_plot(section):
    """Each vertical stroke marks one complete turn in the first 100 ms."""
    data = json.loads((section / "results.json").read_text())
    rates = {row["id"]: row["spin"] for row in data["records"] if "spin" in row}
    rows = []
    for star, y, colour in zip(data["pair"], (82, 181), ("#7eedd8", "#ffc47d"), strict=True):
        speed = float(rates[star])
        if not 0 < speed <= 600:
            raise ValueError("Check the pulsar preview scale")
        ticks = ''.join(f'M{40 + i * 4400 / speed:.1f} {y-18}v36' for i in range(1, int(speed / 10) + 1))
        rows.append(f'<text x="40" y="{y-32}">{speed:g} turns/s</text>'
                    f'<path d="M40 {y}H480" stroke="#8098af"/>'
                    f'<path d="{ticks}" stroke="{colour}" stroke-width="5"/>')
    return (''.join(rows) + '<text x="40" y="241">0 ms</text>'
            '<text x="480" y="241" text-anchor="end">100 ms</text>')


def previews(root, stage):
    directory = stage / "astronomy"
    directory.mkdir()
    terms = {}
    for slug, draw in (("plaskettplates", plate_plot), ("sparecycles", spin_plot)):
        tool = json.loads((root / "merged" / slug / "tool.json").read_text())
        terms[slug] = escape(" ".join([tool["title"], tool["description"], *tool["tags"]]))
        path = directory / (slug + ".svg")
        path.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 265" '
                        'font-family="system-ui,sans-serif" font-size="23" fill="#f9f6ff">'
                        + draw(stage / slug) + '</svg>')
    return terms


def cards(terms, prefix, *, tour=False):
    links = []
    for slug, words in terms.items():
        if tour and slug != "plaskettplates":
            continue
        if slug == "plaskettplates":
            alt = "Helium velocities switch sign over the orbit."
            source = "Plotted from T. J. Davidge · CC BY 4.0"
        else:
            alt = "Each tick marks one complete spin in 100 milliseconds."
            source = "Spin rates from Einstein@Home"
        image = f'<img src="{prefix}astronomy/{slug}.svg" loading="lazy" alt="{alt}">'
        question = f'<h3>{QUESTIONS[slug]}</h3>'
        if tour:
            links.append(f'<a class="card stop" data-kind="Observations" data-search="{words}" '
                         f'href="{prefix}{slug}/">{image}<span class="mini">Victoria · BC</span>'
                         f'{question}<p>Dominion Astrophysical Observatory<br><small>{source}</small></p>'
                         '<span class="playlink">Inspect the plates →</span></a>')
        else:
            label = "Plaskett Plates" if slug == "plaskettplates" else "Spare Cycles"
            links.append(f'<article class="card" id="card-{slug}" data-sky="{slug}" data-terms="{words}">'
                         f'<a href="{prefix}{slug}/">{image}<span class="mini">Astronomy · {label}</span>'
                         f'{question}<p>{source}</p></a><button type="button" hidden>Save favourite</button></article>')
    return ''.join(links)
