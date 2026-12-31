// Cribbage lessons. app/learn.js explains the format. Cards are named as in sets/cards/deck.js,
// and "board pegs 24 31 19 22" draws the board: your front and back peg, then your rival's.
Object.assign(lessons, {
  700: `
The goal|Score points with your cards and march your peg around the board. First to 61 wins. It is quick, and there is something to count in every hand.|board pegs 24 18 19 11
The deal|Two players, six cards each. One of you is the dealer, and that changes every hand. Being the dealer is a small advantage, and you will soon see why.|Your hand: 4♥ 5♠ 6♦ J♣ Q♥ 9♠
The crib|Both players put two cards face down in the middle. These four are called the crib. It is an extra hand, and it belongs to the dealer.|You keep: 4♥ 5♠ 6♦ J♣ / To the crib: *Q♥ *9♠
The turn-up|Now one card from the deck is turned up. Everyone may count it later as a fifth card. If it is a jack, the dealer gets two points right away.|Turned up: *5♣ / Your hand: 4♥ 5♠ 6♦ J♣
Card values|Ace is 1. Number cards count their number. Jack, queen and king all count 10.|Ten each: 10♥ J♣ Q♦ K♠ / One: A♠
First part: the play|Take turns laying cards, adding up as you go. The other player always starts, not the dealer. The total may never go above 31.|Played: 9♠ 4♥ J♣ / [9, 13, 23]
Hit 15 or 31|Bring the total to exactly 15 or exactly 31 and you peg two points. The total is 9. Tap the card that makes 15.|Played: 5♦ 4♠ / Your hand: 3♥ !6♦ K♣|9 + 6 = 15. Two points. And 4, 5, 6 is a run as well, which gives three more!
Pairs and runs|Match the card just played and you peg two. A third one gives six, a fourth twelve. Three or more cards in a row, in any order, score one point each.|Pair: 8♣ *8♦ / [2] / Run: 6♠ 4♥ *5♦ / [3]
Go|If you cannot play without passing 31, say go. The other player continues as long as they can. Whoever plays last pegs one, and the count starts again at zero.|Played: K♠ Q♦ 9♣ / [29] / Your hand: 4♥ 7♣ / [Go]
Second part: the count|Now pick your four cards up again and count them together with the turned card. Each group of cards adding up to 15 is worth two.|Turned up: *5♣ / Your hand: J♣ 5♠ 4♥ 6♦ / [J+5, J+5, 4+5+6, 4+5+6: 8 points]
Count the rest|Then two for each pair and one for each card in a run. You may use the same card again in every new group.|Turned up: 5♣ / Your hand: J♣ 5♠ 4♥ 6♦ / [Pair of fives 2, two runs of three 6]
The small extras|Four cards of one suit score four, or five if the turned card matches too. The jack of the same suit as the turned card is worth one.|Turned up: 5♣ / Your hand: *J♣
Who counts first?|The other player counts first, then the dealer, and then the dealer counts the crib too. Close to the finish, counting first can win the game.|First: 8♣ 7♦ 6♥ 2♠ / Then the dealer: K♠ K♦ 5♥ 4♣ / Then the crib: Q♦ J♥ 3♠ A♣
Find the fifteen|Tap the card that makes 15 with the 8.|You have: 8♠ / Your hand: 6♥ !7♦ 9♣ Q♠|8 + 7 = 15. Sevens and eights belong together, and with a 6 or a 9 you have a run too.
What to give away|If the crib is yours, give it good cards such as a pair or a five. If it is your rival's, give away cards that do not fit together, like a king and a two.|Your crib: 5♠ 5♦ / Their crib: K♥ 2♣
A good habit|Fives are gold, because sixteen cards in the deck are worth ten. Keep them. And do not lead a five in the play: your rival will answer with a ten for two points.|Keep: *5♥ K♠ Q♣ J♦
`,
})
Object.assign(quizzes, {
  700: [
    'The total in the play is 21. Which card scores?',
    'The queen',
    'The nine',
    '21 + 10 makes 31, which is worth two points. The nine only makes 30.',
    'Played: K♠ 5♥ 6♦ / Your hand: Q♣ 9♥',
  ],
})
Object.assign(sets.cribbage, {
  basics: `
Meet the board|A cribbage board is a piece of wood with rows of holes. It only keeps score. The game itself is played with an ordinary deck of cards.|board pegs 24 18 19 11
The holes|Each player has a row of sixty holes, and one more to finish. One hole is one point. Holes come in groups of five, so you can count them quickly.|board pegs 5 0 0 0
Two pegs|You have two pegs that leapfrog each other. The front one shows your score. When you score again, the back one jumps ahead of it. So everyone can see how much you just added.|board pegs 14 8 9 5
Read the score|Your front peg is in hole 14 and the back one in hole 8. How much did you score last? Tap it.|board pegs 14 8 9 5 / 5 !6 14 22|14 minus 8 is 6. That is what the second peg is for.
The deck|You need all 52 cards. Each shows a rank and a suit. In cribbage the ace is always low, just before the two.|A♠ 2♠ 3♠ 4♠ 5♠ / J♥ Q♥ K♥
Words you will hear|To peg is to score. The crib is the extra hand. The cut or turn-up is the card everyone shares. Pone is an old word for the player who is not dealing.|Turn-up: 7♦ / Crib: ?? ?? ?? ??
No board?|Pencil and paper work fine. Make a tally mark for each point and cross every fifth one. Some people use a strip of cardboard and two matches.|[Tally: IIII IIII II]
Tip: count out loud|Always count in the same order: fifteens first, then pairs, then runs, then flush and jack. Say each step out loud, like "fifteen two, fifteen four and a pair is six".|7♠ 8♦ 8♥ 9♣ 2♠
Tip: learn the shapes|Some hands come up all the time. Two alike with a run around them, like 7-8-8-9, are worth 8 before you count any fifteen.|7♠ 8♦ 8♥ 9♣ / [Two runs 6, one pair 2]
Tip: mind the corner|Look at the board before you choose what to keep. If you are only a few points from home, small cards that peg well are better than a big hand you may never get to count.|board pegs 57 52 55 49
`,
  piece: (name, tap, look) =>
    /^\d+$/.test(name)
      ? `<${tap ? 'button' : 'span'} class="digits61 ${look}" ${tap ? `onclick="${tap}"` : ''}>${name}</${tap ? 'button' : 'span'}>`
      : card(readCard(name), tap, look),
  diagram(row) {
    const [, a, b, c, d] = row.split(' ')
    return (
      '<div class="pegs"><span>Rival ' +
      c +
      '</span>' +
      pegBoard([+a, +c], [+b, +d]) +
      '<span>You ' +
      a +
      '</span></div>'
    )
  },
})
