# Science Arcade

[Play Science Arcade](https://coolcode.ca/sciencearcade/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Try Predict a third dip. The first two dips show how often a planet passes in front of its star. Mark when you think it crossed again, then reveal what Kepler saw. Try that planet’s size in the transit simulator or compare published orbit measurements in Planet Papers.
Each of the 28 guided simulations starts with one question and a hint about where to look. At the end, try the idea in a different situation. Either answer gives an explanation and you can change your mind. A short reading under the picture explains the result. Jump between any two steps to compare them. The third step explains what you saw. Select Try the controls yourself to open the full experiment. Start with the three-step guide on each picture. The big button changes the experiment and explains what to watch. Back lets you compare. Open the word guide for unfamiliar terms or hide the guide to use the full controls. Try Two clocks first.
Try quantum tunnelling, fly near light speed or listen to two black holes spiral together. Fit a halo to real measurements from 175 galaxies. Switch on a listener in the BB84 photon exchange. Use Hold for comparison, change a setting, then Swap setups to see what moved. Comparisons last until you leave the page.
Build a three-qubit circuit. Add a gate, replay each step and compare a hundred simulated measurements with the exact odds. Try correcting a bit flip, teleporting a state or stopping a quantum search at its first peak. Take the Canadian tour from BlackBerry and Stephen Hawking in Waterloo to the missing solar neutrinos in Sudbury. Try matching a black hole to the temperature of the microwave sky. Search by city, scientist or subject. Each challenge updates as you move the sliders. Drag directly on the lens, transit, black hole temperature or neutrino diagram. Use the small step buttons for precision, ask for a hint or reveal a working setup. Guess five gives you a daily round. Copy a setup to share your settings.
In the field lab, choose Tide challenge. Look at two days of gauge readings, move the dotted line to your guess for the highest hourly reading on day 3, then reveal the result. Try Vancouver and Saint John to see how differently two stations can behave.
Open Compare planet years. Give Uranus 84 Earth years. Find out whether it has finished its first orbit and how long the remaining fraction takes.
Choose Canadian labs. Keep a wind tunnel reading at 50 km/h, double the speed and compare the simulated drag. Check how researchers tested a truck, then read about facility access. The illustrated settings are hypothetical.
Open the black hole chirp lesson. Listen to the simulation, switch to LIGO and compare the merger with an earlier signal. Choose Inspect this recording for a pitch map or try the blind listening challenge.
Try the pulsar race in Spare Cycles. Guess how many times one neutron star spins before the other completes one turn. Drag the clock to see both turn counts change.
Select Trace a binary orbit. On plate 7282, read the helium velocity. Advance one plate and check which way the star is moving eight days later. Then choose Race two pulsars and play a tenth of a second in slow motion.
Choose Compare four stars. Look between the sodium lines in two 4,000 K models from Saint Mary’s University. Which curve climbs higher? Switch to hydrogen and see where the two stars trade places.
<!-- /coolcode:guide -->

The [quantum computer](https://coolcode.ca/sciencearcade/quantum-computer/) simulates three ideal qubits in ABC order with up to 16 gates. Shots are independent final measurements. Counts stay in memory and clear when the setup changes. The state inspector shows complex amplitudes, which would require additional measurements to infer on real hardware. The linked error model assumes independent bit flips. The teleportation model shows conditional states. Grover search uses one marked item. No hardware or account is required.

Try [two states with identical odds](https://coolcode.ca/sciencearcade/quantum-computer/#v=3,1,19,22). Reverse one phase and measure again. Reveal with three gates reverses the two controlled flips and the original Hadamard, turning the relative sign into a measurable first bit. Switch phases again to compare both outcomes.

The collection spans quantum interference, Bell correlations, polarizers, two kinds of time dilation, gravitational lensing, compact geometry, circle T-duality, orbital motion, exoplanet transits, chaos, light absorption, climate response, RC timing, screening probabilities, Monte Carlo sampling, pathfinding, Hawking temperature and neutrino oscillations. The results are educational illustrations. No live measurements are downloaded. Sources and model limits accompany each experiment. Last model review, December 2026.

The daily selection and the first five prediction questions change at midnight UTC. Open #five to start the round. Subsequent rounds shuffle. Scores stay in memory. Shuffle uses session storage. Favourites use local storage. Share links encode bounded controls in the fragment. No slider settings are sent to the site. The shared CoolCode page counter runs on public pages. External sources open when followed.

## From stellar orbits to pulsar spins

[Plaskett Plates](https://coolcode.ca/sciencearcade/plaskettplates/?view=published&plate=7282&line=he) compares 19 observations made near Victoria from 1921 through 1939. Follow the sign of the helium velocity, then try your own orbital period. The [section guide](merged/plaskettplates/README.md) credits T. J. Davidge, explains the CC BY 4.0 adaptation and lists checks against the paper. [Original edition](https://github.com/jsdyer/plaskettplates/tree/27836f5afa0756cdbf5b809be4816cccaed7cbf7).

[Pulsar race](https://coolcode.ca/sciencearcade/sparecycles/#spin=j1913,j2039&view=play) compares all ten pairs of five stars. Inspect the published rates and replay a single turn in six seconds. [Spare Cycles](https://coolcode.ca/sciencearcade/sparecycles/#compare=j2007,j2039) shows rotations calculated from published spin rates. Play two pulsars side by side and inspect the volunteer computing results. The [section guide](merged/sparecycles/README.md) explains the dates, sources and rounding. [Original edition](https://github.com/jsdyer/sparecycles/tree/4e55507e5a416a0d5737b9ec812ac2461d8e7f3a).

These two manually reviewed editions share the experiment shelf and appear under Astronomy. The cards plot the measured helium velocities and count complete turns from the published pulsar rates. Save favourite on a card keeps that experiment in the same browser as your other favourites. They keep their original section counters, plate queries and record fragments. They do not change the daily sequence of 28 simulations or add any scheduled jobs.

## Galaxy observations and sound

[Galaxy rotation](https://coolcode.ca/sciencearcade/galaxy-rotation/) adapts SPARC Table 2, Federico Lelli, Stacy McGaugh and James Schombert (2016), [original project](https://astroweb.cwru.edu/SPARC/), [archived release](https://zenodo.org/records/16284118), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We grouped the 3,391 measurements by galaxy and retained radius, speed, random error and three signed mass contributions. The halo, error score and charts are our calculations. Keep attribution and the data licence with the derived table. The edition is fixed. There is no periodic collection.

To reproduce the extract, download MassModels_Lelli2016c.mrt from that release and run `python scripts/import_sparc.py /path/to/MassModels_Lelli2016c.mrt`. The importer checks the exact digest. Preserve the order of galaxy IDs in shared links if adding a later edition. Verify the source, column definitions and units again before changing the digest.

The [black hole chirp lesson](https://coolcode.ca/sciencearcade/chirp/) offers a simulation and two measured excerpts. Press play to create audio. No microphone or audio upload is involved. Held comparisons keep settings and the previous caption in memory. Swapping restores controls and recalculates the diagram. Random trials, sound playback and comparison history are excluded from shared links. BB84 batches are deliberately reproducible public teaching examples.

## Hear a real merger

The [chirp lesson](https://coolcode.ca/sciencearcade/chirp/) starts with the simulated tone. The mass sliders and curve always describe that simulation. Choose LIGO to play a 170 ms excerpt from the 2015 merger or from an earlier part of the same signal. Both use the filtered average of Hanford and Livingston after the published timing and sign adjustment. Speed changes pitch and duration. The simulation’s pitch boost leaves its duration unchanged.

The lesson only requests the recording after Play. [Chirp Room](https://coolcode.ca/sciencearcade/chirproom/#merger) uses the same samples to plot a spectrogram. Inspect this recording keeps your speed and window. Try the [listening challenge](https://coolcode.ca/sciencearcade/chirproom/#challenge), inspect the [Toronto research and published simulation](https://coolcode.ca/sciencearcade/chirproom/#canada), or [compare three observatories in 2017](https://coolcode.ca/sciencearcade/chirproom/#three-sites). Audio starts only when requested.

The [original project](https://github.com/jsdyer/chirproom/tree/01a1de37e3a1dc2e8d9e156f1d7835958bc0a7bf) lives in [merged/chirproom](merged/chirproom/). See its guide for the GWOSC data licence, processing, source receipts and saved fragments. The [monthly workflow](.github/workflows/refresh-chirproom.yml) retrieves both GW150914 inputs, checks the processed edition against the reviewed samples and updates only the [2015 retrieval stamp](https://coolcode.ca/sciencearcade/chirproom/data/edition.json). A failed check preserves the last edition. The 2017 recordings and Figure 1 curves stay fixed.

## [Find a real transit](https://coolcode.ca/sciencearcade/kepler/)

[Predict the third dip of TrES-2](https://coolcode.ca/sciencearcade/kepler/#predict=11446443-1) or select two neighbouring dips in the full month and follow the prediction link when a third crossing is available. Each puzzle hides the next part of the light curve. Subtract the first day from the second, then add the interval to the second day. For example, 3.596 − 1.124 gives roughly 2.47 days, so try day 6.07. Tap the shaded region, use the slider or type your guess. Reveal the readings to compare. A puzzle link includes only the Kepler target ID and pair number. Friends can try it without seeing your answer.

The 23 puzzles use groups of three observed dips across three stars. Both intervals must agree with one reference orbit each. The nearest retained sample needs to fall in the third dip to count as a hit. Gaps exceeding about half a sample interval from the guess earn no score. Inspect the three original timestamps and brightnesses or download the full CSV. The simulator opens with an approximate planet-to-star size ratio from the third dip and a central crossing. Planet Papers opens the matching planet’s published orbital periods.

The observing lab is a companion to the existing transit model. It preserves all 28 experiments. Each target has a stable KIC fragment. The hint moves the slider to a dip, then to a neighbour. A second selection measures the elapsed days. A gap of multiple published periods is labelled with the inferred number of orbits. The simple radius ratio uses the square root of the fractional depth. Finite exposures, stellar limb darkening, path geometry and noise all affect the result. These are observations of known systems, not new detections.

[Kepler at MAST](https://archive.stsci.edu/missions-and-data/kepler) supplies the NASA Kepler Quarter 1 long-cadence FITS files from 13 May to 15 June 2009. Files, field names and SHA-256 hashes are pinned by the importer. We retain finite, positive PDCSAP_FLUX at finite TIME and SAP_QUALITY zero. We divide each by the retained median and keep 5 decimal places of percent and 6 decimal places of BKJD. The fixed comparison periods are from the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/), operated at Caltech/IPAC for NASA, [Christiansen et al. (2025)](https://doi.org/10.3847/PSJ/ade3c2). On 13 December 2026 the default Planetary Systems rows were Stassun et al. (2017) for TrES-2 b and Esteves et al. (2015) for Kepler-6 b and Kepler-7 b. To review, run this query at the [TAP service](https://exoplanetarchive.ipac.caltech.edu/TAP/sync) with format=json.

```sql
SELECT pl_name, pl_orbper, pl_refname FROM ps WHERE default_flag=1
AND pl_name IN ('TrES-2 b','Kepler-6 b','Kepler-7 b')
```

## [Compare planet years](https://coolcode.ca/sciencearcade/planet-years/)

Choose a time span from zero to 200 Earth years and compare it with the orbital periods of all eight planets. The inner track measures Earth’s current orbit. The outer track shows the selected planet. Arcs measure elapsed fractions of an orbit, with a shared start and constant progress. The track sizes and angles have no sky-position or calendar meaning. Visitors’ choices stay in their browser.

The calculator uses the sidereal orbital periods in [NASA/JPL’s Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html), source B, retrieved December 19, 2026. Elapsed Earth years × Earth’s tabulated period ÷ the selected planet’s period gives the number of orbits. The remaining fraction times the planet’s period times [365.25 days per Julian year](https://ssd.jpl.nasa.gov/astro_par.html) gives the time to the next complete lap. At the exact start of a lap, the next lap takes one full period. The comparison cards round fractional totals.

The Tuesday 08:41 UTC workflow queries [Solar System OpenData](https://api.le-systeme-solaire.net/en/) once for English names, planet flags and sidereal orbital periods in days. The API spells its field `sideralOrbit`. The check requires one positive, finite value for every reference planet, including Earth. Differences of up to 0.1% relative to JPL count as agreement. This is an editorial comparison tolerance allowing for rounding and source editions. A difference over 0.1% flags the planet and fails the workflow after publication. A difference over 5% suggests a unit or mapping problem, so the previous comparison stays visible. An access error or missing entry also preserves that comparison with the date and reason for the failed check. Reviews older than nine days are flagged.

Only dated outcomes, an edition fingerprint and agreement flags enter [check.json](https://coolcode.ca/sciencearcade/planet-years/check.json). [API health](https://coolcode.ca/sciencearcade/api-health.json) reports source access separately from scientific agreement. The provider table is never saved, served to a browser or used as an automatic replacement for JPL values.

## Canadian labs

[Lab Next Door](https://coolcode.ca/sciencearcade/labnextdoor/) joins the search shelf and the Canadian tour. Each illustration lets you compare readings and follow the real study, facility and visitor links. The labels identify hypothetical inputs. The studies supply the evidence. The [original source](https://github.com/jsdyer/labnextdoor/tree/f0bad8b4bb23edaa15209d482b46a5a31073bcf8) and the [bundled collection](merged/labnextdoor/) share the same reviewed data.

| Try an instrument | Check against the source |
| --- | --- |
| [Ottawa wind tunnel](https://coolcode.ca/sciencearcade/labnextdoor/wind/) | Compare simulated drag with the test assumptions behind the fuel estimate. |
| [Saskatoon X-ray imaging](https://coolcode.ca/sciencearcade/labnextdoor/plate/) | Reveal an invented portrait. Trace the tarnish research at Canadian Light Source and the recovery scans at Cornell. |
| [Halifax Wave Glider](https://coolcode.ca/sciencearcade/labnextdoor/glider/) | Move the receiver out of range and read the Cape Breton mission report. |
| [Vancouver muon counters](https://coolcode.ca/sciencearcade/labnextdoor/muon/) | Change the split between simulated detectors and read the TRIUMF study. |

Copy view link saves the selected case, current value and optional retained reading in the fragment. [Earlier links](https://coolcode.ca/sciencearcade/labnextdoor/#case=glider&value=100&kept=-150) work on the collection page. Saving an exhibit stores its ID with existing Science Arcade favourites in this browser. Slider settings and comparisons stay in memory until you leave or share them. These four exhibits are separate from the 28 guided simulation records in the science feed.

## [Compare four stars](https://coolcode.ca/sciencearcade/four-stars/)

The searchable astronomy shelf and the Halifax stop on the Canadian tour lead to synthetic spectra from [ChromaStar](https://openstars.smu.ca/ChromaStarSVG/ChromaStarGas.html) by Dr. Ian Short, Saint Mary’s University. These four outputs are displayed with permission. Keep the source credit and link. The fixed models, generated January 1, 2027, are separate from the Kepler observations, Plaskett Plates and the feed of 28 guided simulations.

At [589.345 nm](https://coolcode.ca/sciencearcade/four-stars/#view=sodium&nm=589.345), between the two sodium dips, the dwarf reaches about 44% of its highest sampled surface flux in this window and the giant reaches about 87% of its own. The cursor interpolates linearly between neighbouring samples. The logged columns in the download preserve the printed precision and repeated samples. The plots collapse identical points. There are too few samples around sodium for a useful comparison with the hot model. Choose hydrogen or visible light to see all four.

## Expand or customize

To reproduce the four spectra, use ChromaStar’s detailed flux spectral energy distribution printout. Set the effective temperature in kelvins and log g in cgs units to (4000, 4.5), (4000, 1.5), (5800, 4.5) and (10000, 4.0). Keep log metallicity at zero (solar), mass at one solar mass and other settings at their defaults. Retain the two printed log columns as strings in wavelength order in `web/four-stars/data.mjs`, including repeats. Preserve the previous capture in Git, verify the edition and review the model comparisons before changing them. Review reuse permission before adding other outputs.

Edit wavelength windows in `web/four-stars/model.mjs`. Give each a stable, unique ID and a range bracketed by samples with at least two distinct wavelengths inside. Keep the sodium pair first for the shelf preview. The browser draws curves from the bundled data. Changes to the cursor and window stay in the URL fragment. No credentials, scheduled refresh or remote model calls are needed. Run the tests and build below, then push to main for the Pages workflow. Check the search term ChromaStar, the Halifax tour stop and the CSV on the published page.


Edit listening trials in `merged/chirproom/web/pairs.mjs`. Check the [source reproduction steps](merged/chirproom/README.md) before changing any historical edition. Run `python3 merged/chirproom/scripts/refresh.py` with NumPy and SciPy to recheck the two original detector recordings or run **Check Chirp Room detector recordings** on main. The separate weekly planet check remains in Pages.

For a Canadian laboratory, edit `merged/labnextdoor/web/data/labs.json`. Keep existing IDs and source links. Follow the [instrument guide](merged/labnextdoor/README.md) to add the illustration, calculation and tests. Each case generates its own route, artwork, searchable shelf entry, tour stop and sitemap entry. Review access information and the source date manually. The bundle requires no credentials or new scheduled fetches.

For the astronomy sections, follow the edition checks in their respective guides before editing `merged/plaskettplates/web/plates.csv` or `merged/sparecycles/web/results.json`. Run all checks from the Science Arcade root with Playwright and Chromium installed.

```sh
set -e
node --test tests/*.test.mjs merged/*/tests/*.test.mjs
for suite in tests merged/*/tests; do python3 -m unittest discover -s "$suite" -v; done
python3 scripts/build.py
for smoke in tests/browser_smoke.py merged/*/tests/browser_smoke.py; do python3 "$smoke"; done
```

Push the reviewed changes to Science Arcade main. Verify the case links, source file and sitemap after the combined Pages release.

To change the period reference, edit `web/planet-years/periods.json` with JPL sidereal years and the retrieval date, retain Earth and use exact English names supported by the comparison source. Update the page’s source note and the illustration order. For a new reference edition remove the previous `web/planet-years/check.json` from the current tree, keeping the older edition and its checks in Git history. The build rejects a comparison linked to a different edition. The ordinary offline build needs no key. Set the raw token as the `SOLAR_SYSTEM_API_KEY` repository Actions secret. Reviewed main pushes and the weekly run perform the check. For an immediate recheck use **Actions → Browser tool · Check and publish → Run workflow** on main. Verify the resulting period check and API health links after the build and publication steps below.

To reproduce these historical observations run `python3 scripts/import_kepler.py` or add `--folder PATH` for downloaded files named with nine-digit KIC numbers and the .fits suffix. The importer uses only the standard library. To add a star, check the target ID, published period, Q1 file hash and transit timings, append its tuple in STARS, regenerate and review the graph and tests. Select quiet stars with isolated deep dips and review the settings in web/kepler-model.mjs, including minimum depth, gap and tap radius. Verify the new period against clean adjacent dips and check for skipped crossings. Check the puzzle windows and update the expected count in tests/kepler.test.mjs. Confirm an orbital-period result for the specific planet in Planet Papers before adding a KIC to the optional link map in web/kepler-challenge.mjs. Preserve old IDs and puzzle links. There is no recurring request for these historical observations. Follow the build and deployment steps below.

The normal Pages build also publishes [feed.json](https://coolcode.ca/sciencearcade/feed.json).
The CoolCode catalogue refresh reads this file for [The Feed](https://coolcode.ca/feed/).
Keep the experiment slug stable, write a plain opening question, identify what
the model illustrates and include an external HTTPS reference in its notes.
The export uses the same question, introduction, scientific status and readings
as the experiment. Run the ordinary tests and build, then check the published
entry, image and references. No second experiment list needs editing.

Add a plain opening sentence, three illustrated settings and a short explanation of unfamiliar words in web/walkthroughs.mjs. A null setting uses the ordinary initial controls. The guide reads the same controls as the drawing and steps aside when visitors try their own settings. Keep the shared link and initial experiment unchanged.

The additional experiments live in web/more.mjs with calculations in physics.mjs and galaxies.mjs. Use web/play.mjs for controls that need browser APIs. Update FEATURED in scripts/experiments.py to change the illustrated starting choices.

Keep gate IDs stable in web/quantum.mjs. Append new gates, implement their action in evolve, expose them in web/composer.mjs and add state and browser tests. Update the shared link tests before changing the circuit length or wire order. The model stores the selected step followed by the ordered gate IDs. Zero pads unused slots.

The [Canadian tour](https://coolcode.ca/sciencearcade/canada/) is an independent guide. Entries distinguish research, teaching and historical connections. The Waterloo timeline lives in web/tour.html. For each documented connection, add a slug in web/canada.json with place, kind, title, story and labelled HTTPS sources. Omit experiments without a supported connection. An optional setup pairs a button label with slider values in order. An optional observation holds fixed published bars, units, uncertainties and a source in the story links. Recheck primary sources when editing. The build derives the tour, search terms, next stops and experiment notes from these entries. No source is fetched at runtime.

Add a matching prompt, hint, valid example and live scoring function in web/challenges.mjs. Keep the default unsolved. An optional drag record specifies an existing control, its horizontal SVG endpoints, an optional active region and snap distance, and a prompt. Keep a keyboard slider for every action. Optional examples in a model add labelled comparison buttons. Check that changing a control can both reach and leave the target. On phones the diagram can be unpinned while scrolling.

Edit the catalogue in web/model.mjs. Each record needs a unique slug, subject, evidence label, question, answer, notes with sources, related slugs, controls with bounds and units, a preset, a user-started sweep and a pure draw function returning trusted SVG, a summary and a legend. Add numerical checks to tests/model.test.mjs. Only use reviewed code and static strings in markup. Add matching external tool paths in scripts/experiments.py. The build derives individual pages, links, thumbnails, counts and the sitemap. Update hub discovery links when adding a new subject.

Run Node 22+ and Python 3.11+. Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. Install tests/browser-requirements.txt and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Preview with `python3 -m http.server 8000 --directory dist`. Push reviewed changes to main. GitHub Actions tests and deploys Pages. Only the planetary period comparison is scheduled. Revisit citations and scientific claims during editorial updates. Keep distinct evidence labels for measured results, idealizations and speculative assumptions.

### Starting with the picture

Try Predict a third dip. The first two dips show how often a planet passes in front of its star. Mark when you think it crossed again, then reveal what Kepler saw. Try that planet’s size in the transit simulator or compare published orbit measurements in Planet Papers.
Each of the 28 guided simulations opens with an everyday question and three guided changes. The last step explains what happened. **Try the controls yourself** opens the sliders, challenges and extra readings without changing the picture. A shared setup opens with all controls visible. The maths, sources, Canadian connections and model limits remain available below. Keep the questions and takeaways in web/basics.mjs in step with the examples in web/walkthroughs.mjs.

Guided readings in web/readings.mjs describe only the fixed examples in web/walkthroughs.mjs. Check all three captions against the model when changing a preset. Custom settings use the calculated caption. In the Bell game the four independent, equally likely card pairs give a win probability of one half plus the signed CHSH sum divided by eight. The sum is nonnegative in these examples.

### Predict the next high water mark

[Play Vancouver](https://coolcode.ca/sciencearcade/field-lab/?gauge=07735#tide) or [try Saint John](https://coolcode.ca/sciencearcade/field-lab/?gauge=00065#tide). Only public station codes appear in the links. Guesses stay in memory. The six stations share a complete, fixed 72-hour window from December 12, 2026 at 09:00 UTC through December 15 at 08:00 UTC. The first 48 hourly readings are clues. The final 24 determine the result. The game scores the absolute difference from the largest hourly measurement in that last block, using millimetres before displaying the error in centimetres. Ties for the peak use the first such hour. A peak between samples may have been higher. The observation archive was reviewed later, so this is a replay.

[Tide Receipt](https://coolcode.ca/tidereceipt/) saved the Canadian Hydrographic Service predictions before the first target and the observed levels after the last. The links in each round open the two original compressed receipts. Every hour must match by station, UTC time, unit and chart datum. We excluded Halifax because this capture included predictions without a matching series of reviewed measurements.

To reproduce the bundled exercise, run `python3 scripts/field_tides.py /tmp/arcade-tides --download` from this project. Omit `--download` to verify local files under that directory. The importer checks the exact compressed SHA-256 digests in `scripts/tide-sources.json` before regenerating `web/field-lab/tides.json`. For another station, inspect the [archive index](https://coolcode.ca/tidereceipt/data/archive.json), obtain both dated files from the Tide Receipt root, check both records and add their file paths and SHA-256 hashes to the pins. Use the same start across stations. If a new peak lies outside the slider’s one-metre adjustment range, review that range in the field lab HTML and the matching guard in `tide-model.mjs` before adding the station. For a new window, update the reviewed dates, fixtures and explanatory text alongside the pins. Run the project tests, rebuild and publish as described below. No scheduled refresh or live station request is involved.

<strong>This product is not to be used for navigation.</strong>
<p>This product was made by or for Jeffrey Dyer and contains intellectual property (Data) of the Canadian Hydrographic Service of the Department of Fisheries and Oceans.</p>
<p>The copyrights in the Data are and remain the property of His Majesty the King in Right of Canada and shall not be sold, licensed, leased, assigned or given to a third party.</p>
<p>The incorporation of the Data in this product does not constitute an endorsement or an approval of this product by the Canadian Hydrographic Service, the Department of Fisheries and Oceans or His Majesty the King in Right of Canada.</p><a href="https://tides.gc.ca/en/licence-agreement">CHS licence agreement</a>

### Reproduce the field lab

Open the [field lab](https://coolcode.ca/sciencearcade/field-lab/) or link directly with `#flight`, `#track`, `#rock` or `#tide`. These are four independent fixed-data exercises outside the 28 simulation cards. They run offline after loading the bundled measurements.

The sitemap lists the field lab once for all four exercises. When adding a companion page outside the simulation cards, register its directory in `scripts/experiments.py`. The build tests compare the sitemap with every published directory containing an `index.html`.

Save these inputs in a local directory outside Git, then run `python3 scripts/field_lab.py /path/to/inputs`. The importer checks SHA-256 before writing any results. For a changed edition, confirm the source rights, paper contrasts, column definitions, record counts, keys and display ranges again before updating the pinned hashes, data and tests together. Run the normal checks and build before publishing.

* [plos](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0317307&type=manuscript) contains the flight and matched ground comparisons for figures 2A and 3A. The readout normalizes each ground average independently. Ten per group refers to assignment.
* [sealdata](https://zenodo.org/records/7478650/files/sese_extra.csv?download=1) by Jonsen et al., aniMotum data v1 (CC0). We credit the IMOS Animal Tracking Facility. Only classes 1–3 east of or on 76°E are eligible. We omit the tagging area, reduce to one fix per recorded day and round positions before calculating great-circle distances. The replay is illustrative and intentionally omits most fixes.
* [rocks](https://gq.mines.gouv.qc.ca/documents/SIGEOM/TOUTQC/FRA/CSV/SIGEOM_QC_Geochimie_CSV/Echantillon%20roche%20nord.csv), Gouvernement du Québec, SIGÉOM northern rock CSV, CC BY 4.0. We select GM 65659, type C, codes I1B/I1G, with 30 < SIO2 < 90 and 0 < MGO < 30 in the source columns. These are teaching filters, not laboratory detection limits. This excludes zeros, negatives and missing measurements. The first 24 IDs per rock code sorted by SHA-256 give a reproducible exercise. We divide each oxide by its own median over all 11,799 eligible rows. The resulting ratios are dimensionless.
