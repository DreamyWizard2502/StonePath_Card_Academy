// Dice lessons for someone who has never rolled for points. app/learn.js explains the format.
// 1 to 6 are dice, ? is a die under a cup, f7 is an open flap and x7 a closed one.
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
Tip: know your chances|One particular number comes up on one die 1 time in 6. With two dice, at least one shows it about 1 time in 3. With four dice, it is a bit better than half the time.|One die: ? / [17 in 100] / Four dice: ? ? ? ? / [52 in 100]
Tip: decide first|Choose when you will stop before you start rolling. It is much easier to be sensible before the good luck begins.|6 5 4 6 / [Plan: stop at 20]
About these dice|The dice here use your device's secure random numbers. Nobody can predict them, and your rival rolls with the very same dice as you.|3 6
`,
  piece: (name, tap, look) => {
    if ('fx'.includes(name[0])) {
      const open = name[0] === 'f'
      return open
        ? `<${tap ? 'button' : 'span'} class="flap ${look}" ${tap ? `onclick="${tap}"` : ''} aria-label="Number ${name[1]}">${name[1]}</${tap ? 'button' : 'span'}>`
        : `<span class="flap down" aria-label="${name[1]} closed"></span>`
    }
    if (!/^[1-6?]$/.test(name)) throw Error('Unknown die ' + name)
    return die(+name || 0, look, tap)
  },
})
