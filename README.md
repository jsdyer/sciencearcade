# Science Arcade

[Play Science Arcade](https://coolcode.ca/sciencearcade/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Take the Canadian tour from BlackBerry and Stephen Hawking in Waterloo to the missing solar neutrinos in Sudbury. Try matching a black hole to the temperature of the microwave sky. Search by city, scientist or subject. Each challenge updates as you move the sliders. Drag directly on the lens, transit, black hole temperature or neutrino diagram. Use the small step buttons for precision, ask for a hint or reveal a working setup. Guess five gives you a daily round. Copy a setup to share your settings.
<!-- /coolcode:guide -->

The collection spans quantum interference, Bell correlations, polarizers, two kinds of time dilation, gravitational lensing, compact geometry, circle T-duality, orbital motion, exoplanet transits, chaos, light absorption, climate response, RC timing, screening probabilities, Monte Carlo sampling pathfinding, Hawking temperature and neutrino oscillations. The results are educational illustrations. No live measurements are downloaded. Sources and model limits accompany each experiment. Last model review, December 2026.

The daily selection and the first five prediction questions change at midnight UTC. Open #five to start the round. Subsequent rounds shuffle. Scores stay in memory. Shuffle uses session storage. Favourites use local storage. Share links encode bounded controls in the fragment. No slider settings are sent to the site. The shared CoolCode page counter runs on public pages. External sources open when followed.

## Expand or customize

The [Canadian tour](https://coolcode.ca/sciencearcade/canada/) is an independent guide. Entries distinguish research, teaching and historical connections. The Waterloo timeline lives in web/tour.html. For each documented connection, add a slug in web/canada.json with place, kind, title, story and labelled HTTPS sources. Omit experiments without a supported connection. An optional setup pairs a button label with slider values in order. An optional observation holds fixed published bars, units, uncertainties and a source in the story links. Recheck primary sources when editing. The build derives the tour, search terms, next stops and experiment notes from these entries. No source is fetched at runtime.

Add a matching prompt, hint, valid example and live scoring function in web/challenges.mjs. Keep the default unsolved. An optional drag record specifies an existing control, its horizontal SVG endpoints, an optional active region and snap distance, and a prompt. Keep a keyboard slider for every action. Optional examples in a model add labelled comparison buttons. Check that changing a control can both reach and leave the target. On phones the diagram can be unpinned while scrolling.

Edit the catalogue in web/model.mjs. Each record needs a unique slug, subject, evidence label, question, answer, notes with sources, related slugs, controls with bounds and units, a preset, a user-started sweep and a pure draw function returning trusted SVG, a summary and a legend. Add numerical checks to tests/model.test.mjs. Only use reviewed code and static strings in markup. Add matching external tool paths in scripts/experiments.py. The build derives individual pages, links, thumbnails, counts and the sitemap. Update hub discovery links when adding a new subject.

Run Node 22+ and Python 3.11+. Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. Install tests/browser-requirements.txt and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Preview with `python3 -m http.server 8000 --directory dist`. Push reviewed changes to main. GitHub Actions tests and deploys Pages. There is no scheduled collector. Revisit citations and scientific claims during editorial updates. Keep distinct evidence labels for measured results, idealizations and speculative assumptions.
