// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Mahjong Solitaire
  1100: 'All 144 tiles are stacked in a mound. Take away two tiles with the same face. A tile is free when nothing lies on top of it and its left or right side is open. Any flower matches any other flower, and any season matches any other season. Clear the whole mound to win. Every deal here can be solved. If you get stuck, take moves back or shuffle what is left.',
  // Four Rivers
  1101: 'Eighty tiles lie flat in a grid. Take away two tiles with the same face if a line can join them without crossing another tile. The line may turn at most twice, and it may run around the outside of the grid. Clear them all to win. Every deal can be solved. If you get stuck, take moves back or shuffle what is left.',
  // Mahjong
  1102: 'The aim is a finished hand of 14 tiles: four sets and a pair. A set is three alike (pung), four alike (kong), or three in a row in one suit (chow). You hold 13. Each turn draw one and throw one away. You may claim a tile somebody just threw: any player for a pung, a kong or to finish, but only the next player for a chow. Claimed sets lie face up. A kong draws an extra tile. This table plays without flowers and with a short point list. Winning is worth 1. Add 1 each for drawing the last tile yourself, for claiming nothing, for every set of dragons, and 2 if no set is a chow. Add 3 for one suit with winds or dragons, or 6 for one suit alone. First to 8 points wins the match. If the tiles run out, nobody scores.',
})
