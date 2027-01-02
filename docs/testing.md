# How the academy is checked

Run `npm ci`, `npx playwright install chromium` and `npm run check`. On Linux runners that lack browser libraries, use `npx playwright install --with-deps chromium`. Set `CHROMIUM_PATH` to run a specific local Chromium executable.

## What the tests play

| Viewport   | Input in gameplay tests |
| ---------- | ----------------------- |
| 390 × 844  | Emulated phone, touch   |
| 820 × 1180 | Emulated tablet, touch  |
| 1440 × 900 | Desktop browser, mouse  |

[Card tests](../tests/browser/cards.spec.js) use a repeatable shuffle. A planner reads the current position, locates an enabled control, scrolls to it, checks which element receives the pointer and sends a tap or click. Each action must change game state. The tests flag page errors, stalled computer turns and unwanted horizontal document scrolling. The planner can see the deal, including hidden cards, so its results say nothing about playing strength.

The test shortens the computer delay and finishes active animations before aiming. For 28 card games it seeks a score or end of deal. Klondike and FreeCell have no fixed turn limit. The opening tests exercise the stock, recycling, foundations and free cells. [Separate endgames](../tests/browser/endgames.spec.js) resume saved positions with four kings left and require all 52 cards on the foundations.

[Set tests](../tests/browser/sets.spec.js) play each of the 69 other games to its end by following the hints, half of them at phone width. Every hint must name controls that exist, are enabled and change the game.

[Library tests](../tests/browser/library.spec.js) open Learn and Play for every title at each width. They walk each lesson from the basics of its set to the last question, tap the practice answers and check that the table fits.

[Feel tests](../tests/browser/feel.spec.js) drag cards with a mouse and with touch, reject a bad drop, undo whole moves, double tap, wait out the quiet minute on a fake clock and follow the hints in the card games. They also drag pieces at six of the board, tile and marble tables. Additional cases cover search, keyboard bookmarks, guided Blackjack, undo, the four labs, sound preferences and reduced motion.

[Rule tests](../tests/rules/) isolate the original browser scripts in fresh Node contexts. The chess and checkers move generators must reproduce published position counts. The impossible mancala rival must agree with the table's rules, with a full search of small endings and with the solver, and may never lose when it starts. Other cases cover scoring, conserved stones and coins, solvable puzzles and tile layouts, and whether each practice move on a lesson board is legal. Add a regression case with an explicit position whenever changing a rule.

The browser tests use port 4188. Set `PORT` to run two parts of the suite side by side.

## Performance

The build sums gzip sizes of individual assets and stops above 25,000 bytes for the first visit or 320,000 bytes for all pages, scripts and styles. Sound has its own limit of 150,000 bytes and pictures have 350,000, because both load only when needed. It also stops if a page names a file that is missing. A set costs a visitor nothing until they open it. These are file sizes. HTTP headers, browser caches and server compression affect transfer sizes.

| Measurement                     | Original app | 30 card games | 73 games |
| ------------------------------- | -----------: | ------------: | -------: |
| First visit, gzip bytes         |       29,504 |        20,529 |   23,362 |
| All assets, gzip bytes          |       50,147 |        77,010 |  213,445 |
| Elements on opening the library |        2,571 |           591 |      685 |
| Median filter sequence, ms      |         25.1 |           0.2 |      0.1 |

After building, run `npm run bench` or `npm run bench -- /path/to/another/build`. The benchmark runs 25 sets of eight filter edits in Chromium. It measures synchronous filtering and a result-count check. Turn timings in the play suite measure from click capture through the handler and a forced layout. Neither test measures network loading, GPU presentation, physical touch latency or speaker quality. Compare repeated runs on the same machine.

## Before releasing

Check a real phone in portrait and landscape, a tablet and a keyboard-controlled desktop. Try Safari and Firefox as well as Chromium. Check overlapping cards with a finger, audio after switching apps, browser zoom, interrupted deals and a second random shuffle. Automated browser emulation covers only a sample of possible deals and devices.
