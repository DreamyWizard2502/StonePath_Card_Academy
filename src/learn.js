// Lessons for someone who has never held a deck. Each step is title | words | table | feedback.
// Table rows are split by "/", with an optional "Label:". Cards look like 7♥. Marks:
// ?? face down, __ empty space, *7♥ glowing, !7♥ the card to tap. Words in [brackets] are signs.
const basics = `
Meet the deck|A deck has 52 cards. Every card shows a rank, which is its number or letter, and a suit, which is its symbol. This one is the seven of hearts.|*7♥
The four suits|There are four suits: clubs, diamonds, hearts and spades. Clubs and spades are black. Diamonds and hearts are red. Each suit has 13 cards.|Black: A♣ A♠ / Red: A♦ A♥
The thirteen ranks|Ranks run from 2 up to 10, then jack (J), queen (Q) and king (K). The ace (A) is special. Some games treat it as the lowest card and others as the highest. Each lesson tells you which.|A♠ 2♠ 3♠ 4♠ 5♠ / 6♠ 7♠ 8♠ 9♠ 10♠ / J♠ Q♠ K♠
Try reading one|Tap the queen of diamonds. Look for the letter Q and the red diamond.|Q♥ !Q♦ K♦ Q♠|That's it. Rank first, then suit: queen of diamonds.
Words you will hear|To deal is to hand out cards. Your hand is the cards only you can see. The stock is the face-down pile you draw from. To discard is to put a card down that you are done with.|Stock: ?? / Discard: 9♣ / Your hand: 4♦ 8♠ K♥
`
const trickBasics = `
What is a trick?|Many card games are played in tricks. Each player puts down one card, and the best card wins all of them. That small round is one trick. Then you do it again.|West: 5♦ / North: *K♦ / East: 9♦ / You: 2♦
Follow the suit|The first card played sets the suit. If you have a card of that suit, you must play one. West started with a heart. Tap a card you are allowed to play.|West: 8♥ / Your hand: K♣ !4♥ A♠|Right. You hold a heart, so a heart is your only choice, even with an ace waiting.
Who wins?|The highest card of the suit that was led wins. In this game the ace is the highest rank. Other suits lose, however big they are.|Led: 8♥ / Then: *J♥ 3♥ A♣
`
const trump = `
Trump cards|One suit can be named trump. Trump beats every other suit, so even a tiny trump card beats an ace. Say spades are trump. Tap the card that wins.|Diamonds led: A♦ K♦ !2♠ 9♦|Yes. The 2♠ is trump, so it beats the ace of diamonds.
When you can trump|You still have to follow suit when you can. You may use a trump only after you run out of the suit that was led. No clubs here, so the spade is allowed.|West: Q♣ / Your hand: 6♦ *3♠ 9♥
`
const lessons = {
  0: `
The goal|You play against one opponent, the dealer. Get closer to 21 than they do. If you go over 21, you lose on the spot. That is called going bust.|*K♠ *A♥ / [21]
What cards are worth|Number cards are worth their number. Jacks, queens and kings are each worth 10. An ace is worth 11, or 1 if 11 would take you over.|Ten each: J♣ Q♦ K♥ / 11 or 1: A♠
Add it up|Here you have a 10 and an 8. That makes 18.|Your hand: 10♠ 8♦ / [18]
The start|You get two cards. The dealer gets two as well, but one stays hidden, so you have to guess how strong they are.|Dealer: 6♣ ?? / You: 9♥ 3♠
Your turn: hit or stand|Hit means take another card. Stand means stop. You can hit as often as you like until you stand or go bust. With 12 you would often want more.|You: 9♥ 3♠ *7♦ / [19]
The flexible ace|An ace and a 6 make 17. Hit and get a 9, and the ace drops to 1. Your total is 16, not 26.|A♣ 6♥ *9♦ / [16]
The dealer's turn|When you stand, the dealer turns over the hidden card. They must draw until they reach 17 or more, then stop. They have no choice in it.|Dealer: 6♣ *K♦ *8♠ / [24: the dealer busts and you win]
Too much?|You hold 14. Any card that takes you past 21 loses the hand. Tap the one that would bust you.|You: 9♣ 5♦ / Next card: 4♥ 7♠ !10♦|14 + 10 = 24, a bust. The 7 would have made exactly 21.
A simple plan|With 11 or less, always hit. With 17 or more, stand. In between, look at the dealer. If they show 2 to 6 they often bust, so stand on 13 or more. If they show 7 or higher, hit.|Weak dealer: 4♣ 5♦ 6♠ / Strong dealer: 9♥ K♣ A♦
`,
  1: `@trick@trump
The goal|You and the player opposite you, North, are partners. Tricks either of you win count for your team. West and East are the other team. First team to 5 points wins the game.|North, your partner: ?? / You: ?? / West and East: ?? ??
The deal|All 52 cards are dealt, 13 each. The very last card is shown to everyone, and its suit is trump for the deal.|Last card: *6♠ / [Spades are trump]
A round of play|One player leads any card. Everyone follows in turn. Whoever wins the trick leads the next one. There are 13 tricks in a deal.|West: 9♣ / North: J♣ / East: 4♣ / You: *A♣
Help your partner|North's king is already winning and you play last. Do not waste your ace. Tap the smarter card.|West: 4♦ / North: K♦ / East: 9♦ / Your hand: A♦ !3♦|Exactly. Your team wins the trick either way, and you keep the ace for later.
Scoring|Your team scores one point for every trick above six. Win eight tricks and you score 2.|[8 tricks − 6 = 2 points]
A good habit|Lead an ace early to win a sure trick. Playing second, stay low. Playing last, win as cheaply as you can.|Lead: *A♥ / Second: *3♣ / Last: *Q♦
`,
  2: `
The goal|Sort your ten cards into matching groups. Cards that do not fit a group count against you, so you want as few of those as possible. The ace is low here.|Your hand: 4♦ 5♦ 6♦ / 7♣ 7♥ 7♠ / K♠ 2♣ 9♥ 3♠
Groups: runs|A run is three or more cards in a row, all in one suit.|*4♦ *5♦ *6♦
Groups: sets|A set is three or four cards of the same rank.|*7♣ *7♥ *7♠
Spot the run|Two of these are next to each other in hearts. Tap the card that completes the run.|You have: 8♥ 9♥ / Choose: 10♠ !10♥ 7♣|8, 9 and 10 of hearts are a run. The suit has to match.
Deadwood|Leftover cards are called deadwood. Add up their values: numbers count as shown, faces count 10, aces count 1. Lower is better.|Deadwood: K♠ 2♣ / [10 + 2 = 12]
Your turn|Take one card: either the hidden one from the stock, or the top discard you can see. Then throw one card away. You always end with ten.|Stock: ?? / Discard pile: *6♣ / Drop one: *K♠
What to throw|You want low deadwood. Tap the card to throw away.|Run: 4♦ 5♦ 6♦ / Loose: 2♣ !K♠ 3♥|The king is worth 10 and has no friends. Good riddance.
Knocking|When your deadwood is 10 or less after you discard, you may knock. That ends the deal and both hands are compared. Lower deadwood wins. Zero is called gin.|You: 2♣ 3♥ / [5] / Rival: 8♠ 4♣ / [12]
A good habit|Early on, keep cards that sit close together, like two sevens or a 5 and 6 of one suit. Let lonely high cards go first.|Keep: 5♠ 6♠ 7♦ 7♣ / Let go: Q♥ K♦
`,
  3: `
The goal|This is the classic solitaire. Move all 52 cards into four piles at the top, one for each suit, going up from ace to king. The ace is low.|A♣ 2♦ A♥ 3♠
The table|Seven columns are dealt. Only the last card of each column is face up. Your job is to uncover the rest.|Column 3: ?? ?? 5♥ / Column 4: ?? ?? ?? *J♠
Building down|On the columns, stack cards in descending order and switch color each time. A red 6 goes on a black 7.|*7♠ *6♥ *5♣
Try it|Which card can go on the 9♣? It has to be one lower and the other color.|Column: 9♣ / Choose: 8♠ !8♦ 10♥|One lower and red. That is the whole trick to building columns.
Turning cards over|When you move a face-up card away, the hidden card beneath turns over. That is how you make progress, so look for these moves first.|Before: ?? ?? 6♥ / After: ?? *Q♣
Moving a group|Cards already in order travel together. Pick up the 7 and the 6 and 5 come too.|Move: *7♠ *6♥ *5♣ / Onto: 8♦
Empty columns|If a column runs out, only a king can start it again.|Empty: __ / Ready: *K♥
Going home|When an ace turns up, send it to the top. Then add the 2 of that suit, then the 3, and so on.|Suit pile: A♥ 2♥ / Next: *3♥
The stock|Stuck? Turn over the next card from the stock. You can play it, or turn another. When the stock runs out, flip it over and go again as often as you like.|Stock: ?? / Turned up: *4♣
How to move|Drag a card to where you want it. You can also tap a card, then tap a pile. Tap a card twice quickly and it goes home if it can.|Drag: *Q♦ / Onto: K♠
`,
  4: `@trick@trump
The goal|You and North are partners against West and East. First you promise how many tricks you will win. Then you try to keep the promise.|North, your partner: ?? / You: ?? / West and East: ?? ??
Bidding|A bid is a number and a suit. The number means tricks above six. So 2♥ promises eight tricks with hearts as trump.|[2♥ → 6 + 2 = 8 tricks]
Going higher|Each bid must beat the one before. At the same number, suits rank clubs, diamonds, hearts, spades, then no trump (NT). You can also pass. Three passes in a row end the bidding.|Lowest: A♣ A♦ A♥ A♠ / [then NT]
Count your strength|To judge your hand, count 4 for each ace, 3 for a king, 2 for a queen and 1 for a jack. With 12 or more, think about bidding.|Your hand: A♠ K♠ Q♥ J♣ / [4 + 3 + 2 + 1 = 10]
Which suit?|Bid the suit you hold the most of. Tap a card in the suit you would name.|Your hand: K♠ !A♥ !Q♥ !9♥ !6♥ !2♥ 7♣|Five hearts. A long trump suit wins you extra tricks.
The dummy|The team with the final bid plays it. One partner's hand is laid face up for all to see. It is called the dummy. If your team won the bidding, you play both hands.|Dummy: K♦ 8♦ 5♣ / You: A♦ 3♦ 9♣
Using both hands|West leads a club. You can win this trick from the dummy. Tap the winner.|West: K♣ / Dummy: 5♣ !A♣ 9♦|The ace wins, and the dummy leads the next trick.
Scoring|Make your promise and you score. Fall short and the other team scores instead. Bigger promises pay more, so do not promise what you cannot win.|[Promised 8, won 9: you score]
Do not worry|Bridge is the deepest game here. If the bidding feels like a lot, start by passing and just play the cards. The Hint button will suggest a bid any time.|A♠ K♠ Q♠
`,
  5: `@trick
The goal|Two players, six deals. You score points twice in each deal: first for the combinations you hold, then for the tricks you win. Highest total wins.|You: ?? ?? ?? / Rival: ?? ?? ??
A smaller deck|Piquet uses only 7 up to ace, so 32 cards. The ace is high. You get 12 cards.|7♠ 8♠ 9♠ 10♠ J♠ Q♠ K♠ A♠
Swap some cards|Before play you trade cards you do not want for new ones. Keep cards that belong together.|Keep: 10♥ J♥ Q♥ K♥ / Trade: *7♣ *8♦
What to trade|Tap the card that helps this hand the least.|Your hand: 10♠ J♠ Q♠ !7♦ K♠|The lonely 7 goes. The spades are four in a row and worth points.
Point: your longest suit|Whoever holds more cards in one suit scores one point for each of them.|Five spades: 8♠ 10♠ J♠ Q♠ A♠ / [5 points]
Runs|Three or more in a row in one suit is a run. The best run scores its length. Runs of five or more get 10 extra.|10♥ J♥ Q♥ K♥ A♥ / [5 + 10 = 15]
Sets|Three of a kind scores 3 and four of a kind scores 14. Only tens and higher count.|Q♣ Q♦ Q♥ Q♠ / [14]
Then play tricks|There is no trump. Follow suit if you can. You get a point for leading and a point for winning when the other player led.|Rival led: J♠ / You: *Q♠
Win the majority|There are 12 tricks. Win seven or more for 10 extra points. The game adds up every score for you.|[7 of 12 tricks: +10]
`,
  6: `@trick
The goal|In Hearts you want the lowest score. Certain cards carry penalty points, so you try not to win them.|Avoid: 5♥ 9♥ K♥ Q♠
What hurts|Every heart you win costs 1 point. The queen of spades costs 13, as much as all the hearts put together.|1 each: 2♥ J♥ A♥ / 13: *Q♠
How it starts|There are four players and no teams. Whoever holds the 2♣ plays it first. There is no trump.|First card: *2♣
Losing on purpose|You usually want to stay under the winning card. Spades were led. Tap the card that avoids the trick.|West: 10♠ / North: J♠ / Your hand: K♠ !9♠ A♠|The 9 loses to the jack. North takes the trick, not you.
Dumping|If you have none of the suit that was led, you can play anything. That is your chance to give someone else a penalty card.|Led: 7♦ / Your hand: 4♣ *Q♠ 8♣
When can hearts lead?|You cannot start a trick with a heart until someone has thrown one on an earlier trick. Players say hearts are broken.|Not yet: 6♥ / Fine: 6♦
Shoot the moon|There is one wild twist. If a single player wins every penalty card, they score 0 and everyone else gets 26.|[All 26 points = 0 for you]
A good habit|Get rid of high cards early while the tricks are cheap, and hold on to low cards to duck with later.|Play early: K♦ A♣ / Save: 2♦ 3♣
`,
  7: `@trick@trump
The goal|You and North are partners. Each of you says how many tricks you will win. Then your team tries to win at least that many together.|North, your partner: ?? / You: ??
Spades rule|In this game spades are always trump. Any spade beats any card of another suit.|A♥ loses to: *2♠
Making a bid|Look at your 13 cards and count likely winners. Aces nearly always win. Kings win about half the time. High spades are strong.|Likely: A♦ A♠ K♠ / Maybe: K♥ / [Bid 3]
Try counting|Tap the card that is the surest winner.|Your hand: Q♦ 10♣ !A♠ J♥|The highest trump can never lose. Count it as one trick.
When can spades lead?|You cannot start a trick with a spade until one has been used on another suit, unless spades are all you have left.|Wait: 9♠ / Fine: 9♣
Scoring|Meet your team's bid and score 10 for each trick you promised, plus 1 for each extra. Miss it and you lose 10 for each trick promised.|[Bid 6, won 7: 61] / [Bid 6, won 5: −60]
Bidding zero|Bidding zero is called nil. Win no tricks yourself and earn 100. Win even one and lose 100. Try it only with a very weak hand.|A nil hand: 2♣ 4♦ 5♥ 7♣ 3♠
A good habit|Once your team has its tricks, stop fighting. Before that, if North is already winning, play low and save your strong cards.|North: *A♣ / You: *4♣
`,
  8: `@trick@trump
The goal|Say exactly how many tricks you will win, then win exactly that many. One too many is just as wrong as one too few.|[Said 2 → win 2]
The deal|Four players get five cards each. One extra card is turned up, and its suit is trump.|Turned up: *6♣ / [Clubs are trump]
Reading your hand|Aces and high trumps are likely tricks. Low cards usually lose. Clubs are trump here, so this hand looks like two.|Your hand: *A♥ *A♣ 4♦ 7♠ 3♥
Play the tricks|Follow the suit that was led if you can. If you cannot, you may play a trump or throw away anything.|Led: 8♦ / Your hand: *4♦ A♣
Dodge a trick|You already have the two you wanted. Now you want to lose. Tap the card that loses.|Led: J♠ / Your hand: K♠ !7♠|The 7 stays under the jack. Right on target.
Scoring|You get 1 point per trick. Hit your number exactly and you get 10 more. Highest score wins.|[Said 2, won 2: 12] / [Said 2, won 3: 3]
A good habit|If you are unsure between two numbers, look at your middle cards. Kings and queens can go either way, so it is easier to lose with them on purpose than to force a win.|Flexible: K♦ Q♠ 10♥
`,
  9: `@trick@trump
The goal|A game for two in two halves. In the first half you fight for good cards. In the second half you use them to win tricks. Only the second half scores.|[First 13 tricks: collect] / [Last 13 tricks: score]
The deal|You each get 13 cards. The rest form the stock, with the top card face up. That first card's suit is trump for the whole game.|Stock: ?? / Face up: *J♦ / [Diamonds are trump]
Winning a card|Win the trick and you take the face-up card. The loser takes the next hidden one. Then a new card is turned up.|Winner gets: *J♦ / Loser gets: ??
Is it worth it?|The card on offer is a weak one. Would you spend an ace to win it? Tap the better card to play.|On offer: 3♣ / Rival led: 9♥ / Your hand: A♥ !2♥|Save the ace. The hidden card might even be better than the 3.
Fight for good ones|When the face-up card is an ace or a trump, use a high card to win it.|On offer: *A♦ / Rival led: Q♠ / You: *K♠
The second half|When the stock is gone you have 13 cards each. Now every trick counts. Win seven or more to win the game.|[7 of 13 wins]
A good habit|Watch which strong cards your rival picks up. In the second half you will know what they are holding.|Seen: K♦ A♣
`,
  10: `@trick@trump
The goal|You and North are partners. There are only five tricks. Win three or more as a team.|[3 of 5 tricks]
A tiny deck|Euchre uses 9, 10, J, Q, K and A, so just 24 cards. You get five.|9♥ 10♥ J♥ Q♥ K♥ A♥
The surprise: bowers|The jack of the trump suit is the strongest card in the game. It is called the right bower. The other jack of the same color is second. It is called the left bower.|Hearts are trump: *J♥ *J♦ A♥ K♥ Q♥
Try it|Spades are trump. Tap the second strongest card.|J♠ A♠ !J♣ K♠|The J♣ is the other black jack, so it counts as a spade and ranks second.
Choosing trump|A card is turned up. Each player may choose its suit as trump or pass. If everybody passes, you each get a chance to name a different suit.|Turned up: *9♥ / [Hearts as trump, or pass?]
When to say yes|Choose trump when you hold about three strong cards in it, counting the jacks. With less, pass.|Yes: J♥ J♦ A♥ / Pass: 9♥ 10♣ Q♠
Play it out|Follow suit if you can. Remember that the left bower belongs to the trump suit, not the suit printed on it.|Diamonds led, hearts trump: *10♦ J♦
Scoring|The team that chose trump gets 1 point for three or four tricks, and 2 points for all five. If they fail, the other team gets 2.|[Chose and won 3: +1] / [Chose and failed: 2 to them]
`,
  11: `
The goal|A solitaire where every card is face up from the start. Move all 52 into four suit piles going up from ace to king. The ace is low. Nearly every deal can be won.|A♣ 2♦ A♥ 3♠
The table|There are eight columns, four empty spaces called free cells, and four places for the suit piles.|Free cells: __ __ __ __ / Suit piles: __ __ __ __
Building down|On the columns, go down one rank and switch color each time.|*9♣ *8♥ *7♠
Try it|Which card can go on the 6♥?|Column: 6♥ / Choose: 5♦ !5♠ 7♣|One lower and black. Perfect.
Free cells|Any single card can wait in a free cell. Use one to move a card that is in your way.|In the way: *Q♠ / Free cells: __ __ __ __
Keep them open|Full cells leave you stuck. Try to have at least one or two open.|Risky: 9♦ K♣ 4♠ 2♥ / Better: 9♦ __ __ __
Moving a group|Cards in order can move together, as long as you have enough open spaces. With four empty cells you can move five cards at once.|Move: *8♥ *7♠ *6♦ / Onto: 9♣
Empty columns|Any card can go in an empty column. An empty column is even better than a free cell, so do not fill it in a hurry.|Empty column: __ / Any card: J♦
Where to start|Find the aces and twos. Work on the columns that bury them. Take your time, because nothing is hidden and you can always undo.|Buried: *A♦ 10♣ 4♥
`,
  12: `
The goal|28 cards are stacked in a pyramid. Remove them all by pairing cards that add up to 13. Suits do not matter.|*8♠ *5♦ / [8 + 5 = 13]
What cards are worth|Ace is 1. Numbers are as shown. Jack is 11, queen is 12, king is 13.|J♣ 2♥ / Q♦ A♠
Try it|What goes with a 9? Tap it.|You have: 9♣ / Choose: 5♠ !4♥ 3♦|9 and 4 make 13.
Kings are easy|A king is 13 all by itself. Just tap it and it goes away.|*K♥
Open cards only|You can use a card only when nothing is lying on top of it. Each card is covered by two cards in the row beneath it.|Covered: 7♦ / On top of it: *6♣ *7♥
The stock|If you cannot make a pair, draw a card from the stock. The drawn card can pair with any open card. You go through the stock only once.|Stock: ?? / Drawn: *3♠ / Pair with: *10♦
How to move|Drag one card onto its partner, or tap both cards.|Drag: *J♦ / Onto: 2♣
A good habit|Prefer pairs where both cards come from the pyramid. They open more cards than using a drawn one.|Both from the pyramid: *6♠ *7♦
`,
  13: `
The goal|Clear seven columns of five cards each. You have one pile to play on, called the waste.|Waste: *7♥
One up or one down|You can play the last card of any column if it is one rank higher or lower than the waste. Suits and colors do not matter.|Waste: 7♥ / Fits: *6♣ *8♦
Try it|The waste shows a jack. Tap a card that fits.|Waste: J♠ / Choose: 9♦ !Q♥ K♣|Queen is one above jack. The 10 would work too.
Keep it going|Each card you play becomes the new waste. You can change direction whenever you like.|7♥ 8♣ 9♦ *8♠ *7♣
The ends|Here nothing connects a king and an ace. A king fits only with a queen, and an ace only with a 2.|K♠ Q♦ / A♥ 2♣
The stock|When nothing fits, draw a new waste card from the stock. There are only 16, so make each one count.|Stock: ?? / New waste: *4♦
A good habit|Before you play, look for the longest chain you can make. One good chain is worth several draws.|Waste: 5♣ / Chain: *6♦ *7♠ *8♥ *9♣
`,
  14: `
The goal|Get rid of every card except the four aces. The ace is the highest card here.|*A♣ *A♦ *A♥ *A♠
Four columns|Four cards are dealt side by side. Only the last card in each column can be used.|5♣ 9♦ 2♣ K♥
Throwing cards out|If two of the open cards share a suit, the lower one can go.|*4♠ K♠ 9♥ A♦
Try it|Tap the card you can discard.|10♥ !3♦ J♦ 6♣|3♦ and J♦ share a suit, and the 3 is lower.
Deal four more|When nothing more can go, deal four new cards, one onto each column.|?? ?? ?? ??
Empty columns|When a column is empty, move any open card into it. This uncovers the card underneath.|Empty: __ / Move here: *A♠
A good habit|Use an empty column for an ace. An ace never gets thrown out, so you want it out of the way of other cards.|Column: 6♦ 9♣ *A♥
`,
  15: `
The goal|All 52 cards are laid in one long line. Stack them until only one pile is left. That is hard, so a handful of piles is already a good result.|9♣ 4♥ K♦ 8♣ 2♠
The move|Move a pile onto the one right next to it on the left, or onto the one three places to the left. The top cards must share a rank or a suit.|*4♣ 9♥ K♦ *8♣
Counting three|Skip over two piles and land on the third. The 8♣ matches the 4♣ because both are clubs.|Land: *4♣ / Skip: 9♥ K♦ / Move: *8♣
Try it|The Q♥ wants to move left. Tap the pile it can land on.|!Q♠ 5♣ 7♦ / Moving: Q♥|Three to the left and the same rank. The 7♦ next to it matches nothing.
The gap closes|After each move the line slides together, so new neighbors appear. Look again every time.|Before: 4♣ 9♥ K♦ 8♣ 9♠ / After: 8♣ 9♥ K♦ 9♠
Reading the grid|On screen the line wraps into rows, like words on a page. The card before the first one in a row is the last one in the row above.|Row 1: 4♣ 9♥ K♦ / Row 2: 8♣ 2♠
A good habit|When you have a choice, look at what lands next to what afterwards. Pick the move that sets up another one.|K♣ *K♦ 3♦
`,
  16: `
The goal|Clear three small peaks of cards by playing them onto one pile, called the waste.|Waste: *8♠
One up or one down|You can play any open card that is one rank higher or lower than the waste. Suits do not matter.|Waste: 8♠ / Fits: *7♦ *9♣
Around the corner|In this game a king and an ace connect. So a king, an ace and a 2 can all follow each other.|K♥ *A♣ *2♦
Try it|The waste shows an ace. Tap a card that fits.|Waste: A♠ / Choose: 3♦ !K♣ Q♥|King and ace connect here. A 2 would work too.
Open cards only|A card is open when nothing lies on it. Clear the two cards on top and the one beneath opens up.|Covered: J♦ / On top of it: *5♠ *6♥
The stock|If nothing fits, draw the next card from the stock.|Stock: ?? / New waste: *10♥
A good habit|Look for long chains, and when you can choose, take cards that uncover something.|Waste: 4♣ / Chain: *5♦ *6♠ *7♥ *6♣
`,
  17: `
The goal|Turn over all 52 cards before the fourth king shows up. This one is pure luck, so relax and watch.|K♣ K♦ K♥ *K♠
The clock|Thirteen piles of four cards. Twelve sit around like the hours on a clock, and one sits in the middle for kings.|1 o'clock: ?? / 12 o'clock: ?? / Middle: *??
Where each card sends you|Turn a card from the middle. Its rank tells you which pile is next. Ace is 1, jack is 11, queen is 12, and a king sends you to the middle.|Turned: *5♦ / [Go to 5 o'clock]
Try it|You need to go to 11 o'clock. Tap the card that would send you there.|A♠ !J♦ Q♣|Jack is 11. The queen would send you to 12.
How it ends|When the fourth king appears, the middle is empty and the game stops. If every other card is already turned, you win. That happens about once in 13 games.|[52 turned = you win]
`,
  18: `
The goal|A card is showing. Guess if the next one is higher or lower. Get 7 out of 10 right to win. The ace is the highest card.|Showing: 6♦ / Next: ??
Use the odds|There are more cards on one side than the other. With a 3 showing, almost everything is higher.|Showing: 3♣ / Higher: 4♥ 7♠ J♦ A♣ / Lower: 2♠
Try it|Which of these would make you say lower? Tap it.|5♠ 2♥ !Q♣ 4♦|Only kings and aces beat a queen. Nearly everything else is lower.
The middle|An 8 is right in the middle, so it is close to a coin flip. Count what you have already seen to tip the balance.|Showing: *8♥
Ties|If the next card has the same rank, nobody scores and you just carry on.|9♣ 9♦ / [Tie]
A good habit|Turn on Coach to see how many cards are higher. Make your guess first, then check yourself.|Showing: 10♠
`,
  19: `
The goal|Make the best five-card poker hand. You get one chance to swap cards. Your rival does the same, then you compare.|Your hand: K♣ K♦ 4♥ 9♠ 2♦
The small hands|Two cards of the same rank are a pair. Two different pairs are two pair. Three of the same rank are three of a kind. Each beats the one before.|Pair: *8♣ *8♦ / Two pair: *J♠ *J♥ *4♣ *4♦ / Three of a kind: *6♠ *6♥ *6♦
The bigger hands|Five in a row is a straight. Five of one suit is a flush. Three of a kind plus a pair is a full house. Then comes four of a kind.|Straight: 5♣ 6♦ 7♠ 8♥ 9♣ / Flush: 2♥ 6♥ 9♥ J♥ K♥ / Full house: Q♣ Q♦ Q♠ 7♥ 7♣
The best of all|A straight where all five share a suit is a straight flush. If it runs 10 to ace, it is a royal flush, the best hand there is.|10♠ J♠ Q♠ K♠ A♠
Swapping|Tap the cards you want to lose, then swap them. Keep anything that matches.|Keep: *K♣ *K♦ / Swap: 4♥ 9♠ 2♦
Try it|You are one card away from a flush. Tap the card to swap.|3♠ 8♠ !Q♥ J♠ K♠|Four spades and one heart. Swap the heart and hope for a spade.
Ties|If both have the same kind of hand, higher ranks win. A pair of kings beats a pair of nines. If that ties too, the highest leftover card decides.|*K♠ *K♥ A♦ / beats: 9♣ 9♦ A♠
A good habit|Got nothing? Keep your two highest cards and swap the other three.|Keep: *A♦ *Q♣ / Swap: 7♠ 4♥ 2♣
`,
  20: `
The goal|Two cards are showing. Guess if the next card lands between them or outside. Get 7 of 10 right to win. The ace is high.|4♠ ?? Q♥
What counts as inside|The next card must be strictly between the two. If it matches one of them, it counts as outside.|Inside: 4♠ *9♦ Q♥ / Outside: 4♠ *Q♣ Q♥
Try it|Here the ends are 6 and 10. Tap a card that lands inside.|Ends: 6♣ 10♦ / Choose: 6♥ !8♠ K♣|7, 8 and 9 are inside. The 6 only matches the end.
Wide or narrow|A wide gap means inside is likely. A narrow gap means outside. If more than about six ranks fit in the gap, say inside.|Wide: 2♣ K♥ / Narrow: 7♦ 9♠
No gap at all|When the two are neighbors or the same, nothing fits between them. Always say outside.|8♠ 9♣ / [Outside every time]
`,
  21: `
The goal|Place 25 cards on a 5 by 5 grid. Every row and every column is a poker hand, so you build ten hands at once. Aim for 50 points.|A♥ 5♥ 8♥ J♥ K♥
One at a time|You see one card. Put it on any empty square. Once it is down it stays there.|This card: *7♣ / Grid: __ __ __ __ __
What scores|A pair is 2, two pair 5, three of a kind 10, straight 15, flush 20, full house 25, four of a kind 50. Straight flushes score even more.|Full house, 25: Q♣ Q♦ Q♠ 7♥ 7♣ / Flush, 20: 2♥ 6♥ 9♥ J♥ K♥
Reminder: straight and flush|A straight is five ranks in a row, in any suits. A flush is five cards of one suit, in any order.|Straight: 5♣ 6♦ 7♠ 8♥ 9♣
Two hands per card|Each card counts in its row and in its column. A good square helps both.|Row: 9♣ *9♦ __ / Column: 3♦ K♦
Try it|This column is collecting diamonds. Tap the card you would add.|Column: 3♦ K♦ 8♦ / Choose: 8♠ !J♦ K♣|Four diamonds now. One more makes a flush worth 20.
A good plan|Use the columns for suits, one suit each. Use the rows for matching ranks. Keep one column for cards that fit nowhere.|Clubs: 4♣ / Diamonds: 4♦ / Hearts: 4♥ / Spares: J♠
`,
  22: `
The goal|24 cards lie face down. Find all 12 pairs by remembering where cards are.|?? ?? ?? ?? / ?? ?? ?? ??
Turn two|Tap a card to turn it over, then tap a second one.|?? *6♣ ?? *9♥
A match|If the ranks are the same, the pair is yours and leaves the table. Suits do not matter.|*6♣ *6♥
No match|If they differ, take a good look, then hide them again. Try to remember the rank and the place.|6♣ 9♥ / [Hide]
Try it|You saw a 6 earlier. Now you turn over this card. Tap the one that would match it.|Turned: 6♥ / You remember: 9♦ !6♣ Q♠|Same rank, so that is a pair.
A good habit|Turn a new card first. If you have seen its partner, you already know where to go. Work through the grid in order so places are easier to remember.|1st: *K♦ / 2nd: *??
`,
  23: `
The goal|Collect sets of four matching ranks. Each set is called a book. Whoever gets more books wins.|*Q♣ *Q♦ *Q♥ *Q♠
The deal|You and your rival get seven cards each. The rest are the stock.|Rival: ?? ?? ?? / Your hand: 5♣ 5♥ 9♦ Q♠
Asking|On your turn, ask for a rank you already have. If your rival has any, they must give you all of them.|You ask for fives: 5♣ 5♥ / You get: *5♦
Go fish|If they have none, you draw a card from the stock. That is where the name comes from.|Stock: ?? / You draw: *8♠
Go again|If you got cards, or drew the rank you asked for, you go again. Otherwise it is your rival's turn.|[Got a card → your turn again]
Try it|Your rival just asked you for kings. You had none. Which rank do you now know they hold? Tap it.|9♣ !K♦ 4♠|They can only ask for what they have. If you draw a king, ask for it back.
A good habit|Ask for the rank you hold the most of. Three of a kind is just one card away from a book.|Your hand: *7♣ *7♦ *7♠ 2♥ J♦
`,
  24: `
The goal|Do not be the one left holding the last queen. One queen is taken out of the deck, so one of the other three can never find a partner.|Three queens: Q♦ Q♥ Q♠
Pairs leave|Whenever you hold two cards of the same rank, they are put aside for you.|*8♣ *8♥ / Left over: 5♦ K♣
Your turn|Your rival's cards are face down. Pick any one. If it matches a card in your hand, the pair leaves.|Rival: ?? *?? ?? / Your hand: 5♦ K♣
Try it|You drew this card. Tap the card in your hand that pairs with it.|You drew: 5♠ / Your hand: K♣ !5♦ 9♥|Two fives, gone.
Their turn|Then your rival picks one of yours without seeing it. If you hold the queen, hope they take it.|Your hand: 9♥ *Q♠
How it ends|When all pairs are gone, one queen is left. Whoever holds it loses. It is all luck, so enjoy the suspense.|The last card: *Q♥
`,
  25: `
The goal|Be the first to get rid of all your cards.|Your hand: 5♣ J♦ 8♠
Matching|Put a card on the pile if it has the same suit or the same rank as the top card.|Pile: 6♣ / Fits: *J♣ *6♦
Try it|Tap a card you can play.|Pile: 9♥ / Your hand: K♣ !2♥ 5♠|The 2♥ is a heart, just like the 9♥.
Eights are wild|You can play an 8 on anything. Then you choose which suit comes next.|Pile: K♦ / Play: *8♠ / [Now hearts]
Stuck?|If nothing fits, you draw one card and your turn is over.|Pile: 9♥ / Your hand: K♣ 5♠ / Draw: ??
Save your eights|Try not to use an 8 while something else fits. It can rescue you later.|Play first: *7♥ / Save: 8♣
Choosing a suit|After an 8, name the suit you hold the most of. That way you can play again next turn.|Your hand: *K♥ *3♥ 9♠ / [Choose hearts]
If nobody can move|If both players are blocked, whoever has fewer cards wins.|You: ?? ?? / Rival: ?? ?? ??
`,
  26: `
The goal|An Italian game about capturing cards from the table. You score for the cards you collect.|Table: 2♣ 4♦ 6♥
Values|The deck has no 8, 9 or 10. Ace is 1, numbers are as shown, jack is 8, queen is 9 and king is 10.|8, 9, 10: J♠ Q♦ K♣
Capturing|Play a card and take a table card of the same value. You keep both.|Table: 2♣ 4♦ *6♥ / You play: *6♠
Adding up|If no single card matches, you can take several that add up to your card.|Table: *2♣ *4♦ 7♥ / You play: *6♠
Try it|You want to take the 3 and the 5 together. Tap the card that does it.|Table: 3♥ 5♣ / Your hand: 7♠ !J♦ 2♦|A jack is worth 8, and 3 + 5 = 8.
One rule to know|If a single card matches exactly, you must take that one and not a sum.|Table: 2♣ 4♦ *6♥ / You play: 6♠
Nothing to take|If you cannot capture, your card stays on the table for your rival to use. So leave them something unhelpful.|Table: K♥ *A♣
Sweeps|Clear the whole table in one go and you score a scopa, worth a point. The name means broom.|Table: *3♦ *4♠ / You play: *7♣
Scoring|One point each for most cards, most diamonds and the 7♦, plus one for each sweep. There is also a point for the best mix of high-value cards in all four suits, where sevens are the best.|Worth fighting for: *7♦ 7♣ 5♦ K♦
`,
  27: `
The goal|You and your rival add cards to one shared count. Whoever would push it past 99 loses.|[Count: 0 … 99]
Adding|Most cards add their number. An ace adds 1. Jacks and queens add 10. You always hold three cards and draw a new one after each turn.|Adds 7: 7♣ / Adds 10: Q♦
Special cards|4 and 9 add nothing. A 10 takes 10 away. A king sets the count straight to 99.|Adds 0: *4♦ *9♠ / Minus 10: *10♥ / Goes to 99: *K♣
Try it|The count is 95. Tap the card that keeps you safe.|[Count: 95] / Your hand: Q♠ 7♦ !9♣|The 9 adds nothing. The others would go past 99.
Save the special ones|Early on, play plain cards. Keep 4s, 9s, 10s and kings for when the count is high.|Play now: 8♥ J♠ / Save: *4♣ *10♦
The squeeze|A king puts the count at 99. If your rival has no 4, 9, 10 or king, they lose right there.|[Count: 99] / Rival needs one of: 4♠ 9♥ 10♣ K♦
`,
  28: `
The goal|You hold three cards. Get as close to 31 as you can, using cards of one suit.|*A♠ *K♠ *Q♠ / [31]
Counting|An ace is 11. Faces are 10. Numbers are as shown. Only cards that share a suit add together.|A♠ K♠ 9♥ / [Spades: 21]
Try it|You are collecting hearts. Tap the card you would drop.|Your hand: K♥ !8♣ 7♥|The club adds nothing. K♥ and 7♥ make 17.
Your turn|Take a card, either the hidden one from the stock or the discard you can see. Then drop one, so you hold three again.|Stock: ?? / Discard: *9♥ / Drop: *8♣
Knocking|Happy with your hand? Knock instead of taking a card. Your rival gets one last turn, then you compare. Higher wins.|You: K♥ 9♥ 8♥ / [27: knock]
Special hands|Exactly 31 wins at once. Three cards of the same rank count as 30½.|7♣ 7♦ 7♥ / [30½]
A good habit|Pick the suit you are strongest in and stick with it. Around 27 or more is a fine time to knock.|Stick with: *A♦ *8♦ / Drop: 5♠
`,
  29: `
The goal|Be the first to play all your cards. You and your rival start with 26 each.|Your hand: 7♣ 6♦ J♥ 2♠
Start with sevens|The 7♦ is always first. Each suit gets its own row, and every row starts with its 7.|Diamonds: *7♦
Growing a row|Add to a row at either end, one rank at a time: 6 then 5 going down, 8 then 9 going up. The ace is the lowest and the king the highest.|Diamonds: *6♦ 7♦ *8♦
Try it|Diamonds run from 5 to 8. Tap a card you can play.|Diamonds: 5♦ 6♦ 7♦ 8♦ / Your hand: 10♦ !9♦ 3♦|The 9 comes right after the 8. The 10 has to wait.
Passing|If nothing fits you must pass. If something fits you must play.|Your hand: K♣ A♥ / [Pass]
Opening a suit|Playing a 7 opens a row for both of you. If you hold few cards in that suit, wait as long as you can.|Your hand: *7♠ / Rival waits with: ?? ??
A good habit|Play cards that open the way for your own. If you hold the 5♣ and 4♣, get the 6♣ out early.|Play first: *6♣ / Then: 5♣ 4♣
`,
}
const checks = {
  1: [
    'Your team wins eight tricks. How many points?',
    'Two',
    'Eight',
    'You score for tricks above six. 8 − 6 = 2.',
  ],
  4: [
    'You bid 3 with no trump. How many tricks did you promise?',
    'Nine',
    'Three',
    'Six plus three makes nine.',
  ],
  5: [
    'Which scores more?',
    'Four queens',
    'Three aces',
    'Four of a kind is worth 14. Three of a kind is worth 3.',
  ],
}
const parseSteps = (text) =>
  text
    .trim()
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
function lessonSteps(i) {
  const parts = lessons[i].split(/(@trick|@trump)/)
  return parts.flatMap((part) =>
    part === '@trick'
      ? parseSteps(trickBasics)
      : part === '@trump'
        ? parseSteps(trump)
        : part.trim()
          ? parseSteps(part)
          : [],
  )
}
function readCard(token) {
  const mark = '*!'.includes(token[0]) ? token[0] : '',
    name = mark ? token.slice(1) : token
  if (name === '??') return { mark, card: -1 }
  if (name === '__') return { mark, card: null }
  const s = suits.indexOf(name.slice(-1)),
    r = ranks.indexOf(name.slice(0, -1))
  if (s < 0 || r < 0) throw Error('Unknown card ' + token)
  return { mark, card: s * 13 + r }
}
function lessonTable(board, solved) {
  const asks = board.includes('!')
  return board
    .split(' / ')
    .map((row) => {
      if (row[0] === '[') return '<div class="sign">' + row.slice(1, -1) + '</div>'
      const cut = row.lastIndexOf(': '),
        name = cut < 0 ? '' : row.slice(0, cut),
        tokens = (cut < 0 ? row : row.slice(cut + 2)).trim().split(/\s+/),
        pickable = asks && (board.split(' / ').length === 1 || row.includes('!'))
      return (
        '<div class="line">' +
        (name ? '<span class="cap">' + name + '</span>' : '') +
        '<div class="hand">' +
        tokens
          .map((token) => {
            const { mark, card: c } = readCard(token)
            return card(
              c,
              pickable && !solved ? 'lessonTap(' + (mark === '!') + ',this)' : '',
              mark === '*' || (solved && mark === '!') ? 'glow' : '',
            )
          })
          .join('') +
        '</div></div>'
      )
    })
    .join('')
}
let course,
  stepNo = 0,
  solved = false,
  lessonNo = 0
