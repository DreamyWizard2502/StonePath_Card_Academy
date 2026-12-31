// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Blackjack
  0: 'Hit to draw, stand to stop. Faces count 10. An ace counts 11 or 1. The dealer draws to 17 and stands on soft 17. Closest to 21 wins. A two-card 21 beats a longer 21. This drill uses hit and stand only.',
  // Gin Rummy
  2: 'Draw from stock or discard, then discard one. Make groups of 3 or 4 equal ranks or runs of 3+ in one suit, ace low. Unmatched cards are deadwood. Knock at 10 or less. Zero is gin. This one-deal drill compares deadwood directly without layoffs. A tie favors the defender.',
  // Klondike
  3: 'Drag a face-up run to a column, or tap both. Stack down by one, alternating red and black. Only a king starts an empty column. Build each foundation from ace to king. Draw one at a time with unlimited redeals.',
  // Hearts
  6: 'One deal, no passing. The 2♣ leads first. Follow suit whenever possible. Highest of the led suit wins. No points on trick one unless forced. Hearts cannot lead until broken unless you have only hearts. Each heart costs 1, Q♠ costs 13. Take all 26 to give each rival 26 instead. Lowest score wins.',
  // Spades
  7: 'One deal. Bid how many tricks you expect. Spades always trump. Follow suit. Lead spades only after a spade has been discarded or no other suit remains. Meet the combined bid for 10 per bid trick plus 1 per extra. Miss it for minus 10 per bid trick. Nil gives +100 for zero tricks or −100 otherwise. Failed nil tricks count toward the team bid here.',
  // Oh Hell
  8: 'Four players, five cards each. The upcard sets trump. Bid an exact number of tricks. In this single-round format all bids are allowed. Follow suit. Highest trump wins, otherwise highest led suit. Earn 1 per trick and 10 more for matching your bid. Highest score wins.',
  // German Whist
  9: 'Two players. The first stock card sets trump. Follow suit. Highest trump wins, otherwise highest led suit. The winner draws the visible card, the loser the next hidden card. Winners lead. Only the last 13 tricks, after stock runs out, count.',
  // Euchre
  10: 'One deal, teams of two, 9 through ace. Order up the shown suit or pass. If everyone passes, choose another suit or pass. Dealer must choose last. Dealer exchanges the upcard only in round one. The trump jack ranks first, the same-color jack second and counts as trump. Follow suit. Makers need 3 tricks for 1 point, all 5 for 2. Defenders earn 2 for stopping them. No lone hands.',
  // FreeCell
  11: 'Build down in alternating colors. Each of the four free cells holds one card. A run in order moves together when you have the open spaces for it. Any card may start an empty column. Build foundations in suit from ace to king.',
  // Pyramid
  12: 'Drag one uncovered card onto another, or tap both, when they total 13. Ace is 1, jack 11, queen 12. Remove kings alone. Both cards below a pyramid card must be gone before it is free. Draw from the stock to the waste, one pass. Clear the pyramid to win.',
  // Golf
  13: 'Tap an exposed card one rank above or below the waste, regardless of suit. Aces are low and do not wrap to kings. Draw from stock when stuck. Clear all columns.',
  // Aces Up
  14: 'When two or more top cards share a suit, discard a lower one. Aces rank highest. Select a top card and then an empty column to move it. Deal four more at a time. Finish with only four aces.',
  // Accordion
  15: 'All cards are dealt. Move a whole pile one or three positions left onto a pile that shares the top rank or suit. Gaps close immediately. One pile wins.',
  // TriPeaks
  16: 'Remove any exposed card one rank above or below the waste. Here aces connect kings and twos. Clear the two supporting cards to unlock a higher card. Draw from stock when stuck. Clear the three peaks.',
  // Clock
  17: 'Start in the center. Turn a card and go to the pile of that rank. Ace goes to 1, jack 11, queen 12 and king the center. Reveal all 52 before or with the fourth king. This is a game of chance.',
  // High or Low
  18: 'Predict higher or lower than the current card. Aces are high. Equal ranks push. Score at least 7 correct in 10 predictions. Use the count of unseen cards to update your estimate.',
  // Five-Card Draw
  19: 'Select up to five discards, or keep your hand. Both players draw once, then compare hands. From low to high: high card, pair, two pair, trips, straight, flush, full house, four of a kind, straight flush. Aces can be low in A–5. No wagering.',
  // In Between
  20: 'Predict whether a third card will fall strictly between two exposed ranks or outside. Matching an endpoint counts as outside. Ace high. Get at least 7 of 10 calls correct. A new deck starts each round.',
  // Poker Squares
  21: 'Place 25 cards one by one. Score all five rows and five columns. Royal flush 100, straight flush 75, four 50, full house 25, flush 20, straight 15, trips 10, two pair 5, pair 2. Aim for 50.',
  // Concentration
  22: 'Turn two cards. Equal ranks stay face up. Otherwise study the pair, then hide it. Find all 12 pairs in this 24-card memory drill.',
  // Go Fish
  23: 'Tap a rank you hold to request every matching card from your rival. Ask again after a successful request or drawing that rank. Four of a kind makes a book. Empty hands draw if possible. Most books wins.',
  // Old Maid
  24: 'One queen is removed. Equal ranks pair off automatically. Pick a hidden rival card. Your rival then draws from you. The player left with the lone queen loses.',
  // Crazy Eights
  25: 'Play a matching suit or rank. Eights are wild. Choose the new suit after an eight. Draw one and pass only when stuck. First empty hand wins. A blocked deal goes to the smaller hand.',
  // Scopa
  26: 'Italian four-suit deal using A–7 and J Q K as 8 9 10. Play one card and capture its equal if available, otherwise a set totaling it. Choose among legal captures. Emptying the table scores a sweep except on the last play. Last capturer gets leftovers. Score most cards, most diamonds, 7♦, best primiera and sweeps.',
  // Ninety-Nine
  27: 'Play and replenish one of three cards. Ace adds 1, 2–9 add face value except 4 and 9 which hold. 10 subtracts 10. J and Q add 10. King sets 99. This duel ends when a player cannot stay at or below 99.',
  // Thirty-One
  28: 'Draw from stock or waste then discard. Only your best single suit counts. Aces 11, faces 10. Three of a kind counts 30½. A score of 31 wins immediately. Knock instead of drawing to give your rival one final turn. Higher hand wins.',
  // Sevens
  29: 'The 7♦ opens. Start each other suit with its seven. Extend a row by one rank at either end. Ace low. Play if you can, otherwise pass. First out wins.',
})
