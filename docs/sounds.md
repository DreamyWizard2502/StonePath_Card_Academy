# Sounds and touch

## Recordings

[`src/app/sounds.mp3`](../src/app/sounds.mp3) holds every table sound in one file. It downloads only after somebody turns the sound on. All recordings are [CC0](https://creativecommons.org/publicdomain/zero/1.0/), which asks for no credit, but here it is:

| Sound                     | Recording                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Cards, dice, chips        | [Casino Audio](https://kenney.nl/assets/casino-audio) by Kenney                                                     |
| Wood, glass, metal        | [Impact Sounds](https://kenney.nl/assets/impact-sounds) by Kenney                                                   |
| Coins, a book set down    | [RPG Audio](https://kenney.nl/assets/rpg-audio) by Kenney                                                           |
| Pencil                    | [OpenGameArt](https://opengameart.org), through the npm package `game-sound-effects`                                |
| Hint, right answer, a win | Soft mallets on wooden bars, calculated in [`scripts/sounds.py`](../scripts/sounds.py). The only ones not recorded. |

[`scripts/sounds.py`](../scripts/sounds.py) trims, balances and mixes them, and prints the clip table that [`src/app/audio.js`](../src/app/audio.js) needs. Thrown dice knock once for every time a corner meets the table, as loudly as it hit ([`src/app/throw.js`](../src/app/throw.js)). Buttons make no sound. A rival's pieces are quieter than yours.

## Touch

[`src/app/feedback.js`](../src/app/feedback.js) decides what a move feels like. The phone button in the header turns it off.

- **Android** uses `navigator.vibrate`, with a pattern for each kind of move.
- **iPhone** has no such feature in the browser. It does tick when a real tap flips a switch, so an unseen switch lies over every button. Since iOS 26.5 only a tap can do this, so dropping a dragged piece cannot be felt there.
- **Computers** do not show the button.
