// Dice lessons for someone who has never rolled for points. app/learn.js explains the format.
// 1 to 6 are dice, 9 10 J Q K A are poker dice, ? is a die under a cup, f7 is an open flap or a
// number to tap, and x7 a closed flap.
Object.assign(lessons, {
  200: `
The goal|You and one rival take turns with a single die. The first to bank 100 points wins.|6 / [First to 100]
Rolling|On your turn, roll the die. Whatever it shows is added to your pile for this turn.|You rolled: *5 / [This turn: 5]
Again?|You can roll as often as you like, and every roll adds to the pile. But the pile is not safe yet.|You rolled: 5 3 *6 / [This turn: 14]
Hold|When you have enough, say hold. The pile goes into your bank and nobody can take it away. Then it is your rival's turn.|This turn: 5 3 6 / [Hold: bank 14]
The one|Roll a 1 and you lose the whole pile and your turn. What you banked earlier stays safe.|You rolled: 5 3 6 *1 / [This turn: 0]
Which one hurts?|Tap the roll that would end this turn with nothing.|Rolls so far: 4 6 2 / Next roll: 5 !1 3|A one wipes out the 12 points. Any other number adds to them.
How risky is it?|One side in six is a 1. So five times out of six you are fine. The trouble is that the pile you can lose keeps growing.|Fine: 2 3 4 5 6 / Trouble: *1
When to stop|There is a neat rule of thumb: hold once your pile reaches 20. Before that another roll gains more than it risks. After that it does not.|This turn: 6 4 5 6 / [21: time to hold]
A good habit|The rule of 20 changes near the end. If your rival is about to win, do not stop at 20. You need it all now, so keep rolling.|This turn: 6 5 6 4 / [Rival: 92. You: 70. Roll on!]
`,
  201: `
The goal|You roll six dice, set some aside for points and decide whether to risk rolling the rest. First to 5,000 wins.|1 5 3 3 2 6
Ones and fives|A single 1 is worth 100 points and a single 5 is worth 50. Nothing else scores alone.|*1 / [100] / *5 / [50]
Three of a kind|Three equal dice from one roll score 100 times their number. Three 4s make 400. Three 1s are special and make 1,000.|*4 *4 *4 / [400] / *1 *1 *1 / [1,000]
More of a kind|Each extra die of that kind doubles the points. Four 2s make 400, five make 800, six make 1,600.|2 2 2 *2 / [200 × 2 = 400]
Big ones|A straight from 1 to 6 or three pairs scores 1,500.|1 2 3 4 5 6 / [1,500] / 2 2 4 4 6 6 / [1,500]
Your turn|You must set aside at least one scoring die after every roll. Tap a die that scores here.|You rolled: !5 2 3 6 4 2|The 5 is worth 50. Nothing else in this roll scores.
Roll the rest|You set aside the 5. Now either bank your points or roll the other five dice to add more.|Set aside: *5 / Roll again: ? ? ? ? ?
Farkle|If a roll has no scoring dice at all, that is a farkle. You lose every point from this turn and the dice pass on.|Set aside: 1 5 / You rolled: 2 3 4 6 / [This turn: 0]
Hot dice|If all six dice have scored, pick them all up and keep rolling with all six. Your points for the turn carry on.|1 1 5 3 3 3 / [All six score: roll six more]
How many dice?|The more dice you roll, the safer you are. With six dice you farkle about 2 times in 100. With one die it is 67 times in 100.|Safe: ? ? ? ? ? ? / Risky: ?
A good habit|With one or two dice left and 300 points or more, bank them. And you do not have to keep every scoring die: leaving a lone 5 in the cup gives you more dice to roll.|Keep: *1 / Roll again: 5 2 3 6 4
`,
  202: `
The goal|You fill a score sheet with twelve boxes, one box per turn. Each box wants a certain mix of dice. Highest total wins.|3 3 3 5 5
Your turn|Roll five dice. Keep the ones you like and roll the others again. You get three rolls in all, but you may stop sooner.|Keep: *6 *6 / Roll again: 2 3 5
Fill one box|After your last roll you must write a score in one empty box. Each box can be used only once.|6 6 6 2 6 / [Sixes: 24]
Ones to sixes|Six of the boxes are for single numbers. In Fours, only the 4s count, and you add them up.|*4 *4 *4 1 6 / [Fours: 12]
Full house|Three of one number and two of another. You score all five dice added up.|3 3 3 5 5 / [3 + 3 + 3 + 5 + 5 = 19]
Four of a kind|Four equal dice score those four. The fifth die adds nothing.|*5 *5 *5 *5 2 / [20]
The straights|A little straight is 1 to 5. A big straight is 2 to 6. Each is worth 30.|1 2 3 4 5 / [Little: 30] / 2 3 4 5 6 / [Big: 30]
Choice and Yacht|Choice takes any five dice and adds them up. A yacht is five of a kind, worth 50.|6 5 6 4 5 / [Choice: 26] / 2 2 2 2 2 / [Yacht: 50]
What to keep|You want a big straight. Tap the die to roll again.|!2 3 4 5 !2|Keep 2, 3, 4 and 5. Now you need a 6, or a 1 for the little straight.
Bad rolls|If nothing fits, you still have to fill a box, even with zero. Choose one that costs little.|1 1 3 4 6 / [Ones: 2 is a small price]
A good habit|Go for sixes and fives in the number boxes, and save Choice for a turn that goes wrong. Do not spend it early.|Good for Sixes: 6 6 6 / [Save Choice for later]
`,
  203: `
The goal|Nine numbered flaps stand open. Close as many as you can. What is left open at the end counts against you, so the lowest score wins.|f1 f2 f3 f4 f5 f6 f7 f8 f9
Roll and add|Roll two dice and add them. Here you have 9.|4 5 / [4 + 5 = 9]
Close flaps|Now close open flaps that add up to your total. For 9 you could close just the 9, or 4 and 5, or 2 and 7, or even 2, 3 and 4.|x1 x2 x3 f4 f5 f6 f7 f8 *f9
Try it|You rolled an 8, and these flaps are open. Tap the one that finishes the 8 together with the 3.|f2 f3 !f5 f7 f9|3 + 5 = 8. Both close.
Keep going|Roll again and again. Closed flaps stay closed. Your turn ends when no open flaps add up to your roll.|You rolled: 6 6 / x1 f2 f3 x4 x5 f6 x7 x8 x9 / [2 + 3 + 6 = 11. No 12, so you stop]
Your score|Add up the flaps that are still open. That is your score, and low is good.|f2 f3 f6 / [11]
Shut the box|Close all nine and you have shut the box. Nothing beats that.|x1 x2 x3 x4 x5 x6 x7 x8 x9 / [0: perfect]
One die|When 7, 8 and 9 are all closed, you may roll just one die. That is a good idea when only small numbers are left.|x1 f2 f3 x4 x5 x6 x7 x8 x9 / Roll: ?
High ones first|You rolled 7. You could close the 7, or 3 and 4, or 1, 2 and 4. Tap the best flap to close.|f1 f2 f3 f4 !f7|One big flap goes and four small ones stay. Small flaps can be combined in many ways later.
A good habit|Close the fewest, biggest flaps you can. The 7, 8 and 9 are hard to get rid of, so take the chance when it comes.|First: f9 f8 f7 / Later: f1 f2 f3
`,
  204: `
The goal|You need a ship, a captain and a crew before you can carry cargo. Five rounds, and the most cargo wins.|6 5 4 / Cargo: 3 6
Three rolls|You roll five dice, up to three times each round.|? ? ? ? ?
First the ship|You need a 6. That is your ship. Set it aside as soon as you have one.|You rolled: *6 2 3 1 1
Then the captain|Next you need a 5. It only counts once you have the ship.|Aboard: 6 / You rolled: *5 2 2 4
Then the crew|Last comes a 4. If a 6, a 5 and a 4 come up in the same roll, you may take all three at once.|You rolled: *6 *5 *4 2 3
The order matters|You have no ship yet. Tap the only die you may keep.|You rolled: 5 4 !6 1 2|The 6 is your ship. And look: the 5 and 4 came in the same roll, so they can follow it aboard right away.
No ship, no captain|A 5 without a 6 is worth nothing. It goes back in the cup and is rolled again.|You rolled: 5 5 4 2 3 / [No 6: roll all five again]
Cargo|With all three aboard, the other two dice are your cargo. Add them up. That is your score for the round.|Aboard: 6 5 4 / Cargo: *5 *3 / [8 points]
Better cargo?|If you have rolls left you may roll both cargo dice again, but you have to take what you get.|Cargo: 1 2 / [3 is low, so roll again]
A good habit|Two dice add up to 7 on average. With 7 or more, keep it. With less, roll again if you can.|Keep: 4 3 / Roll again: 2 3
`,
  205: `
The goal|Eleven short rounds, and each has its own target. Whoever scores the most points wins.|1 1 / 1 2 / [Targets: 2, then 3, and so on up to 12]
A round|In the first round everyone aims for 2. In the next it is 3, then 4. The last target is 12.|Round one: *1 *1 / [2]
Your roll|You roll two dice once and add them up. Your rival does the same.|You: 3 4 / [7] / Rival: 6 2 / [8]
Scoring|Hit the target exactly and you score that many points. Anything else scores nothing. In the 8 round, a total of 8 is worth 8.|Target 8: 5 3 / [8 points]
Try it|The target is 6. Tap the die that would complete it.|You have: 4 / Second die: 5 !2 6 1|4 + 2 = 6. Six points for you.
Why 7 is common|Two dice make 7 in six different ways out of 36. That is more than any other number.|1 6 / 2 5 / 3 4 / [and each the other way round]
Why 2 and 12 are rare|There is only one way to roll a 2 and only one way to roll a 12. That is why it is a thrill when they come.|1 1 / 6 6 / [1 time in 36 each]
All luck|You make no decisions here, so nobody can play it badly. It is a lovely way to get a feel for what two dice do.|3 5
A good habit|Say the chance out loud before you roll. You will soon know by heart that 6, 7 and 8 come up almost half the time.|2 4 / 3 4 / 4 4 / [6, 7 or 8: 16 times in 36]
`,
  206: `
The goal|Everyone hides their dice and makes claims about all of them together. Be the last player with dice left.|Ana: ? ? ? ? ? / Ben: ? ? ? ? ? / You: 2 3 3 5 6
Shake and peek|All three of you roll five dice under a cup. You look at yours. Nobody else can see them.|You: 1 3 3 4 6
A bid|A bid is a guess about all the dice on the table. "Four threes" means: under all the cups together there are at least four threes.|Bid: *3 / [Four of these]
Ones are wild|A 1 counts as any number you like. So this hand holds three 3s, not two.|You: *1 *3 *3 4 6 / [Three 3s]
Going higher|The next player has to bid higher: more dice, or the same number of dice with a higher face. After four 3s you can say four 5s or five 2s.|Last bid: 3 / [Four] / Higher: 5 / [Four]
Which is higher?|The last bid was five 4s. You also want to say five. Tap a face you may bid.|3 4 !6 2|Five 6s beats five 4s. With the same count, the face has to go up.
Challenge|If you do not believe the last bid, challenge it. All cups come up and everyone counts.|Bid: 5 / [Five] / Cups up: *5 *1 3 2 6 *5 4 4 2 3 / [Only three: it was a lie]
Who loses a die|If there are fewer than the bid said, the bidder loses a die. If the bid was true, the challenger does. Lose all your dice and you are out.|? ? ? ? / [One gone]
What is likely?|A given number or a wild 1 comes up on one die in three. With ten hidden dice, expect three or four to help you.|Hidden: ? ? ? ? ? ? ? ? ? ?
Try it|Nine dice are hidden and you hold these. Tap the face where a high bid is safest.|You: !5 !5 !5 1 2|You have four 5s with the wild 1. Add about three from the others, and a bid of six is fair.
A good habit|Tell the truth most of the time, and bluff now and then. If nobody ever catches you lying, you are not lying enough.|You: 4 4 1 2 6 / [Say five 4s and look relaxed]
`,
  207: `
The goal|Make a better poker hand than your rival with five dice. Win three hands and you win the game.|A A A K K
The faces|Poker dice have letters instead of dots. The 9 is the lowest, then 10, jack, queen, king, and the ace is the highest.|9 10 J Q K A
No such dice?|Ordinary dice work too. Call the 6 an ace, the 5 a king, the 4 a queen, the 3 a jack, the 2 a ten and the 1 a nine.|Ace: A / King: K / Nine: 9
Three rolls|Roll all five. Keep the dice you like and roll the others, up to three rolls in all. You may stop sooner.|Keep: *K *K / Roll again: 9 10 J
Alike is good|A pair is two alike. Better is two pairs, and better still three of a kind.|Pair: *Q *Q 9 J A / Two pairs: *Q *Q *9 *9 A / Three: *Q *Q *Q 9 A
The big hands|A straight is five in a row. A full house is three and two. Above that come four of a kind and five of a kind.|Straight: 9 10 J Q K / Full house: A A A 9 9 / Four: J J J J 10
Which one goes?|You have three kings. Tap a die you should roll again.|K K K !9 !J|Keep the three kings and roll both others. A fourth king, or a pair for a full house, would be lovely.
Equal hands|If both of you have the same kind of hand, the higher faces win. Two aces beat two kings.|You: *A *A 9 10 J / Rival: K K Q J 10
Going second|The loser of a hand starts the next one. If you roll second you know what you have to beat, so stop as soon as you are ahead.|Rival: 10 10 9 J K / You: *Q *Q 9 10 A / [You are ahead: stand]
A good habit|Keep what is alike and roll the rest. Chasing a straight with three dice missing almost never works.|Keep: *J *J / Roll again: 9 10 Q
`,
  208: `
The goal|Fill a score sheet with ten boxes, one each turn. The highest total wins. If you know Yacht, you are halfway there.|5 5 5 5 5
Your turn|Roll five dice. Keep the ones you like and roll the others, up to three rolls. Then you have to fill one box.|Keep: *4 *4 / Roll again: 1 2 6
Ones to sixes|Six boxes are for single numbers. Add up the dice with that number.|*6 *6 *6 2 3 / [Sixes: 18]
Straight|Five in a row, from 1 to 5 or from 2 to 6. It is worth 20.|1 2 3 4 5 / [20]
Full house|Three of one number and two of another. It is worth 30, whatever the numbers are.|2 2 2 1 1 / [30]
Poker|Four alike are called poker. They are worth 40.|*3 *3 *3 *3 6 / [40]
Generala|Five alike is a generala. It is worth 50, and it is rare.|4 4 4 4 4 / [50]
Served|Get a straight, a full house or poker in your very first roll and it is served. That is 5 points more. A served generala wins the whole game at once.|First roll: 2 3 4 5 6 / [Straight: 20 + 5]
Try it|You have rolled once and want poker. Tap a die you should roll again.|6 6 6 !2 !4|Keep the three sixes and roll both others. You need just one more six.
Bad turns|If nothing fits, you still have to fill a box, even with a zero. Choose one that costs you little.|1 3 4 4 6 / [Ones: 1 is a small price]
A good habit|Poker and the full house are worth far more than most number boxes. With three alike, go for them while those boxes are open.|Keep: *2 *2 *2 / [30 or 40 points, not 6]
`,
  209: `
The goal|Six rounds, and each has its own number. Win more rounds than your rival.|Round 1: 1 1 1 / Round 2: 2 2 2
Three dice|You roll three dice at once.|? ? ?
Your number|In round one you want ones, in round two twos, and so on up to six. Each die with that number is a point.|Round 4: *4 2 *4 / [2 points]
Keep going|As long as you score, you roll again. When a roll gives you nothing, the dice go to your rival.|Round 4: 1 3 6 / [Nothing: pass the dice]
Bunco!|All three dice show the number of the round. That is a bunco and worth 21 points. At a party you have to shout it.|Round 4: *4 *4 *4 / [Bunco! 21 points]
Three others|Three alike of some other number are worth 5 points.|Round 4: 2 2 2 / [5 points]
Try it|It is round five. Tap a die that scores.|!5 3 !5|Each five is one point, so this roll is worth two.
Winning a round|The first to reach ten takes the round. So a bunco wins it at once.|[You: 10. Rival: 7. The round is yours]
How it is really played|Bunco is a party game for twelve people at three tables, with partners and prizes. Their rounds go to 21.|3 3 3
A good habit|There is nothing to decide here, so enjoy the noise. About four rolls in ten have at least one of your number.|6 *2 5
`,
  210: `
The goal|Roll low. Five dice, and the lowest total wins. But threes are special.|1 3 3 1 3
Threes are free|A three counts as zero. Every other die counts its own number.|*3 *3 1 2 5 / [0 + 0 + 1 + 2 + 5 = 8]
Roll and keep|Roll all five. Then set aside at least one. You cannot change it any more.|Set aside: *3 / Roll again: 2 5 6 4
Again and again|Roll what is left and set aside at least one again. Go on until all five are down.|Set aside: 3 3 / Roll again: ? ? ?
Try it|Tap the best die to keep.|5 !3 2 6 4|The three costs you nothing. Keep it and roll the other four.
No three?|You still have to keep one. Take the cheapest.|4 *1 5 6 / [1 point]
How many to keep?|Keep every three. Roll everything else again, even a one, because each new roll is another chance for a three.|Keep: *3 *3 / Roll again: 1 6 5
The last die|The last die has to be taken as it comes. On average it costs three.|Set aside: 3 3 1 3 / Last one: ?
Five rounds|Your totals are added up. After five rounds the lower sum wins.|[You: 31. Rival: 36. You win]
A good habit|No three in the roll? Then keep only the cheapest die, never two. The more dice you still roll, the better your chances.|Keep: *1 / Roll again: 1 2 5 6
`,
  211: `
The goal|Roll three dice and get a better result than your rival. Win five rounds.|4 5 6
The best roll|4-5-6 beats everything. The game is often called by that name.|*4 *5 *6 / [The best]
Three alike|Next come three of a kind. Three sixes are the highest and three ones the lowest.|6 6 6 / 2 2 2
A point|With a pair, the third die is your point. Here the pair is two twos, so the point is 5.|2 2 *5 / [Point 5]
Read it|Tap the die that is the point.|4 4 !6|The fours are a pair, so the six is your point. That is the best point there is.
The worst roll|1-2-3 loses to everything.|1 2 3 / [The worst]
Nothing?|If a roll has no pair and is none of these, it does not count. Roll again until you get something.|2 4 6 / [Roll again]
Who wins?|Compare the two results. A point of 5 beats a point of 3, and any three of a kind beats any point.|You: 1 1 *5 / Rival: 6 6 *3
A tie|If both are equal, nobody scores and you play the next round.|You: 2 2 *4 / Rival: 5 5 *4
A good habit|Look at the odd die, not at the pair. Two sixes with a one is a point of just 1.|6 6 *1 / [Point 1]
`,
  212: `
The goal|Three rolls, and the highest die stays each time. The higher total wins the round. Win three rounds.|6 5 4 / [15]
First roll|Roll three dice. The highest one stays on the table.|*6 2 3
Second roll|Roll the other two. Again the higher one stays.|Stays: 6 / You rolled: 1 *4
Third roll|Roll the last die. It counts whatever it is.|Stays: 6 4 / You rolled: *3
Add them up|The three dice together are your total.|6 4 3 / [13]
Try it|This is your first roll. Tap the die that stays.|2 !5 1|The five is the highest, so it stays.
Two alike|If the highest number comes twice, only one of them stays. You roll the other again.|*6 6 2
Winning|The higher total wins the round. If both are equal, nobody gets it.|You: 6 4 3 / [13] / Rival: 5 4 2 / [11]
All luck|You never have to choose here. That makes it a good first dice game for children, and good practice in adding.|? ? ?
A good habit|The first die is nearly always high, because you pick the best of three. On average a total is about 13.|5 5 3 / [13]
`,
  213: `
The goal|Do not be the lowest. The lowest roll of each round loses a life, and the last player with lives wins.|You: 5 3 / Ana: 6 1 / Ben: 3 2
Read your roll|Two dice make a number. The higher die goes first, so a 3 and a 5 are fifty-three.|5 3 / [53]
Doubles|Doubles beat every ordinary number. Double six is the best of them.|6 6 / 2 2 / [Both beat 65]
Mexico|A 2 and a 1 are Mexico, and nothing beats that. If somebody rolls it, the loser of the round pays two lives.|*2 *1 / [Mexico!]
From bottom to top|The worst roll is 31, then 32, then 41. The best ordinary one is 65. Then come the doubles, and then Mexico.|3 1 / 6 5 / 1 1 / 2 1
Three tries|The first player may roll up to three times. But you have to take your last roll, even if the one before was better.|First: 6 1 / Second: 4 2 / [42 counts now]
The others follow|Nobody may use more rolls than the first player did. Stop after one, and everyone else gets only one.|You: 6 4 / [One roll is enough] / Ana: ? ? / Ben: ? ?
Try it|Four players rolled these numbers. Tap the one that loses the round.|f41 !f32 f65 f11|32 is the lowest. Do not be fooled by 11: it is a double, so it beats even 65.
Safe already|If somebody before you is lower, you are safe. Do not roll again.|Ana: 4 1 / You: *5 *2 / [Stay]
Both the lowest|If two players share the lowest roll, both lose a life.|Ana: 4 2 / Ben: 4 2 / You: 6 1
A good habit|If you go first and have 61 or better, stop right away. Half of all rolls are lower, and the others get just one try.|*6 *1 / [Stay]
`,
})
Object.assign(quizzes, {
  200: [
    'You have 18 points in your pile and roll a 1. What now?',
    'You lose the 18 and your turn',
    'You bank 18 and your turn ends',
    'Points are safe only after you hold.',
    '6 6 6 1',
  ],
  201: [
    'You roll 2, 2, 2, 5, 3 and 6. What can you score?',
    '250',
    '220',
    'Three 2s make 200 and the single 5 adds 50.',
    '2 2 2 5 3 6',
  ],
  202: [
    'You have 4, 4, 4, 4 and 1. What does Four of a kind score?',
    '16',
    '17',
    'Only the four equal dice count: 4 × 4 = 16.',
    '4 4 4 4 1',
  ],
  203: [
    'You roll 9 and these flaps are open. Which should you close?',
    'The 9',
    'The 4 and the 5',
    'High flaps are hard to close later. Small ones can be combined in many ways.',
    'f1 f4 f5 f9',
  ],
  204: [
    'You have a 6 aboard and roll 4, 4, 2, 1. What can you keep?',
    'Nothing yet',
    'A 4 for the crew',
    'The captain comes first. Without a 5, the 4s have to wait.',
    'Aboard: 6 / You rolled: 4 4 2 1',
  ],
  205: [
    'Which target is hit most often with two dice?',
    '7',
    '12',
    'Seven can be made in six ways. Twelve needs a double six.',
    '3 4',
  ],
  206: [
    'Someone bid three 6s. There are two 6s and one 1. Is the bid true?',
    'Yes',
    'No',
    'The 1 is wild, so it counts as a 6. Two and one make three.',
    '6 6 1 3 4',
  ],
  207: [
    'Which hand is better?',
    'Three jacks',
    'Two aces and two kings',
    'Three of a kind beats two pairs, whatever the faces are.',
    'First: J J J 9 10 / Second: A A K K 9',
  ],
  208: [
    'Your very first roll is 2, 2, 2, 5, 5. What is it worth?',
    '35 points',
    '30 points',
    'A full house is 30, and it was served, so you get 5 more.',
    '2 2 2 5 5',
  ],
  209: [
    'It is round three and you roll three sixes. What do you get?',
    '5 points',
    '21 points',
    'Only three threes would be a bunco in this round. Three of another number are worth 5.',
    '6 6 6',
  ],
  210: [
    'What do these five dice add up to?',
    '6 points',
    '15 points',
    'The threes count nothing. 1 + 1 + 4 = 6.',
    '3 3 1 1 4',
  ],
  211: [
    'You roll 3, 3 and 2. What do you have?',
    'A point of 2',
    'A point of 3',
    'The pair does not count. The third die is your point.',
    '3 3 2',
  ],
  212: [
    'Your second roll is two fives. What stays?',
    'One five',
    'Both fives',
    'One die stays after each roll. The other five is rolled again.',
    'Stays: 6 / You rolled: 5 5',
  ],
  213: [
    'Which roll is higher?',
    'Double one',
    'Six and five',
    'All doubles beat all ordinary numbers, even 65.',
    'First: 1 1 / Second: 6 5',
  ],
})
Object.assign(sets.dice, {
  basics: `
Meet the die|This is a die. Two or more are called dice. It is a cube with six sides, and each side shows a number from one to six as dots.|*1 2 3 4 5 6
Reading it|Only the side facing up counts. The dots are called pips.|Up: *5 / [You rolled a five]
Try reading one|Tap the four.|2 !4 5 6|Four pips, one in each corner.
A small secret|Opposite sides always add up to seven. If a 6 is on top, a 1 is hiding underneath.|Top: 6 / Bottom: 1 / [6 + 1 = 7]
Every side is fair|Each number is equally likely on every roll. The die does not remember. Three 6s in a row do not make another 6 less likely.|6 6 6 / Next: ?
Two dice together|With two dice you usually add them. Middle totals such as 7 come up a lot. Very low and very high totals are rare.|Common: 3 4 / Rare: 6 6
Words you will hear|A throw or roll is one toss. A turn may have several rolls. To set aside means to keep a die and not roll it again. To bank means to make your points safe.|Set aside: *5 *5 / Roll again: ? ? ?
Tip: roll well|At home, shake the dice in your hands or a cup and let them tumble onto something soft, like a towel. If a die lands tilted or falls off the table, roll that one again.|? ? ?
Tip: use your own dice|Have real dice at home? Switch to “My own dice” under any dice game. Press Roll, throw your dice and tap what they show.|*6 *3
Tip: know your chances|One particular number comes up on one die 1 time in 6. With two dice, at least one shows it about 1 time in 3. With four dice, it is a bit better than half the time.|One die: ? / [17 in 100] / Four dice: ? ? ? ? / [52 in 100]
Tip: decide first|Choose when you will stop before you start rolling. It is much easier to be sensible before the good luck begins.|6 5 4 6 / [Plan: stop at 20]
About these dice|The dice here use your device's secure random numbers. Nobody can predict them, and your rival rolls with the very same dice as you.|3 6
`,
  piece: (name, tap, look) => {
    if ('fx'.includes(name[0])) {
      const open = name[0] === 'f'
      return open
        ? `<${tap ? 'button' : 'span'} class="flap ${look}" ${tap ? `onclick="${tap}"` : ''} aria-label="Number ${name.slice(1)}">${name.slice(1)}</${tap ? 'button' : 'span'}>`
        : `<span class="flap down" aria-label="${name.slice(1)} closed"></span>`
    }
    const royal = { 9: 1, 10: 2, J: 3, Q: 4, K: 5, A: 6 }[name]
    if (royal) return die(royal, 'royal ' + look, tap)
    if (!/^[1-6?]$/.test(name)) throw Error('Unknown die ' + name)
    return die(+name || 0, look, tap)
  },
})
