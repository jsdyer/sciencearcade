# Science Arcade

[Play Science Arcade](https://coolcode.ca/sciencearcade/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Play Guess five for a daily round, or start with the double slit. Send individual simulated arrivals, then mark the paths and watch the stripes disappear. Try a prediction, change the sliders and copy a link that restores your settings. Each experiment explains its assumptions and links to the underlying science. The hidden dimension is a hypothetical example. All diagrams are calculated locally.
<!-- /coolcode:guide -->

The collection spans quantum interference, Bell correlations, polarizers, two kinds of time dilation, gravitational lensing, compact geometry, circle T-duality, orbital motion, exoplanet transits, chaos, light absorption, climate response, RC timing, screening probabilities, Monte Carlo sampling and pathfinding. The results are educational illustrations. No live measurements are downloaded. Sources and model limits accompany each experiment. Last model review, December 2026.

The daily selection and the first five prediction questions change at midnight UTC. Open #five to start the round. Subsequent rounds shuffle. Scores stay in memory. Shuffle uses session storage. Favourites use local storage. Share links encode bounded controls in the fragment. No slider settings are sent to the site. The shared CoolCode page counter runs on public pages. External sources open when followed.

## Expand or customize

Edit the catalogue in web/model.mjs. Each record needs a unique slug, subject, evidence label, question, answer, notes with sources, related slugs, controls with bounds and units, a preset, a user-started sweep and a pure draw function returning trusted SVG, a summary and a legend. Add numerical checks to tests/model.test.mjs. Only use reviewed code and static strings in markup. Add matching external tool paths in scripts/experiments.py. The build derives individual pages, links, thumbnails, counts and the sitemap. Update hub discovery links when adding a new subject.

Run Node 22+ and Python 3.11+. Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. Install tests/browser-requirements.txt and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Preview with `python3 -m http.server 8000 --directory dist`. Push reviewed changes to main. GitHub Actions tests and deploys Pages. There is no scheduled collector. Revisit citations and scientific claims during editorial updates. Keep distinct evidence labels for measured results, idealizations and speculative assumptions.
