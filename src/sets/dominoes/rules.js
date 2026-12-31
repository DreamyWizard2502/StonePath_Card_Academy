// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Draw Dominoes
  100: 'Seven tiles each, the rest face down in the boneyard. The highest double starts, or the heaviest tile if nobody has one. Add a tile to either end of the line so the touching halves match. If you cannot play, draw until you can. With the boneyard empty, pass. First to run out wins. If nobody can play, the hand with fewer pips wins.',
  // Block Dominoes
  101: 'Seven tiles each, and the rest stay out of play. The highest double starts, or the heaviest tile. Match either end of the line. If you cannot play, you pass. First to run out wins. When both players are stuck, the hand with fewer pips wins.',
  // All Fives
  102: 'Also called Muggins. Seven tiles each. After every tile, add up the open ends. If the total is a multiple of five, you score it. Doubles sit crosswise and count both halves. The first double is the spinner: once both its long sides are covered, you may also build from its two short ends, and it stops counting itself. If you cannot play, draw. Going out scores the pips your rival still holds, rounded to the nearest five. If play is blocked, the lighter hand scores the difference, rounded the same way. First to 100 wins.',
  // Partner Dominoes
  103: 'All 28 tiles are dealt, seven each. You and North play against West and East. Whoever holds the double six starts, and play goes around the table. Match either end, or pass if you cannot. Your side wins when either of you runs out. If everyone is stuck, the side holding fewer pips wins.',
})
