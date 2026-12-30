// Each panel pairs a small worked position with the decision it illustrates.
const hands = [
  [
    'A♠ 6♥|Count the ace as 11 for a soft 17. It can drop to 1 if a draw would take you over 21.',
    'A♠ 6♥ 8♣|Against a dealer 10, try Hit. The eight makes 25 with a high ace, so the ace switches to 1. Your total is 15.',
    'A♠ 6♥ 8♣ 5♦|Hit again in this example. Five brings you to 20. Choose Stand to keep that total.',
    '10♦ 8♥|The dealer reveals an eight and stops at 18. Your 20 wins. Try counting that first ace both ways before your next hit.',
  ],
  [
    '9♣ 4♣ A♣|Clubs are trump. A trick is one card from each player. You and North share every trick either of you wins.',
    '8♥ K♥ 3♥|West leads a heart, North plays the king and East follows low. You have the ace and two of hearts.',
    '2♥|Play the two. You must follow hearts, and North already has the highest card on the table. Save the ace.',
    'K♥ A♥|North leads next. Across 13 tricks, taking eight gives your team two points above six. First to five wins.',
  ],
  [
    '4♦ 5♦ 7♣ 7♥|Sort by suit and rank. The diamonds need a neighbor and the sevens need a third seven.',
    '4♦ 5♦ 6♦|Draw the six of diamonds from the discard pile. Three consecutive cards in a suit form a run.',
    '7♣ 7♥ 7♦ K♠|Keep your three sevens as a set. Discard the isolated king to remove ten unmatched points.',
    '2♠ 5♥|If these are your only unmatched cards, you have seven deadwood. Knock now to beat a rival holding nine. A tie favors the defender.',
  ],
  [
    '7♥ 6♣ 5♦|Look for descending ranks in alternating colors. The black six and red five can travel together.',
    '6♣ 5♦|Tap the six and then the red seven. Moving the run can turn over a hidden card in the source column.',
    'A♠ 2♠|Move a free ace to its matching foundation. Follow with the two of that suit when available.',
    'K♦ Q♠|Start an empty column with a king. Draw if stuck, recycle the stock, and build all four foundations to kings.',
  ],
  [
    'A♣ K♣ Q♣|Count certain tricks first. With no trump suit, these three top clubs can win three separate tricks if you can lead them.',
    '3 NT|A final contract of three no trump promises six plus three tricks. Bid only with enough combined strength. Three passes end this auction.',
    '4♣ A♣|After the opening lead the dummy is visible. On a club lead from the defender, take the ace in dummy if it wins and you want the lead there.',
    'K♣ Q♣|Lead the remaining winners from dummy. Count tricks as a partnership. Nine fulfills the contract and eight falls one short.',
  ],
  [
    '9♠ 10♠ J♠ 7♥|Keep consecutive spades. As elder, select an isolated seven and exchange it for a new card.',
    '9♠ 10♠ J♠ Q♠|Drawing the queen makes a run of four. The table compares longest suits, runs and sets automatically.',
    'K♦ A♦|Follow a diamond lead with the ace to win as follower. No other suit can trump it. You lead next.',
    '10♠ J♠|Leading earns a point. Track the 12 tricks and aim for at least seven to take the majority bonus. Compare totals after six deals.',
  ],
  [
    '2♣|The two of clubs leads. If you have a club, play one. A low club can help you avoid taking the lead.',
    'A♦ 6♣|On a later diamond lead with no diamonds, discard a club if you have no penalty cards to shed.',
    'A♠ Q♠|If an ace of spades leads and the queen is your only spade, follow suit. The ace takes the queen and its 13 points.',
    '♥ Q♠|Lower is better. Two hearts cost two points. Taking those plus the queen costs 15. Taking all 26 changes the scoring.',
  ],
  [
    'A♣ A♦ K♠|Estimate tricks before playing. Two aces and a strong trump might justify a bid of three.',
    '8♥ 2♥|Follow hearts when you can. A spade cannot replace a heart you still hold.',
    'A♦ 2♠|Out of diamonds? A low spade can beat the ace of diamonds. Watch for a higher trump from the next player.',
    '3 + 3|If both partners bid three, your target is six. Seven tricks score 61 and five score minus 60 in this example.',
  ],
  [
    '6♣|Read the turned card first. A club makes all clubs trump for this five-card deal.',
    'A♥ A♣|With two likely winners and three low cards, bid two. Extra tricks can cost your bonus.',
    'K♦ 4♦|After two wins, play a small diamond under a king when possible. Follow the led suit even when you want to lose.',
    '2 / 2|Exactly two earns two trick points plus ten. Three tricks on that bid earns only three.',
  ],
  [
    'A♦|The first visible stock card sets trump. A diamond upcard makes diamonds trump even after that card is drawn.',
    'K♣ A♣|A valuable upcard is worth fighting for. Beat a club king with the ace to take the visible card.',
    '3♥ 8♥|When the prize is weak, follow low. The loser draws the hidden card, which may be stronger.',
    'A♦ K♦|Once the stock empties, use the winners you collected. Seven of the final 13 tricks secures the deal.',
  ],
  [
    '9♥ J♥ J♦|With a heart upcard and both red jacks in hand, order up hearts. East picks up the nine and discards.',
    'J♥ J♦ A♥|The heart jack is highest. The diamond jack changes suit to hearts and ranks second, above the ace.',
    'K♦ 10♦|If diamonds lead, follow with the ten. The red jack that changed suit cannot count as your diamond.',
    'J♥ J♦|Win at least three of five with your partner as makers. A sweep earns two. Losing three gives the defenders two.',
  ],
  [
    '6♣ 5♥ A♠|Scan the bottom cards of each column. Start by moving an exposed ace to its suit foundation.',
    '5♥ 6♣|Tap the red five and then the black six. That frees the next card in the source column.',
    'Q♠|Park an obstructing queen in a free cell. Only its single card can occupy that cell.',
    'A♠ 2♠ 3♠|Move the two and three to the ace as they become free. Empty a cell before filling another if possible.',
  ],
  [
    '6♣ 7♦|Start at the bottom edge. Tap an exposed six and seven to remove both. Their suits do not matter.',
    'K♥|A king is 13 by itself. Tap it once and check which cards just lost their last covering neighbor.',
    'Q♦ A♣|Draw when there is no useful pair. A waste ace can take an exposed queen for 12 plus one.',
    'J♣ 2♥|Remove the jack and two. Work toward the peak before your one pass through the stock runs out.',
  ],
  [
    '7♥|Read the top waste card. On a seven, either an exposed six or eight fits. Ignore suit.',
    '8♠ 9♥ 10♣|If the eight uncovers a nine, tap the eight first. Now nine fits, then ten. Each play changes the target.',
    'K♦ Q♣|A king connects only to a queen here. An ace cannot continue this chain.',
    '4♥ 3♠|When blocked, draw a new waste card. A four lets you remove a three or five. Clear all seven columns.',
  ],
  [
    '4♠ K♠ 9♥ A♦|Compare only the top cards. The spades match, so the lower spade can go.',
    '4♠ K♠|Select the four, then Discard. Keep the higher spade. An ace outranks a king.',
    'A♦|If a column opens, move an exposed card into it to uncover a buried card. Look again for matching suits.',
    'A♣ A♦ A♥ A♠|Deal four when useful discards run out. Finish with just these four aces.',
  ],
  [
    '4♣ 9♥ K♦ 8♣|Read piles from left to right. The eight and four share clubs and are exactly three positions apart.',
    '8♣ 4♣|Tap the eight first, then the four. The eight covers the four and the gap closes.',
    '8♣ 9♥ K♦|Recount after every move. These three have no matching neighbors. Look at the next pile beyond them.',
    'K♦ K♣|Equal ranks work too. Move the right king onto the left king. Try to collapse the entire deal into one pile.',
  ],
  [
    'A♦|Read the waste first. With an ace showing, look along the bottom for a king or two.',
    'K♥ Q♣ J♦|Tap the king, then an exposed queen and jack. This game allows a king to connect to an ace.',
    '10♠ 9♥|Prefer a chain that clears both supports under a higher card. Clearing just one leaves it blocked.',
    '8♥|If the chain stops, draw. Resume with a neighbor of the new waste and work toward all three peaks.',
  ],
  [
    'K|Start at the center. Tap Turn card. The revealed rank tells you which pile supplies the next card.',
    'J♦|A jack sends you to position 11. Turn the highlighted pile there. The suit has no effect.',
    'A♥ K♠|An ace sends you to one. If that pile gives you a king, return to the center.',
    '4 / 4|The fourth king ends the chain. You win only if all 52 cards have turned by then. There is no strategic choice here.',
  ],
  [
    'K♠|Start with just a king showing. Aces rank high, so only an ace beats it.',
    'A♣ A♦ A♥ A♠|Four higher cards remain. Three other kings tie and 44 cards are lower. Choose Lower.',
    '3♥|Suppose you draw a three. Tap Continue. Only four twos fall below the new card, so Higher looks stronger.',
    '7 / 10|Update the count after each reveal. Equal ranks give no win. Aim for seven correct predictions in ten.',
  ],
  [
    'K♣ K♦ 4♥ 9♠ 2♦|Find your strongest group. Two kings already make a pair.',
    '4♥ 9♠ 2♦|Select the three unrelated cards. Check that both kings remain unselected and choose Replace 3.',
    'K♣ K♦ 7♠ 7♥ A♣|Suppose the replacements are two sevens and an ace. You have two pair with an ace kicker.',
    'K♠ K♥ 6♠ 6♦ A♥|The rival also has kings. Your sevens beat their sixes, so the kickers never enter the comparison.',
  ],
  [
    '4♠ Q♥|Count ranks strictly between the endpoints. Five through jack gives seven ranks.',
    '5♣ 8♦ J♥|Each inside rank has four cards. That gives 28 inside among 50 unseen cards. Choose Inside.',
    'Q♣|Another queen matches an endpoint. It counts outside, so this call loses despite the better odds.',
    '8♠ 9♣|Continue to a fresh deal. No rank lies strictly between adjacent cards. Choose Outside here.',
  ],
  [
    'A♥|Pick a row for aces and a column for hearts. Place the first ace at their intersection.',
    'A♥ A♠|Put another ace in the same row and a different column. Keep room for more aces.',
    'A♥ 5♥ 8♥ J♥ K♥|Fill the first column with hearts when possible. A flush earns 20 once all five slots are full.',
    'A♥ A♠ A♦ 7♣ 7♦|This row scores 25 for a full house. The corner ace contributes to both lines. Reach 50 across ten lines.',
  ],
  [
    '6♣|Tap the top-left card. Remember its rank and location together. Here it is a six.',
    '6♣ 9♥|Tap a second tile. The nine fails to match. Remember both locations and choose Hide cards.',
    '6♥ 6♣|Later, turn up a six of hearts. Return to the top-left tile to complete the pair.',
    '12 / 12|Repeat until all pairs are cleared. When two known cards match, collect them before exploring again.',
  ],
  [
    'Q♥ Q♣|Tap a queen you already hold. Your rival must surrender every queen in their hand.',
    'Q♥ Q♣ Q♦|A successful request keeps your turn. Ask about another rank if the last queen is still in the stock.',
    'Q♠|When a request misses, draw automatically. Drawing the requested rank lets you ask again. Otherwise advance the rival’s turn.',
    'Q♥ Q♣ Q♦ Q♠|Four of a kind becomes a book and leaves your hand. Collect more books than your rival.',
  ],
  [
    '8♣ 8♥|The table removes matching ranks before you choose. One queen has been taken out, leaving an odd rank.',
    '5♦ K♣|Check your remaining hand. A five or king would clear one of these cards. Tap a hidden rival card.',
    '5♦ 5♠|Drawing a five removes the pair automatically. Your rival now draws from your remaining cards if play continues.',
    'Q♥|The last unmatched queen determines the loser. You can draw it and still escape if the rival takes it back.',
  ],
  [
    '6♣|Check the top discard. A club, any six, or a wild eight is legal here.',
    '6♦|Play the six of diamonds by rank. The next player now needs a diamond, a six or an eight.',
    '8♠ K♥ 3♥|If you later play an eight, choose hearts. This gives both remaining cards a chance to play.',
    'K♥|When stuck, draw one and pass. Aim to empty your hand. A blocked deal favors the smaller hand.',
  ],
  [
    '2♣ 4♦ 6♥|The table holds two, four and six. With a six in hand you must capture the single six first.',
    '2♣ 4♦|If only the two and four remain on a later turn, another six captures both. Choose the sum if prompted.',
    'J♦ 3♥ 5♣|A jack is eight here. It takes three plus five if no eight is present. Emptying the table before the final play scores a sweep.',
    '7♦|Keep an eye on the seven of diamonds. It earns a point of its own and helps with diamonds and the best card in each suit.',
  ],
  [
    '92|Watch the shared count. At 92 a queen would add ten and exceed the limit.',
    '4♦ 9♠|A four or nine leaves 92 unchanged. Play one to make your rival deal with the same pressure.',
    'K♥|A king sets the total to 99. If your rival plays one, you need a card that holds or reduces the total.',
    '10♣|Play a ten to subtract ten. The total drops to 89. A player with no safe card loses.',
  ],
  [
    'A♠ K♠ 9♥|Only one suit scores at a time. The spades give 11 plus 10. The heart cannot join them.',
    '8♠|Draw the eight of spades if it is on the waste. Four cards are temporary, so choose one to discard.',
    'A♠ K♠ 8♠|Discard the heart. You now have 29. On your next turn you can knock instead of drawing, giving your rival one last turn.',
    'A♠ K♠ Q♠|A suited ace and two ten-value cards make 31 and win immediately. Three of a kind scores 30½.',
  ],
  [
    '7♦|The seven of diamonds opens. Look at the ends of each row before selecting your card.',
    '6♦ 7♦ 8♦|Extend the diamond row with six or eight. A nine must wait until the eight is down.',
    '7♣|Start a new suit by playing its seven. Doing this also opens the six and eight for your rival.',
    '5♦ 6♦ 7♦ 8♦|A four or nine extends this row. Play if possible and pass only when blocked. Empty your hand first.',
  ],
]
export function walkthrough(id, dialog) {
  let step = 0
  function show() {
    const [position, description] = hands[id][step].split('|')
    dialog.innerHTML =
      '<div class="eyebrow">Worked example · Step ' +
      (step + 1) +
      ' of 4</div><div class="example">' +
      position
        .split(' ')
        .map(
          (value) =>
            '<strong class="' + (/[♥♦]/.test(value) ? 'ruby' : '') + '">' + value + '</strong>',
        )
        .join(' ') +
      '</div><p aria-live="polite">' +
      description +
      '</p><div class="actions"><button class="outline" id="prev">' +
      (step ? 'Back' : 'Close') +
      '</button><button class="primary" id="next">' +
      (step === 3 ? 'Return to lesson' : 'Next step →') +
      '</button></div>'
    dialog.querySelector('#prev').onclick = () => {
      if (step === 0) return dialog.close()
      step--
      show()
    }
    dialog.querySelector('#next').onclick = () => {
      if (step === 3) return dialog.close()
      step++
      show()
    }
    if (!dialog.open) dialog.showModal()
    dialog.querySelector('#next').focus()
  }
  show()
}
