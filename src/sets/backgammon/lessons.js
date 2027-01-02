// Backgammon lessons for someone who has never opened the board. app/learn.js explains the format.
// "board w24x2 b6x5 d3 d1 *8 !5" puts two of your checkers on 24, five rival ones on 6 and shows
// the dice 3 and 1. w26 waits beside the board. Point 25 is your bar and 0 is off the board. All points are your numbers.
const bgStart = 'w24x2 w13x5 w8x3 w6x5 b1x2 b12x5 b17x3 b19x5'
Object.assign(lessons, {
  300: `
The goal|Backgammon is a race. Bring all fifteen of your checkers home and then take them off the board, before your rival does the same.|board ${bgStart}
Your way home|The cream checkers are yours. They travel from the far top corner, point 24, along the top, then back along the bottom to point 1 in the lower right. The red ones go the other way. The numbers on the frame count how far you still have to go.|board w24x2 *24 *13 *12 *1
Your home|Points 1 to 6, at the lower right, are your home board. Every checker has to get there first. Then you may take them off.|board w6x2 w5x2 w4x2 *1 *2 *3 *4 *5 *6
Moving|Roll two dice. Each die moves one checker that many points. With a 3 and a 1 you can move one checker 3 and another 1, or one checker both.|board w8x3 w6x5 d3 d1 *5
Try it|You rolled 3 and 1. You already moved a checker from 8 to 5. Tap the point where a checker from 6 lands with the 1.|board w8x2 w6x5 w5 d1 !5|6 minus 1 is 5. Now you have two there, side by side, and that is a very good thing. Read on.
Two are safe|A point with two or more checkers belongs to you. Your rival may not land there. A checker all alone is called a blot, and it is in danger.|board w8x3 w5x2 w10 b12x2 *10
Hitting|Land on a single enemy checker and you hit it. It goes to the bar in the middle and has to start all over again.|board w8x2 b4 d4 *4
Tap the hit|You rolled a 5. Tap the point where you can hit.|board w13x3 b8 b10x2 d5 !8|13 minus 5 is 8. The two on 10 are safe together, but the one on 8 is not.
On the bar|If you get hit, your checker waits on the bar. You must bring it in before you do anything else. A 3 enters on point 22, a 5 on point 20, always counted from the far end.|board w25 w13x3 b22 b19x2 d3 d5 *22 *20
Closed doors|You cannot enter on a point your rival holds with two or more. If every number you roll is closed, you lose your turn. That is why it pays to hold points in your home.|board w25 b19x2 b20x2 b21x2 b22x2 d6 d4
Doubles|Roll the same number twice and you move it four times. Two 3s means four moves of 3.|board w13x4 d3 d3 *10 *7
Bearing off|Once all your checkers are home, take them off. A 6 takes one from point 6, a 4 from point 4. If a number is higher than your highest checker, take that one instead.|board w4x2 w3x2 w1 d6 d4 *4
You must play|Use both dice if there is any way to do it. If only one of them can be played, play the higher one.|board w6x2 w4 d2 d1
A good habit|Before you leave a blot, count how far away the nearest enemy is. Six or less can hit with one die, so more than six is much safer.|board w14 w8x3 b1x2 b6 *14
`,
  301: `
The goal|This is backgammon with only three checkers each. Bring all three home and take them off first. A game takes a few minutes.|board w24 w23 w22 b1 b2 b3
The start|Your three checkers stand on points 24, 23 and 22, at the very back. All of them are alone, so all of them are in danger.|board w24 w23 w22 b1 b2 b3 *24 *23 *22
Moving|Roll two dice and move toward point 1. Each die moves one checker, or one checker can use both. A double is played four times.|board w24 w23 w22 d6 d5
Hitting is everything|Land on a lone enemy checker and it goes to the bar. With three checkers each, losing that much ground is often decisive.|board w12 w23 b8 b2 b3 d4 *8
Try a hit|You rolled a 6. Tap the point where you hit.|board w20 w15 w3 b9 b5x2 d6 !9|15 minus 6 is 9. Your rival has to start that checker again.
From the bar|A checker on the bar comes back in on points 24 to 19. You have to enter before anything else can move.|board w25 w10 w4 d2 *23
Stay apart or together|Two of your checkers on one point are safe. If you cannot make a pair, keep more than six points away from the enemy.|board w9x2 w3 b16 *9
Racing|When both sides have passed each other, nobody can hit any more. Then it is only a race, so waste nothing and get home.|board w8 w5 w3 b17 b20 b22
Taking off|When all three are home, take them off with exact numbers, or with a bigger number if nothing stands further back.|board w5 w2 w1 d6 d1 *5 *1
A good habit|Hit almost every time you can. In the full game you sometimes hold back, but here a hit is nearly always right.|board w14 b10 d4 *10
`,
  302: `
The goal|This is backgammon with a trickier start. Same rules, same race: all your checkers home, then all of them off.|board w24x2 w23x2 w13x4 w8x3 w6x4 b1x2 b2x2 b12x4 b17x3 b19x4
What is different|You have four checkers far behind instead of two: a pair on 24 and a pair on 23. One comes from the 13 point and one from the 6 point.|board w24x2 w23x2 w13x4 w8x3 w6x4 *24 *23
Moving|Roll two dice, move toward point 1. A double counts four times. Land anywhere that is not held by two or more enemies.|board w13x4 w8x3 d4 d2 *9 *11
Two together|A pair is safe and blocks the enemy. A lone checker can be hit and sent to the bar.|board w9x2 w11 b1x2 *9 *11
Make a wall|Several of your points in a row are hard to pass. Six in a row cannot be passed at all. Tap the point that adds to this wall.|board w8x3 w7x2 w6x2 w5 b2x2 d3 !5|8 minus 3 is 5. Now you hold 5, 6, 7 and 8, four in a row.
Holding their ground|Your back checkers are not only a burden. Two together deep in enemy land are a safe place to enter, and they threaten anything that lands nearby.|board w23x2 w24x2 b17x2 b19x4 b20 *23
Bring them out|Four checkers behind are a lot. Look for chances to move them up together to 21 or 20 before the enemy closes the way.|board w21x2 w24x2 b19x3 b17x3 *21
Bearing off|When all fifteen are home, start taking them off. A die takes a checker from its own point, or from your highest point if the number is bigger.|board w6x3 w5x4 w4x3 w3x3 w2x2 d6 d3 *6 *3
A good habit|Do not run with just one of the back checkers. It leaves the other alone, and both can be attacked. Move in pairs when you can.|board w24x2 w22x2 b19x4 *22
`,
  303: `
The goal|Plakoto is a Greek race game. Bring all fifteen checkers home and take them off first. The big twist: nothing is ever hit.|board w24x15 b1x15
The start|All your checkers begin on point 24. Your rival's all begin on point 1. You move toward 1 and they move toward 24.|board w24x15 b1x15 *24
Moving|Roll two dice. Each die moves one checker, or one checker both. A double is played four times. It works just as in backgammon.|board w24x14 w19 b1x15 d5 d3 *16 *21
Pinning|Land on a single enemy checker and you do not hit it. You sit on top of it. It is pinned and cannot move until you leave.|board w20x3 b14 w14 *14
Your point now|A pinned checker cannot help its side. The point is yours, and enemy checkers may not land there. You may stack more of your own on top.|board b14 w14x3 *14
Try a pin|You rolled a 4. Tap the point where you can pin an enemy checker.|board w20 w16x2 b12 b10x2 d4 !12|16 minus 4 is 12. That checker is stuck now.
Two are safe|You cannot land on two or more enemy checkers, and they cannot land on two of yours. So move in pairs, especially early on.|board w18x2 b11x2 *18
Worst place|The worst place to be pinned is near your own start. The checker still has the whole way to go. Never leave one alone there if a rival can reach it.|board w22 b18x2 b22 w24x8 *22
When to let go|A pin blocks your checker as well. Hold it while it hurts them more than you, and leave when you need that checker to get home.|board b12 w12 w6x5 w5x4 w3x5 *12
Taking off|Once every checker is home, take them off with the dice. If one of yours is pinned, you have to wait until it is free.|board w6x4 w5x5 w3x3 w2x3 d5 d2 *5 *2
A good habit|At the start, move two checkers to the same point with a double, or keep single ones out of reach. Then look for enemy checkers left alone in their first six points.|board w24x9 w18x2 b3 b1x12 *3
`,
  304: `
The goal|Fevga is a Greek race. Bring all fifteen checkers home and take them off before your rival does. Nobody gets hit, but you can stand in the way.|board w24x15 b12x15
The start|All your checkers begin on point 24. Your rival's begin in the opposite corner, on your point 12.|board w24x15 b12x15 *24 *12
Same way round|Both of you travel in the same direction. You go along the top, then along the bottom to point 1. Your rival goes along the bottom first and then along the top.|board w24x14 w17 b12x14 b5 *17 *5
One is enough|A single checker holds its point. Nobody else may land there. So there is no hitting, and a checker alone is never in danger.|board w24x13 w18 w15 b12x14 b8 *18 *15
The runner|At the start you may move only one checker. It has to get past point 12, where your rival began. Until then all the others wait.|board w24x14 w13 b12x15 d4 *9
Send the runner|You rolled a 5. Tap the point where your runner lands.|board w24x14 w16 b12x14 b6 d5 !11|16 minus 5 is 11. That is past the 12, so from now on you may move all your checkers.
Build a wall|Points next to each other are hard to get past. Six in a row cannot be passed at all.|board w24x9 w11 w10 w9 w8 w7 b12x15 *11 *10 *9 *8 *7
Try a wall|You rolled a 4. Tap the point that makes this wall longer.|board w24x9 w11x2 w10 w9 w8x2 b12x14 b3 d4 !7|11 minus 4 is 7. One checker stays on 11, so now you hold five points in a row.
One limit|You may not hold all six points of your first quarter, 24 to 19. Your rival has to come through there.|board w24x8 w23 w22 w21 w20 b12x10 b17 *19
Doubles|Roll the same number twice and you move it four times. In this game that is a big step forward.|board w24x12 w10 w9 w8 b12x15 d5 d5
Taking off|When all your checkers are on points 6 to 1, take them off. A 5 takes one from point 5. If a number is higher than your highest checker, take that one.|board w5x3 w4x4 w2x3 b18x6 b15x5 d5 d2 *5 *2
A good habit|Get several checkers out early and place them just in front of your rival's pile. Every point you hold there is a number they cannot use.|board w24x10 w11 w9 w8 w7 w6 b12x15 *11 *9 *8
`,
  305: `
The goal|Narde is played from Russia to Iran. Bring all fifteen checkers home and take them off first. Nobody gets hit here.|board w24x15 b12x15
The head|All your checkers begin on point 24. That pile is called the head. Your rival's head is in the opposite corner, on your point 12.|board w24x15 b12x15 *24 *12
Same way round|Both sides move in the same direction. Your way ends at point 1 and your rival's at point 13.|board w24x14 w18 b12x14 b6 *1 *13
One holds a point|A single checker is enough to hold a point. Nobody else may land there.|board w24x13 w19 w17 b12x14 b7 *19 *17
One from the head|Each turn only one checker may leave the head. So with a 6 and a 2 you take one out, and the other number is for a checker already on its way.|board w24x13 w18 w16 b12x15 d6 d2 *24
Try it|You have already taken one from the head this turn. You still have a 4 to play. Tap the point where your checker on 15 lands.|board w24x13 w18 w15 b12x14 b8 d4 !11|15 minus 4 is 11, and it is free.
The first roll|If your very first roll is 3-3, 4-4 or 6-6, you may take two from the head. Otherwise your rival's pile would stop you.|board w24x15 b12x15 d6 d6 *18
Walls|Points in a row stop your rival. Six in a row cannot be jumped.|board w24x8 w11 w10 w9 w8 w7x2 b12x12 b3 *11 *10 *9 *8 *7
Play fair|You may build a wall of six only if at least one rival checker is already past it. You cannot lock up all fifteen.|board w24x8 w11 w10 w9 w8 w7 w6 b12x14 b3 *3
Taking off|When all fifteen are on points 6 to 1, take them off with the dice. Exact numbers come first, and a bigger number takes your highest checker.|board w6x4 w4x3 w3x3 b18x7 b14x3 d6 d3 *6 *3
A good habit|Take one from the head every turn that you can. A tall pile late in the game is a lost game.|board w24x6 w20 w18x2 w15 w11 w9 w8x3 b12x8 b5x3 b2x2 *24
`,
  306: `
The goal|This is how American sailors play backgammon. Bring all fifteen checkers in, take them around the board and off again. First to finish wins.|board w26x15 b26x15
Nothing on the board|All the checkers start beside the board. You bring them in on points 24 to 19. A 1 enters on 24, a 6 on 19.|board w26x15 b26x15 d6 d3 *19 *22
Bring one in|You rolled a 4. Tap the point where a checker comes in.|board w26x12 w24x2 w19 b26x13 b6x2 d4 !21|You count from the far end: 24, 23, 22, 21.
No need to wait|You do not have to bring them all in first. Checkers on the board may move at any time.|board w26x8 w22x3 w16x2 w13x2 b26x10 b3x3 b9x2 d5 *17
Two are safe|As in backgammon, two or more together hold a point. A lone checker can be hit.|board w26x8 w21x2 w15 b26x9 b4x3 b10x3 *21 *15
Hitting|Land on a lone enemy checker and it goes back to the start. A checker that was hit must come in before its side does anything else.|board w26x6 w20x3 w12x2 b8 b26x9 b5x3 d4 *8
The magic roll|A 1 and a 2 are called acey-deucey. You play the 1 and the 2, then any double you like, and then you roll again.|board w26x4 w18x3 w14x4 b26x5 b9x4 d1 d2
Choose well|After a 1 and a 2 you may pick any double. You picked sixes. Tap the point where a checker from 24 lands.|board w24x5 w13x3 w8x4 b1x2 b17x3 b7 d6 !18|24 minus 6 is 18, and it is free. Sixes get your back checkers out of the corner.
If you get stuck|If you cannot play all of it, you lose what is left, and the extra roll too. So choose a double that you can play completely.|board w25 w10x3 b19x2 b20x2 b21x2 d1 d2
Taking off|With all fifteen on points 6 to 1, take them off as in backgammon.|board w6x3 w5x2 w3x4 b22x3 b20x4 d6 d3 *6 *3
What you win|Each checker your rival still has at the end is worth a point. So even when you are behind, get your checkers off.|board b19x3 b20x2 b22x2
A good habit|Bring your checkers in early, and keep two together in the enemy corner. They are a safe place to land for the ones that come later.|board w26x9 w20x2 w21x2 w13x2 b26x9 b6x3 b8x3 *20 *21
`,
  307: `
The goal|Gul Bara is a wild race from Bulgaria and Turkey. Bring fifteen checkers home and take them off first. One lucky double can turn everything around.|board w24x15 b12x15
The start|Your checkers begin on point 24, your rival's in the opposite corner on your point 12. Both of you move the same way round.|board w24x15 b12x15 *24 *12
Nobody gets hit|One checker holds a point, and nobody else may land there. So you block, but you never hit.|board w24x12 w18 w16 w10 b12x13 b7 b3 *18 *16 *10
Moving|Roll two dice and move one checker for each, or one checker for both. You may take as many from the start as you like.|board w24x15 b12x15 d5 d2 *19 *22
Try it|You rolled a 6. Your rival stands on 18, so the checkers on 24 cannot use it. Tap the point where the one on 15 lands.|board w24x12 w15x3 b12x11 b18x2 b10x2 d6 !9|15 minus 6 is 9, and it is free. A single enemy checker on 18 was enough to stop the others.
Your first three turns|Doubles are ordinary at first. In your first three turns a 2-2 is just four moves of 2.|board w24x13 w20x2 b12x15 d2 d2 *18
Then it gets crazy|After three turns a double brings all the higher ones with it. Roll 4-4 and you play four 4s, then four 5s, then four 6s.|board w24x6 w19x4 w15x3 w10x2 b12x6 b6x4 b2x5 d4 d4
Until you are stuck|The chain ends as soon as you cannot play a number. What is left is lost.|board w24x6 w18x4 b12x5 b17 b11 b9 d5 d5
Low is high|A double one is the best roll of all. It brings every double from one to six.|board w24x9 w17x3 w14x3 b12x9 b5x6 d1 d1
Block the chain|Spread your checkers over many points. Each of them may stop one of your rival's doubles.|board w24x5 w11 w10 w8 w7 w6 w4 w3 b12x12 b2x3 *11 *10 *8 *7 *6
Taking off|With all fifteen on points 6 to 1, take them off. A chain of doubles can clear your board in one turn.|board w6x4 w5x4 w4x4 w3x3 b18x5 b15x6 d4 d4 *4
A good habit|Keep some open points six steps apart. Then you can still play the sixes at the end of a chain.|board w24x3 w18x3 w10x3 w4x3 b13 b7x2 *18 *10 *4
`,
})
Object.assign(quizzes, {
  300: [
    'Your rival has two checkers on a point. Can you land there?',
    'No, it is closed',
    'Yes, and you hit both',
    'Two or more together are safe. Only a lone checker can be hit.',
    'board w13x2 b8x2 d5',
  ],
  301: [
    'You have a checker on the bar and roll 4 and 2. What comes first?',
    'Bringing it in',
    'Moving any checker',
    'The bar always comes first. Here it can enter on 21 or 23.',
    'board w25 w9 w5 d4 d2',
  ],
  302: [
    'How many of your points in a row can no enemy pass?',
    'Six',
    'Three',
    'The highest number on a die is 6, so a wall of six cannot be jumped.',
    'board w9x2 w8x2 w7x2 w6x2 w5x2 w4x2 b2x2',
  ],
  303: [
    'You land on a lone enemy checker in Plakoto. What happens to it?',
    'It is pinned and stays',
    'It goes to the bar',
    'Plakoto has no hitting. The checker waits underneath until you move away.',
    'board b14 w14',
  ],
  304: [
    'Your runner is on point 14. May you move a checker from 24?',
    'Not yet',
    'Yes, any time',
    'The runner has to get past point 12 first. Until then all the others wait.',
    'board w24x14 w14 b12x15 d6 d1',
  ],
  305: [
    'You roll 5 and 3 and take one from the head with the 5. Who plays the 3?',
    'A checker that is already out',
    'Another one from the head',
    'Only one checker may leave the head each turn.',
    'board w24x13 w20 w19 b12x15 d3',
  ],
  306: [
    'You roll a 1 and a 2 and play both. What next?',
    'Any double, then another roll',
    'Your turn is over',
    'That is the magic roll this game is named after.',
    'board w26x6 w22x2 w20x3 b26x9 b4x3 d1 d2',
  ],
  307: [
    'It is your sixth turn and you roll 5-5. What do you play?',
    'Four 5s, then four 6s',
    'Four 5s',
    'After three turns a double brings all the higher doubles with it.',
    'board w24x6 w18x3 w14x3 w10x3 b12x8 b5x7 d5 d5',
  ],
})
Object.assign(sets.backgammon, {
  basics: `
Meet the board|The board has 24 long triangles called points. They are numbered 1 to 24 from your side. The strip down the middle is the bar.|board *1 *2 *3 *4 *5 *6
The checkers|Each side has checkers, round flat pieces. Yours are cream and your rival's are red. They sit on the points in stacks.|board w6x5 b12x5
Which way?|You always move toward point 1 in the lower right corner. Follow the glowing points: along the top to the left, then along the bottom to the right. Checkers never move back.|board *24 *18 *13 *12 *7 *1
Dice|You roll two dice. Read them one at a time: a 4 and a 2 are two moves, one of 4 and one of 2.|board w8x2 d4 d2 *4 *6
Count a move|Subtract the die from the point you stand on. Tap the point this checker reaches with a 3.|board w10 d3 !7|10 minus 3 is 7. You count the points you move to, not the one you start from.
Words you will hear|A blot is a checker alone. To make a point is to put two together. The pip count is how many steps you still need in all. To bear off is to take checkers off at the end.|board w9 w6x2 *9 *6
Every game|The same board, checkers and dice give you dozens of games. The starting places and one or two rules change, and it feels brand new.|board w24x2 w13x5 w8x3 w6x5
Tip: learn the pairs|After a few games you will know what to do with a 3 and 1, a 4 and 2 or a 6 and 1 at once. They all let you put two checkers together.|board w8x2 w6x4 w5x2 d3 d1 *5
Tip: use your own dice|Have real dice at home? Switch to “My own dice” next to the board. Press Roll, throw them and tap what they show.|board w8x2 w6x4 w5x2 d5 d2
Tip: count the shots|A blot one to six points away can be hit with a single die. That happens at least 11 times in 36. Further than that, both dice have to work together.|board w12 b8 *12
Tip: ahead or behind?|Check who is ahead. If you are, run home and avoid fights. If you are behind, stay back, block and wait for a chance to hit.|board w7x3 w6x4 b12x4 b8x3
`,
  diagram: bgDiagram,
})
