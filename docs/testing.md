# How the academy is checked

Run `npm ci`, `npx playwright install chromium` and `npm run check`. On Linux runners that lack browser libraries, use `npx playwright install --with-deps chromium`. Set `CHROMIUM_PATH` to run a specific local Chromium executable.

## What the tests play

| Viewport   | Input in gameplay tests |
| ---------- | ----------------------- |
| 390 × 844  | Emulated phone, touch   |
| 820 × 1180 | Emulated tablet, touch  |
| 1440 × 900 | Desktop browser, mouse  |

[Game tests](../tests/play.spec.js) use a repeatable shuffle. A planner reads the current position, locates an enabled control, scrolls to it, checks which element receives the pointer and sends a tap or click. Each action must change game state. The tests flag page errors, stalled computer turns and unwanted horizontal document scrolling. The planner can see the deal, including hidden cards, so its results say nothing about playing strength.

The test shortens the computer delay and finishes active animations before aiming. For 28 games it seeks a score or end of deal. Klondike and FreeCell have no fixed turn limit. The opening tests exercise the stock, recycling, foundations and free cells. [Separate endgames](../tests/finish.spec.js) resume saved positions with four kings left and require all 52 cards on the foundations.

[Lesson tests](../tests/academy.spec.js) open Learn and Play for every title at each width. They walk each lesson from the card basics to the last question, tap the practice answers and check that the cards fit.

[Feel tests](../tests/feel.spec.js) drag cards with a mouse and with touch, reject a bad drop, undo whole moves, double tap, wait out the quiet minute on a fake clock and follow the hints in every academy game. Additional cases cover search, keyboard bookmarks, guided Blackjack, undo, the four labs, sound preferences and reduced motion.

[Rule tests](../tests/rules.test.js) isolate the original browser scripts in fresh Node contexts. Add a regression case with an explicit hand whenever changing scoring.

## Performance

The build sums gzip sizes of individual assets and stops above 21,000 bytes for the initial library or 84,000 bytes for the full application. Lessons for 30 games, hints and dragging account for the growth, and all of them load on demand. These are file sizes. HTTP headers, browser caches and server compression affect transfer sizes.

| Measurement                     | Original app | Expanded academy |
| ------------------------------- | -----------: | ---------------: |
| Initial assets, gzip bytes      |       29,504 |           20,395 |
| All assets, gzip bytes          |       50,147 |           76,298 |
| Elements on opening the library |        2,571 |              591 |
| Median filter sequence, ms      |         25.1 |              0.2 |

The full collection includes the additional examples, card effects and sound generator. The library defers those lesson and audio modules and reuses existing tiles during search.

After building, run `npm run bench` or `npm run bench -- /path/to/another/build`. The benchmark runs 25 sets of eight filter edits in Chromium. It measures synchronous filtering and a result-count check. Turn timings in the play suite measure from click capture through the handler and a forced layout. Neither test measures network loading, GPU presentation, physical touch latency or speaker quality. Compare repeated runs on the same machine.

## Before releasing

Check a real phone in portrait and landscape, a tablet and a keyboard-controlled desktop. Try Safari and Firefox as well as Chromium. Check overlapping cards with a finger, audio after switching apps, browser zoom, interrupted deals and a second random shuffle. Automated browser emulation covers only a sample of possible deals and devices.
