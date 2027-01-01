// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Pig
  200: 'On your turn roll one die as often as you like and add up the numbers. Hold to bank the total. Roll a 1 and you lose everything from this turn. First to 100 wins.',
  // Farkle
  201: 'Roll six dice and set aside at least one that scores, then bank or roll the rest. Ones are 100 and fives are 50. Three of a kind is 100 times the number, except three ones, which are 1,000. Each extra die of that kind doubles it. A straight from 1 to 6 or three pairs is 1,500. Use all six dice and you may roll all six again. Roll nothing that scores and you lose the turn’s points. First to 5,000 wins here. There is no minimum to start banking.',
  // Yacht
  202: 'The old game that Yahtzee grew from. Each turn you may roll up to three times, keeping any dice you like. Then fill one of twelve boxes, each used once. Ones to sixes score the total of that number. Full house scores all five dice and needs exactly three and two. Four of a kind scores those four dice. Little straight (1 to 5) and big straight (2 to 6) score 30. Choice scores everything. A yacht, five of a kind, scores 50. Highest total wins.',
  // Shut the Box
  203: 'Numbers 1 to 9 stand open. Roll two dice and close any open numbers that add up to the roll. Keep going until no choice fits. What is still open is your score. When 7, 8 and 9 are all closed you may roll a single die. Then your rival has a turn. Lowest score wins, and closing everything scores zero.',
  // Ship, Captain, Crew
  204: 'Five dice, three rolls. You need a 6 for the ship, then a 5 for the captain, then a 4 for the crew. They are set aside as they come, but only in that order. Once you have all three, the other two dice are your cargo, and you may roll them again if you have rolls left. No crew means no score. Five rounds, most cargo in total wins.',
  // Chicago
  205: 'Round one aims for a total of 2, round two for 3, and so on up to 12. Each player rolls two dice once per round. Hit the target and you score that many points. Most points after eleven rounds wins. It is pure luck.',
  // Liar’s Dice
  206: 'Everyone rolls five dice in secret. A bid says how many dice of one number there are under all the cups together. Ones are wild and count as any number, so you cannot bid on them. Each bid must have more dice, or the same count of a higher number. Instead of bidding you may challenge the last bid, and all cups come up. If there are at least that many, the challenger loses a die. If not, the bidder does. The loser starts the next round. Last player with dice wins.',
  // Poker Dice
  207: 'Five dice with the faces 9, 10, jack, queen, king and ace. Each player gets up to three rolls and may keep any dice in between. From best to worst: five of a kind, four of a kind, full house, straight, three of a kind, two pairs, a pair, nothing. Equal hands are settled by the higher faces. The winner of a hand scores one, and the loser starts the next. First to three hands wins. No special dice? Use ordinary ones and call the 6 an ace, the 5 a king, and so on. Some tables rank a full house above four of a kind.',
  // Generala
  208: 'Popular all over South America. Up to three rolls each turn, then fill one of ten boxes, each used once. Ones to sixes score the total of that number. A straight (1 to 5 or 2 to 6) scores 20, a full house 30, poker, which is four alike, 40, and generala, five alike, 50. A straight, full house or poker in your very first roll is called served and scores 5 more. A served generala wins the whole game at once. Highest total wins. Some tables add an eleventh box for a second generala.',
  // Bunco
  209: 'Six rounds. In round one everybody wants ones, in round two twos, and so on. Roll three dice. Each die with the number of the round is one point. All three with that number is a bunco, worth 21. Three alike of another number is worth 5. Keep rolling as long as you score, then pass the dice. Win the most rounds, and if that is a tie, total points decide. Bunco is a party game for twelve in teams of two, with rounds to 21. This version is for two, with rounds to 10.',
  // Threes
  210: 'Roll five dice and set aside at least one. Roll the rest, set aside at least one again, and go on until all five are down. Threes count zero, every other die counts its number. Five rounds, and the lowest total wins. In some places five sixes win on the spot. Not here.',
  // Cee-lo
  211: 'Three dice each. Roll until you get something that counts. 4-5-6 is the best, then three alike, with sixes the highest. After that comes a pair with another die: the other die is your point, and 6 is the best point. 1-2-3 is the worst of all. Anything else is rolled again. The higher result wins the round, and a tie scores nothing. First to five rounds wins. Street games often have a banker and stakes. This one has neither.',
  // Going to Boston
  212: 'Roll three dice and keep the highest. Roll the other two and keep the higher. Roll the last one. Add the three together. The higher total wins the round, and a tie scores nothing. First to three rounds wins. In a version called Multiplication you add the first two and multiply by the third.',
  // Mexico
  213: 'Three players, four lives each, two dice. Read your roll as a number with the higher die first, so 5 and 3 is 53. Doubles beat all of those, and 21, called Mexico, beats everything. The lowest is 31. The first player of a round may roll up to three times and has to take the last roll. Nobody else may use more rolls than that. The lowest roll loses a life, or two if anybody rolled Mexico, and starts the next round. If two are equally low, both pay. The last player with lives wins.',
})
