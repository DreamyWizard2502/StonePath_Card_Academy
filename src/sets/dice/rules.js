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
})
