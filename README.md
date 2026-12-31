![Stonepath Card Academy — 30 games, 30 walkthroughs, 4 skill labs](docs/academy.svg)

[**Play Stonepath on GitHub Pages**](https://dreamywizard2502.github.io/StonePath_Card_Academy/)

Learn a game step by step, starting from what a card is, then play a deal in your browser. Start with **Blackjack** for card values, **Whist** for following suit or **Klondike** for a solo challenge.

## First deal

Use Node.js 24 and npm. The app has no runtime dependencies.

```sh
git clone https://github.com/DreamyWizard2502/StonePath_Card_Academy.git
cd StonePath_Card_Academy
npm ci
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173). Choose **Learn** on any game. The first lesson begins with card basics: suits, ranks and the words players use. Then it covers the goal, a turn, scoring and a good habit, with cards to tap along the way. **Play** opens a shuffled deal.

Drag cards to move them, or tap a card and then a pile. In Klondike and FreeCell a double tap sends a card home, and **Finish the game** appears once the win is certain. **Hint** shows a good move and says why. After a minute without a tap or a move, a hint appears by itself.

The speaker button enables card sounds, a hint chime and success cues. Sound starts off. Motion follows the reduced-motion setting on your device. Every decision can be made with sound off.

## At the table

| Collection            | Games                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| Trick games           | Whist, Bridge, Piquet, Hearts, Spades, Oh Hell, German Whist, Euchre                  |
| Solitaire             | Klondike, FreeCell, Pyramid, Golf, Aces Up, Accordion, TriPeaks, Clock                |
| Draw and prediction   | Blackjack, High or Low, In Between, Five-Card Draw, Poker Squares, Thirty-One         |
| Matching and shedding | Gin Rummy, Concentration, Go Fish, Old Maid, Crazy Eights, Scopa, Ninety-Nine, Sevens |

The academy uses practice variants. Blackjack teaches hit and stand. Bridge scores a single non-vulnerable deal. Open **Rules** at the table for the variant in play. There are no accounts, wagers or online opponents.

**Skill lab** covers expected value, conditional probability, Bayesian reasoning and game theory. Each problem explains the answer and offers a fresh example.

**Progress** uses local browser storage. Bookmarks, results and saved hands belong to this browser and site address. Clearing site data resets them. With storage blocked, keep the tab open while playing.

## Build and verify

```sh
npx playwright install chromium
npm run check
npm run preview
```

The check runs formatting, rule tests, a production build and Chromium tests. Preview serves the resulting `dist/` directory at the same local address as the development server. Stop the development server first. For hosting, serve the entire output directory over HTTP or HTTPS with its subfolders intact.

| Command            | Purpose                                                 |
| ------------------ | ------------------------------------------------------- |
| `npm test`         | Run rule and scoring tests with Node                    |
| `npm run build`    | Minify scripts and styles and enforce gzip size budgets |
| `npm run test:e2e` | Exercise the current production build                   |
| `npm run bench`    | Measure library filtering on the current build          |
| `npm run format`   | Format the source and tests                             |

[GitHub Actions](https://github.com/DreamyWizard2502/StonePath_Card_Academy/actions) runs checks on pushes to main and pull requests. Successful runs retain a static build for seven days. GitHub Pages publishes the committed static files from main. Run `npm run pages` after editing the application and commit the refreshed homepage and `docs/` files with the change. The two entry points share one production build under `docs/app/`.

## Inside the project

- [Catalog](src/catalog.js) defines stable game IDs, variants and knowledge checks. Append games to keep saved IDs stable.
- [Core](src/core.js) manages navigation, storage, undo and engine loading. [Deck](src/deck.js) holds shared card helpers.
- [Social](src/social.js), [solo](src/solo.js) and [tricks](src/tricks.js) handle initial deals, moves and rendering. [Classics](src/classics/) contains Bridge, Whist and Piquet with a separate card encoding.
- [Lessons](src/learn.js), [sound](src/audio.js) and [labs](src/labs.js) load on demand. [Table effects](src/table.js) print card faces independently of scoring.
- [Motion](src/motion.js) updates the table in place, slides and drags cards, and runs the one-minute hint timer. [Hints](src/hints.js) choose the suggested move, the legal drop targets and the reason a card is dimmed.
- [Test notes](docs/testing.md) explain coverage, measurement and limitations.

This repository does not grant an open-source license.
