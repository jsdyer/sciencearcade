# Chirp Room

Align the Hanford and Livingston gravitational-wave traces and listen to the final moment of GW150914. [Open Chirp Room](https://coolcode.ca/sciencearcade/chirproom/).

<!-- coolcode:guide -->
Try the listening challenge at 2×. Compare A and B before choosing the clip with the merger. In the last pair, identify the measured signal among two chirps. Open Canada’s part in the discovery to overlay the published simulation on Hanford and inspect what remains after subtraction. Choose Hear the chirp and press Play. Follow the bright curve on the pitch map. Select the three marked moments to read their strongest frequency bands, then compare an earlier slice or listen to Hanford and Livingston separately. Try Match the waves to see how timing changes the agreement between detectors. Then listen to GW170814 at Hanford, Livingston and Virgo. Compare the same moment across sites and see how Virgo narrowed the search area.
<!-- /coolcode:guide -->

[Canada’s part in the discovery](https://coolcode.ca/sciencearcade/chirproom/#canada)

## Compare two moments

Under the pitch map, choose −40 ms, pin that moment, then choose +34 ms. The dashed line
keeps the first position on screen as you inspect a second one. Time differences use the
displayed millisecond readings. Each pitch is the strongest estimated band in a short
window, which can include noise. Playback speed and repeat count leave the pin in place.
Changing the time window, channel, alignment or sign clears it. Pins are local to this
view and aren't included in shared links.

## [Listening challenge](https://coolcode.ca/sciencearcade/chirproom/#challenge)

The first four pairs compare a 170 ms event window starting at −105 ms with a window of equal length from the same instrument earlier in its record. The earlier windows can include faint signal. The fifth compares the Hanford measurement and simulation published in Figure 1, using their first 860 displayed samples (about 210 ms) on their respective clocks. Both represent the same event. The recorded signal includes detector noise.

The browser independently randomizes A/B, matches the input root-mean-square amplitude of each pair, applies one common gain for headroom, resamples at the selected speed and tapers the edges. Earlier records are filtered by the existing release scripts. The optional waveforms show the same normalized samples before the tapers. This is an ear-training exercise, not an independent detection. Answers and score stay in memory.

### Expand or customize

Edit the trials in `web/pairs.mjs`. Add a detector comparison such as `{event:'GW150914',site:'L1',comparison:-397}` before the model pair. The comparison is the start in milliseconds relative to the event reference. Choose a distinct earlier window entirely within the supplied second. The tests check both orderings, lengths and score locking. No new scheduled job or external service is required. Follow the test and publication steps below.

## Toronto and the discovery figure

The Canadian example links the University of Toronto account and the collaboration’s follow-up paper. Its three fixed curves come directly from the GWOSC discovery figure. Run `python3 scripts/figure_one.py` to reproduce the checked-in samples. Review the source hashes before accepting updates. The monthly detector job leaves this historical figure alone.

## Data and interpretation

The masthead shows an AI-generated artist's impression of two black holes merging. The pitch and strain plots use the LIGO records described below.

[GWOSC GW150914](https://gwosc.org/events/GW150914/) supplies 32 seconds of calibrated strain per detector at 4,096 Hz, beginning at GPS 1126259447. The [discovery account](https://www.ligo.caltech.edu/page/press-release-gw150914) describes the arrival difference. The collector whitens each detector with a Welch median PSD (two-second Hann segments, 50% overlap), applies a fourth-order zero-phase Butterworth band-pass at 35–350 Hz, scales by its own filtered noise standard deviation in seconds 4–12, and saves a central one-second crop. The displayed overlapping segment uses linear interpolation for fractional shifts. The score is the Pearson correlation from −150 to +20 ms around the display reference. It is sensitive to noise, filter and time window. Audio linearly resamples to the browser rate with common gain and short edge fades. At 1× it preserves elapsed time and pitch. Other speeds change both. Repeated clips have a 230 ms gap. The two original recordings and checksums are linked from the edition. The Gravitational Wave Open Science Center supplies the calibrated recordings as a service of the LIGO Scientific Collaboration, the Virgo Collaboration and KAGRA. Chirp Room filters, normalizes and crops those recordings for this display. [GW150914 version 3, GWTC-1 release DOI](https://doi.org/10.7935/82H3-HH23) · [CC BY 4.0 data licence](https://creativecommons.org/licenses/by/4.0/) · [R. Abbott et al., SoftwareX 13, 100658 (2021), on the first two observing runs](https://doi.org/10.1016/j.softx.2021.100658) · [GWOSC acknowledgements](https://gwosc.org/acknowledgement/).

## Explore this event

- [Hear the chirp](https://coolcode.ca/sciencearcade/chirproom/#merger) starts with the published approximate seven-millisecond delay and sign flip for Livingston. The listening clip runs from −105 to +65 ms to include the late rise. The three buttons sample near −40, +12 and +34 ms. In this filtered average their strongest bands are about 45, 90 and 235 Hz.
- [Compare an earlier moment](https://coolcode.ca/sciencearcade/chirproom/#earlier) covers −480 to −310 ms with the same playback settings. Select the full second for context.
- [Separate ears](https://coolcode.ca/sciencearcade/chirproom/#second) plays the one-second extract in stereo. Both together plays the mean. A solo selection plays one trace. The map follows the selected signal and uses the mean for stereo. Both wave lines remain visible.
- [Match the waves](https://coolcode.ca/sciencearcade/chirproom/#match) removes both adjustments. Try to exceed +0.5 correlation. The scores always use the original fixed windows. Choose **Merger score** to display exactly the −150 to +20 ms scoring interval.

The frequency map evaluates a Hann-windowed Fourier transform in roughly 48 ms windows centred about 2 ms apart. Bands from 35 to 350 Hz are sampled every 5 Hz. Amplitude uses twice the complex magnitude divided by the sum of the window weights. The colour scale saturates at 3 normalized units. Missing full windows remain grey. Closely spaced bins overlap, and the strongest band can come from noise. Pitch estimates include nearby samples outside the selected playback interval. They describe the processed recording and do not independently reconstruct the orbital history.

**Copy link** saves the time window, shift, sign, channel, speed and repeat count in the URL fragment. The inspection cursor and playback position stay local. Edit presets and analysis settings in `web/explore.mjs`, update corresponding controls in `web/index.html` and rerun the tests below. Those settings belong to the 2015 experiment. The 2017 comparison has its own controls. None of these interactions contacts a detector service.

## A second merger at three sites

[Compare GW170814](https://coolcode.ca/sciencearcade/chirproom/#three-sites). The source is [GWOSC GWTC-1 version 3](https://gwosc.org/eventapi/html/GWTC-1-confident/GW170814/v3/). The LIGO Scientific Collaboration, Virgo Collaboration and KAGRA supply the original recordings via GWOSC under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We process the three 32-second recordings with the same filter and normalization as the 2015 pair. The one-second crop begins 750 ms before GPS 1186741861.5. The instrument times and signs are unchanged. The shared cursor compares local frequency peaks, which may come from noise. The two pairs of published 90% sky areas come from [Figure 3 of the LIGO summary](https://ligo.org/science-summaries/GW170814/).

This historical comparison stays fixed. With the collector dependencies installed, run `python3 scripts/three_sites.py --check` to download the pinned originals and verify the result, or use `--folder PATH` for locally saved H-H1.gz, L-L1.gz and V-V1.gz. For an intentional source revision, verify all checksums, reference times, dates, credits and interpretations before regenerating without `--check`. Run the tests and offline build below. The existing monthly workflow checks the separate 2015 pair.

## Reproducing the edition

Run these commands from `merged/chirproom/`. Install NumPy and SciPy for signal processing. The reviewed digests in `scripts/recordings.py` cover every sample and source checksum. Only change a digest after reviewing an intentional revision and retaining the old edition in Git. Run `python3 scripts/refresh.py` from this directory. The monthly GitHub Action checks the sources, validates the offline build and publishes changes. A failed retrieval leaves the previous release available. The retrieval date is separate from the observation period. Results are calculated locally in the browser from the bundled edition. Visitor selections are not uploaded.

Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests` and `python3 scripts/build.py`. Serve `dist/` to preview the standalone site. After installing the test requirements and Playwright Chromium, run `python3 tests/browser_smoke.py`. Push reviewed changes to Science Arcade main to run the combined checks and publish the static build on GitHub Pages.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [refresh-chirproom.yml](../../.github/workflows/refresh-chirproom.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](../../.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/sciencearcade/actions) with the [published freshness data](https://coolcode.ca/sciencearcade/chirproom/data/edition.json).
<!-- /schedule-reliability -->