function showLesson(i, fromBasics = !data.basics) {
  id = i
  lessonNo++
  course = [
    ...(fromBasics ? parseSteps(basics).map((s) => ({ s, part: 'Card basics' })) : []),
    ...lessonSteps(i).map((s) => ({ s, part: catalog[i][0] })),
    { part: 'Quick check' },
  ]
  goStep(0)
}
function goStep(n) {
  // Finishing or skipping the card basics once is enough. A button brings them back.
  if (course[n].part !== 'Card basics' && !data.basics) {
    data.basics = true
    save()
  }
  stepNo = n
  solved = false
  drawStep()
}
function drawStep() {
  const { s, part } = course[stepNo],
    name = catalog[id][0],
    basicsLeft = course.filter((c) => c.part === 'Card basics').length,
    last = !s,
    quiz = checks[id] || catalog[id].slice(4),
    asks = s && s[2].includes('!')
  const dots =
    '<div class="dots" aria-hidden="true">' +
    course.map((c, i) => '<i class="' + (i <= stepNo ? 'on' : '') + '"></i>').join('') +
    '</div>'
  const say = last ? quiz[0] : s[1]
  motion.paint(
    app,
    head(name, btn('Play now', 'enter(' + id + ')')) +
      '<div class="stage" data-live="lesson over"><div class="felt lesson">' +
      (last ? sample(id) : lessonTable(s[2], solved)) +
      '</div><div class="aside">' +
      dots +
      '<div class="eyebrow">' +
      part +
      ' · Step ' +
      (stepNo + 1) +
      ' of ' +
      course.length +
      '</div><h2>' +
      (last ? 'One last question' : s[0]) +
      '</h2><p class="say" aria-live="polite">' +
      say +
      '</p>' +
      (last && !solved
        ? '<div class="actions" id="choices">' +
          (lessonNo % 2 ? [true, false] : [false, true])
            .map((ok) => btn(quiz[ok ? 1 : 2], 'lessonAnswer(' + ok + ')'))
            .join('') +
          '</div>'
        : '') +
      '<div id="feedback">' +
      (solved
        ? note('Correct', last ? quiz[3] : s[3])
        : asks
          ? note('Your turn', 'Tap a card on the table.')
          : '') +
      '</div><div class="actions">' +
      btn('Back', 'goStep(' + (stepNo - 1) + ')', 'outline', !stepNo) +
      (last
        ? solved
          ? btn(
              'Play with coaching →',
              classicIds.includes(id) ? 'enter(' + id + ')' : 'enter(' + id + ',true)',
              'primary',
            )
          : ''
        : btn(
            asks && !solved ? 'Skip' : 'Next →',
            'goStep(' + (stepNo + 1) + ')',
            asks && !solved ? 'outline' : 'primary',
          )) +
      '</div><div class="actions quiet">' +
      (part === 'Card basics'
        ? btn('I know cards, skip to ' + name, 'goStep(' + basicsLeft + ')')
        : basicsLeft
          ? ''
          : btn('New to cards? Start with the basics', 'showLesson(' + id + ',true)')) +
      '</div></div></div>',
    'lesson' + id + '.' + lessonNo,
  )
}
function lessonTap(ok, el) {
  if (!ok) {
    motion.nudge(el)
    $('feedback').innerHTML = note(
      'Not that one',
      'Have another look at the text above and try again.',
    )
    return
  }
  solved = true
  drawStep()
  tableCue('success')
}
function lessonAnswer(ok) {
  if (!ok) {
    const quiz = checks[id] || catalog[id].slice(4)
    $('feedback').innerHTML = note('Not quite', quiz[3] + ' Try again.')
    tableCue('no')
    return
  }
  solved = true
  data.lessons[id] = true
  save()
  drawStep()
  tableCue('success')
}
