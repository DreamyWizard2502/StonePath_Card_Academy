// Cribbage lessons. app/learn.js explains the format. Cards are named as in sets/cards/deck.js,
// and "board pegs 24 31 19 22" draws the board: your front and back peg, then those of each rival.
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
  701: `
The goal|This is the cribbage of four hundred years ago. It is shorter and sharper than the six-card game. First to 61 wins.|board pegs 24 18 19 11
The deal|Five cards each. Both of you put two in the crib, so you play with only three.|Your hand: 5♥ 6♠ J♦ / To the crib: *2♣ *9♥
The crib is big|The crib still has four cards, one more than your hand. It belongs to the dealer and is often worth the most.|Crib: 2♣ 9♥ ?? ??
Three to start|Dealing first is a real advantage here. So the other player starts with three points on the board.|board pegs 3 0 0 0
The turn-up|One card is turned up and counts for everybody. If it is a jack, the dealer gets two points.|Turned up: *4♣ / Your hand: 5♥ 6♠ J♦
The play|Take turns laying cards and add them up, but never past 31. You score for 15, 31, pairs and runs.|Played: 9♣ 6♠ / [15 for two]
Only once|In the six-card game you start again at zero after 31. Not here. When nobody can go on, the play is over and the cards you have left stay in your hand.|Played: K♠ 9♣ 8♦ / [27. Nobody can play: last card 1] / Left over: 6♠ Q♥
Hit 15|Your rival led a nine. Tap the card that makes 15.|Played: 9♣ / Your hand: !6♠ J♦ 5♥|9 + 6 = 15, and that is two points.
Count four cards|Your three cards and the turned card make four. Count fifteens, pairs and runs as usual.|Turned up: *4♣ / Your hand: 5♥ 6♠ J♦ / [J+5, 4+5+6: 4. Run of three: 3. Total 7]
Small flush|Three cards of one suit score three. If the turned card has the same suit, it is four.|Turned up: 9♣ / Your hand: 2♥ 7♥ K♥ / [3]
A good habit|The crib decides most games. When it is yours, give it your best pair, even if your own hand gets poorer. When it is not, give it nothing that fits together.|Your crib: 5♠ 5♦ / Their crib: K♥ 2♣
`,
  702: `
The goal|Three players, three pegs, everyone for themselves. First to 61 wins.|board pegs 24 18 19 11 30 22
The deal|Five cards each. You sit at the bottom, West on your left and East on your right.|West: ?? ?? ?? ?? ?? / East: ?? ?? ?? ?? ?? / You: 4♥ 5♠ 6♦ J♣ 9♥
One for the crib|Everybody gives one card. The deck adds a fourth. The crib belongs to the dealer, and the deal moves round the table.|You keep: 4♥ 5♠ 6♦ J♣ / To the crib: *9♥
Mostly not yours|You have the crib only one time in three. The rest of the time, be careful what you give away.|Their crib: K♥ / Keep: 5♦ 5♠
The play|The player left of the dealer starts, and it goes round. Add up the cards, but never go past 31.|West: 8♣ / East: 4♦ / You: 3♠ / [8, 12, 15 for two]
Go|If you cannot play without passing 31, you say go. The others carry on until nobody can. Whoever played last gets a point.|Played: K♠ Q♦ 7♣ / [27] / You: 6♦ 9♥ / [Go]
Watch the pairs|With three at the table pairs grow quickly. If West pairs a card, the next player may have the third one, for six points.|Played: 7♠ 7♥ *7♦ / [6 points]
Try it|West played a six and East a four. Tap the card that scores.|Played: 6♠ 4♥ / Your hand: !5♦ K♣ 8♥|10 + 5 = 15 for two points. And 4, 5, 6 is a run for three more.
The count|The player left of the dealer counts first, the dealer last, and then the crib.|First: 2♠ 3♦ 10♥ J♠ / Then: 7♣ 8♦ 8♠ Q♥ / The dealer: 5♥ 5♣ K♦ 9♦
A good habit|Keep an eye on both rivals. The one who is ahead is the one you should not feed.|board pegs 30 24 52 44 33 28
`,
  703: `
The goal|Two against two. You and North share one peg, West and East the other. First side to 61 wins.|board pegs 24 18 19 11
Who sits where|North sits opposite and is your partner. West is on your left, East on your right.|North: ?? ?? ?? ?? ?? / West: ?? ?? ?? ?? ?? / You: 4♥ 5♠ 6♦ J♣ 9♥
One each|Five cards each, and everybody puts one in the crib. That makes four.|You keep: 4♥ 5♠ 6♦ J♣ / To the crib: *9♥
Whose crib?|The crib belongs to the dealer. If that is you or North, it counts for your side, so give it something good.|North deals: *5♥ / East deals: *K♦
The play|The player left of the dealer starts, and it goes round. So after you it is always a rival's turn, then your partner's.|You: 9♠ / West: 3♦ / North: 3♥ / [9, 12, 15: two for 15 and two for the pair]
Your partner scores too|Everything North pegs counts for you. You do not have to score every point yourself.|board pegs 31 27 19 11
Mind the next player|After you comes West. Do not leave a total that is easy to use, like 5 or 21. A ten would make 15 or 31.|Played: 2♠ 3♥ / [5: a ten makes 15]
Try it|East has just played. The count is 24. Tap the card that scores.|Played: K♠ 6♥ 8♣ / [24] / Your hand: !7♦ 4♠ 9♣|24 + 7 = 31 for two points. And 6, 7, 8 is a run for three more.
The count|All four hands are counted, starting left of the dealer. The crib comes last. Your hand and North's are added to the same peg.|You: 7♠ 8♦ 8♥ 9♣ / [12 and more, all for your side]
A good habit|Before you choose a card for the crib, check who deals. The same five is a present for one side and a mistake for the other.|Your side: 5♠ / Their side: 2♦
`,
  704: `
The goal|Cribbage for one. You get five deals from a single deck, and you need 61 points.|board pegs 24 12
The deal|Six cards for you. There is no rival, so every crib is yours.|Your hand: 4♥ 5♠ 6♦ J♣ Q♥ 9♠
Two for the crib|Put two cards in your crib. The deck adds two more that you cannot see yet.|You keep: 4♥ 5♠ 6♦ J♣ / Your crib: *Q♥ *9♠ ?? ??
The turn-up|One card is turned up. It counts with your hand and with your crib. If it is a jack, you get two points right away.|Turned up: *5♣
No play|In the game for two you now lay cards up to 31. Alone you skip that and count straight away.|[Count the hand, then the crib]
Fifteens|Each group of cards adding up to 15 is worth two. Tap the card that makes 15 with the 9.|You have: 9♣ / Your hand: 5♥ !6♠ K♦|9 + 6 = 15. Two points.
Pairs and runs|A pair is worth two. Three or more in a row are worth one point for each card.|Pair: 8♣ 8♦ / [2] / Run: 6♠ 7♥ 8♦ / [3]
Count both|Add your hand and your crib together and move your peg.|Turned up: 5♣ / Hand: 4♥ 5♠ 6♦ J♣ / [17] / Crib: Q♥ 9♠ 10♦ 2♣ / [4]
Used cards stay out|The cards from each deal are gone for good. If you have seen three fives, only one is left in the deck.|Gone: 5♣ 5♠ 5♥ / Still there: *5♦
How much is enough?|You need about twelve points in every deal. After two deals you should be near 24.|board pegs 24 12
A good habit|Two cards that fit together are never lost, because the crib is yours. If you have two couples that fit, give one of them away.|Hand: 7♠ 7♦ 8♥ 9♣ / Crib: 5♠ 10♦
`,
  705: `
The goal|This is cribbage with its most famous extra rule. Count your hand wrong, and your rival takes what you missed. First to 61 wins.|board pegs 24 18 19 11
First things first|The deal, the crib and the play are just the same as in cribbage. If that is new to you, take that lesson first.|Your hand: 4♥ 5♠ 6♦ J♣ / To the crib: Q♥ 9♠
You have to count|After the play you look at your four cards and the turned card, and you say how much they are worth.|Turned up: 5♣ / Your hand: 7♥ 8♦ 8♠ K♣ / [How many?]
Fifteens first|Find every group that makes 15. Here 7 and 8 go together twice, and the king and the five once. That is six points.|Turned up: 5♣ / Your hand: 7♥ 8♦ 8♠ K♣ / [7+8, 7+8, K+5: 6]
Then the pairs|The two eights are a pair. That makes two more.|8♦ 8♠ / [6 + 2 = 8]
Then the rest|Look for runs of three or more, a flush and the right jack. Here there are none, so the hand is worth eight.|5♣ 7♥ 8♦ 8♠ K♣ / [8 points]
Muggins!|If you say six, your rival calls muggins and pegs the two you forgot.|[You said 6. Rival takes 2]
Too many|If you say too much, you only get what is really there. So nobody gains by guessing high.|[You said 12. You get 8]
Your rival slips too|Now and then your rival forgets something. They say their number out loud. Check it, and if it is too low, say the right one and take the rest.|Turned up: 9♦ / Rival: 6♣ 6♥ 9♠ 2♦ / [They say 8]
Try it|Your rival has these cards and says eight. But what is it really? Four times 6 and 9, and two pairs. Tap the right number.|Turned up: 9♦ / Rival: 6♣ 6♥ 9♠ 2♦ / 8 10 !12 14|Four fifteens are eight, and two pairs are four. That is twelve, so you would take four points.
A good habit|Always count in the same order: fifteens, pairs, runs, flush, jack. Then you never forget a part.|3♠ 4♦ 4♥ 5♣ 8♠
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
  701: [
    'The count is 28 and nobody can play. What happens to your last card?',
    'It stays in your hand',
    'You start again at zero with it',
    'In the five-card game you go up to 31 only once.',
    'Played: K♠ Q♦ 8♣ / Your hand: 9♥',
  ],
  702: [
    'Three players each give one card. Where does the fourth crib card come from?',
    'From the deck',
    'From the dealer',
    'Everybody gives one and the deck adds the last. The crib always has four.',
    'Crib: ?? ?? ?? *??',
  ],
  703: [
    'East deals and you have a spare five. Should it go in the crib?',
    'No, keep it',
    'Yes, fives are good',
    'East is a rival, so that crib counts against you.',
    'Your hand: 5♦ K♠ J♥ 9♣ 2♠',
  ],
  704: [
    'Who owns the crib when you play alone?',
    'You, every time',
    'Nobody',
    'Both your hand and the crib count for you in every deal.',
    'Your crib: Q♥ 9♠ ?? ??',
  ],
  705: [
    'Your hand is worth 10, but you say 8. What happens?',
    'You peg 8 and your rival 2',
    'You peg 10 anyway',
    'The points you miss go to your rival. That is muggins.',
    'Turned up: 5♦ / Your hand: 10♠ J♥ 5♣ 2♦',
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
    const pegs = row.split(' ').slice(1).map(Number),
      front = pegs.filter((_, n) => n % 2 === 0),
      names =
        id === 703
          ? ['You and North', 'West and East']
          : front.length > 2
            ? ['You', 'West', 'East']
            : ['You', 'Rival'],
      say = (n, w) => `<span class="of${w}">${names[w]} ${n}</span>`
    return (
      `<div class="pegs"><div>${front
        .slice(1)
        .map((n, w) => say(n, w + 1))
        .join('')}</div>` +
      pegBoard(
        front,
        pegs.filter((_, n) => n % 2),
      ) +
      `<div>${say(front[0], 0)}</div></div>`
    )
  },
})
