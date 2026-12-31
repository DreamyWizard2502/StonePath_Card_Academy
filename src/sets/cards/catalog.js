// The deck of cards: every game and where its code lives.
// Game numbers are the keys of saved games. Append new games to the end.
function engineName(i) {
  if ([6, 7, 8, 9, 10].includes(i)) return 'tricks'
  if ([3, 11, 12, 13, 14, 15, 16, 17, 21, 22].includes(i)) return 'solo'
  return 'social'
}
// These three have their own page.
const classicIds = [1, 4, 5]
addSet('cards', {
  name: 'Deck of cards',
  first: 0,
  categories: ['Probability', 'Partnership', 'Strategy', 'Solitaire', 'Memory'],
  featured: [0, 'Hit or stand? Learn to weigh the odds of drawing one more card.'],
  scripts: (i) => [engineName(i), 'hints'],
  engine: (i) => window[engineName(i)],
  art,
  games: [
    {
      name: 'Blackjack',
      category: 0,
      players: '2 players',
      about: 'Reach 21 without going over.',
    },
    { name: 'Whist', category: 1, players: '4 players', about: 'Win tricks with a partner.' },
    {
      name: 'Gin Rummy',
      category: 2,
      players: '2 players',
      about: 'Build sets and runs with fewer loose cards.',
    },
    {
      name: 'Klondike',
      category: 3,
      players: 'Solo',
      about: 'Uncover seven columns and build up by suit.',
    },
    {
      name: 'Bridge',
      category: 1,
      players: '4 players',
      about: 'Bid a contract and plan the play.',
    },
    {
      name: 'Piquet',
      category: 2,
      players: '2 players',
      about: 'Trade cards and compare declarations.',
    },
    {
      name: 'Hearts',
      category: 2,
      players: '4 players',
      about: 'Avoid penalty cards or take them all.',
    },
    {
      name: 'Spades',
      category: 1,
      players: '4 players',
      about: 'Predict tricks and protect your team bid.',
    },
    {
      name: 'Oh Hell',
      category: 0,
      players: '4 players',
      about: 'Hit your prediction exactly.',
    },
    {
      name: 'German Whist',
      category: 2,
      players: '2 players',
      about: 'Win the draw, then win the endgame.',
    },
    {
      name: 'Euchre',
      category: 1,
      players: '4 players',
      about: 'Name trump and put the bowers to work.',
    },
    {
      name: 'FreeCell',
      category: 3,
      players: 'Solo',
      about: 'Use four open cells to organize a deal.',
    },
    {
      name: 'Pyramid',
      category: 3,
      players: 'Solo',
      about: 'Clear pairs that add up to thirteen.',
    },
    {
      name: 'Golf',
      category: 3,
      players: 'Solo',
      about: 'Clear seven columns in a single pass.',
    },
    {
      name: 'Aces Up',
      category: 3,
      players: 'Solo',
      about: 'Leave only the four aces.',
    },
    {
      name: 'Accordion',
      category: 3,
      players: 'Solo',
      about: 'Compress the deck into a single pile.',
    },
    {
      name: 'TriPeaks',
      category: 3,
      players: 'Solo',
      about: 'Find long chains across three peaks.',
    },
    {
      name: 'Clock',
      category: 3,
      players: 'Solo',
      about: 'Turn over the cards before the fourth king.',
    },
    {
      name: 'High or Low',
      category: 0,
      players: 'Solo',
      about: 'Estimate the next rank without replacement.',
    },
    {
      name: 'Five-Card Draw',
      category: 0,
      players: '2 players',
      about: 'Choose discards and compare poker hands.',
    },
    {
      name: 'In Between',
      category: 0,
      players: 'Solo',
      about: 'Read the gap between two ranks.',
    },
    {
      name: 'Poker Squares',
      category: 2,
      players: 'Solo',
      about: 'Build ten poker hands on a grid.',
    },
    {
      name: 'Concentration',
      category: 4,
      players: 'Solo',
      about: 'Remember the location of matching ranks.',
    },
    {
      name: 'Go Fish',
      category: 4,
      players: '2 players',
      about: 'Track requests and collect four of a kind.',
    },
    {
      name: 'Old Maid',
      category: 4,
      players: '2 players',
      about: 'Pair off cards and avoid the last queen.',
    },
    {
      name: 'Crazy Eights',
      category: 2,
      players: '2 players',
      about: 'Match suit or rank and change the suit.',
    },
    {
      name: 'Scopa',
      category: 4,
      players: '2 players',
      about: 'Capture matching totals and sweep the table.',
    },
    {
      name: 'Ninety-Nine',
      category: 0,
      players: '2 players',
      about: 'Manage a shared running total.',
    },
    {
      name: 'Thirty-One',
      category: 2,
      players: '2 players',
      about: 'Collect a high total in one suit.',
    },
    {
      name: 'Sevens',
      category: 2,
      players: '2 players',
      about: 'Build four suit ladders around sevens.',
    },
  ],
})
