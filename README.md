![Stonepath Card Academy — 99 games from things you have at home, each with a walkthrough](docs/academy.svg)

[**Play Stonepath on GitHub Pages**](https://dreamywizard2502.github.io/StonePath_Card_Academy/)

Simple games for the things found around a house: cards, dominoes, dice, a chessboard, paper and a pencil. Pick what you have, learn a game step by step from the very first piece, then play it in your browser.

## First deal

Use Node.js 24 and npm. The app has no runtime dependencies.

```sh
git clone https://github.com/DreamyWizard2502/StonePath_Card_Academy.git
cd StonePath_Card_Academy
npm ci
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173). Pick a set, then choose **Learn** on any game. The first lesson in a set introduces the pieces themselves, with tips for handling them. Then it covers the goal, a turn, scoring and a good habit, with things to tap along the way. **Play** opens the table.

Drag pieces to move them, or tap a piece and then a place. In Klondike and FreeCell a double tap sends a card home, and **Finish the game** appears once the win is certain. **Hint** shows a good move and says why. After a minute without a tap or a move, a hint appears by itself.

The speaker button turns on table sounds, which are recordings of real cards, wood, tiles, dice, glass and coins. Sound starts off. On a phone you also feel your taps, and the phone button turns that off. Motion follows the reduced-motion setting on your device. Every decision can be made with sound off. Shuffles and rolls use the secure random generator of the browser.

## At the table

| Set            | Games                                                                                                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Deck of cards  | Blackjack, Whist, Gin Rummy, Klondike, Bridge, Piquet, Hearts, Spades, Oh Hell, German Whist, Euchre, FreeCell, Pyramid, Golf, Aces Up, Accordion, TriPeaks, Clock, High or Low, Five-Card Draw, In Between, Poker Squares, Concentration, Go Fish, Old Maid, Crazy Eights, Scopa, Ninety-Nine, Thirty-One, Sevens |
| Dominoes       | Draw Dominoes, Block Dominoes, All Fives, Partner Dominoes, Matador, Bergen, Fives and Threes, Mexican Train, Chicken Foot                                                                                                                                                                                         |
| Dice           | Pig, Farkle, Yacht, Shut the Box, Ship, Captain, Crew, Chicago, Liar’s Dice, Poker Dice, Generala, Bunco, Threes, Cee-lo, Going to Boston, Mexico                                                                                                                                                                  |
| Backgammon set | Backgammon, Hypergammon, Nackgammon, Plakoto, Fevga, Narde, Acey-Deucey, Gul Bara                                                                                                                                                                                                                                  |
| Chessboard     | Chess, King of the Hill, Pawn Battle, Checkers, Giveaway Checkers, Fox and Hounds                                                                                                                                                                                                                                  |
| Cribbage board | Cribbage, Five-Card Cribbage, Three-Player Cribbage, Partner Cribbage, Cribbage Solitaire, Muggins                                                                                                                                                                                                                 |
| Mahjong        | Mahjong Solitaire, Four Rivers, Mahjong, Hong Kong Mahjong, Riichi Mahjong, Chinese Official, Taiwanese Mahjong, American Mahjong                                                                                                                                                                                  |
| Pen and paper  | Tic-Tac-Toe, Dots and Boxes, Hangman, Battleships                                                                                                                                                                                                                                                                  |
| Stones         | Mancala, Oware, Nim, Gomoku, Nine Men’s Morris                                                                                                                                                                                                                                                                     |
| Marbles        | Ringer, Marble Solitaire, Chinese Checkers                                                                                                                                                                                                                                                                         |
| Matchsticks    | Fix the Sum, Last Match                                                                                                                                                                                                                                                                                            |
| Coins          | Penney’s Game, Matching Pennies, Swap the Coins                                                                                                                                                                                                                                                                    |
| Dreidel        | Dreidel                                                                                                                                                                                                                                                                                                            |

The academy uses practice variants. Blackjack teaches hit and stand. Bridge scores a single non-vulnerable deal. Plain Mahjong is a short match with simple scoring, and the five styles last one round. The American card of hands is the academy’s own, because the National Mah Jongg League owns theirs. Open **Rules** at the table for the variant in play. There are no accounts, wagers or online opponents.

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

- [`src/app/`](src/app/) is what every game shares: [navigation and storage](src/app/core.js), [playing, undo and restart](src/app/play.js), [lessons](src/app/learn.js), [motion, dragging and the hint timer](src/app/motion.js), [sound](src/app/audio.js), [what a move sounds and feels like](src/app/feedback.js) and the [opponent for open board games](src/app/duel.js).
- [`src/sets/`](src/sets/) has one folder for each thing in the house. In every folder, `catalog.js` lists the games and the files they need, `lessons.js` teaches them and `rules.js` holds the full rules. The other files are the games.
- [`src/app/sets.js`](src/app/sets.js) explains how a set registers itself and what a game has to answer. To add a game, append it to the end of its catalog so that saved games keep their numbers. To add a set, make a folder and list its catalog in [`src/index.html`](src/index.html).
- [`tests/rules/`](tests/rules/) checks rules without a browser. [`tests/browser/`](tests/browser/) plays the finished build.
- The first visit loads only the shelf. A game, its lesson and its styles load when somebody opens them.
- The playing cards and the dice are pictures drawn by [`scripts/cards.mjs`](scripts/cards.mjs) and [`scripts/dice.py`](scripts/dice.py). Every table takes the color of its cover from `palettes` in [`core.js`](src/app/core.js).
- The impossible mancala rival plays perfectly. [`scripts/mancala.cpp`](scripts/mancala.cpp) solves the game and writes an opening book, and [`perfect.js`](src/sets/stones/perfect.js) works out the rest in a background worker.
- Night mode only changes the colors named at the top of [`style.css`](src/app/style.css). Use those names for anything outside a table. Tables look the same day and night.
- [Sounds and touch](docs/sounds.md) lists where the recordings come from and how phones are made to tick.
- [Test notes](docs/testing.md) explain coverage, measurement and limitations.

This repository does not grant an open-source license.
