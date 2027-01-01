// Lessons for games with stones. app/learn.js explains the format.
// Mancala and Oware: fourteen counts. Your pits are 0 to 5 from the left, your store is 6, the
// rival's pits are 7 to 12 from the right and their store is 13. Nim: stones per row, and 21 is
// the second stone of the third row. Gomoku and Morris: x24o36 puts your stone on 24, theirs on 36.
Object.assign(lessons, {
  500: `
The goal|Collect more stones than your rival. Stones count once they are in your store, the long pit on the right.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 *6
Your side|The six pits in the bottom row are yours. The top row and the left store belong to your rival. Every pit starts with four stones.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 *0 *1 *2 *3 *4 *5
Sowing|Pick up all the stones in one of your pits. Drop them one by one into the next pits to the right. That is called sowing. Tap your first pit and watch.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 !0|Four stones, so the next four pits got one each.
Around the board|Your own store gets a stone too as you pass it. Then carry on along the top row to the left. You always skip your rival's store. Tap your fifth pit to see it.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 !4|One for the last pit, one for your store and two around the corner.
Go again|If your last stone lands in your store, you get another turn at once. Tap the pit that does it.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 !2|Four stones, and the store is exactly four steps away. Point scored and you go again.
Capturing|If your last stone lands in an empty pit on your side, you take it and all the stones right across from it.|board 0,6,1,1,0,4,9,1,2,0,5,3,0,8 *2 *10
Try a capture|The third pit is empty, and five stones wait across from it. Tap the pit whose last stone lands there.|board 2,5,0,1,0,4,9,1,2,0,5,3,0,8 !0|Two stones: one, two, and the last one falls into the empty pit. You take six.
The end|The sowing stops when one side has no stones left in its pits. The other player keeps the stones still on their own side. If that is you, tap each pit to collect them.|board 0,0,0,0,0,0,24,0,2,0,1,0,0,21
Counting to the store|The pit next to your store needs one stone to reach it, the next needs two, then three, and so on to six. A pit with exactly that many gives you another turn.|board 6,5,4,3,2,1,0,4,4,4,4,4,4,0 *5 *4 *3
A good habit|Look for extra turns first, then for captures. And check whether a big pit of yours is about to be taken from across the board.|board 0,1,7,0,2,0,8,3,2,1,0,1,4,9 *4 *2
`,
  501: `
The goal|Oware is an old West African game. Capture more seeds than your rival. There are 48, so with 25 you have won.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0
Your side|The bottom row is yours. The two long pits only hold what has been captured. You never sow into them.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 *0 *1 *2 *3 *4 *5
Sowing|Pick up all the seeds from one of your pits and drop them one by one to the right, then along the top row to the left. Tap your fourth pit and watch.|board 4,4,4,4,4,4,0,4,4,4,4,4,4,0 !3|Two on your side and two around the corner. The long pit was skipped.
Two or three|You capture on your rival's side only. If your last seed makes a pit hold exactly two or three, you take them all.|board 4,0,2,1,0,0,6,2,5,4,1,6,3,8 *7
Try a capture|Tap the pit whose last seed turns an enemy pit into two.|board 0,3,1,0,4,1,12,1,5,4,0,6,3,8 !5|One seed goes around the corner. The pit had one and now has two, so you take both.
Chains|If the pit just before also holds two or three now, you take that too, and so on backward. One sowing can empty several pits.|board 3,0,1,2,0,0,10,2,3,4,5,0,1,17 *7 *8
Big pits|With twelve or more seeds you come all the way around. Skip the pit you started from and keep going.|board 1,2,0,14,1,0,9,1,2,3,0,4,1,10 *3
Do not starve them|If your rival has no seeds left, you must play a move that gives them some, if you can. And a move that would capture everything they have captures nothing.|board 1,0,2,0,3,1,22,0,0,0,0,0,0,19 *4 *5
Weak pits|Your own pits with one or two seeds are in danger, because one more seed makes two or three. Bigger pits are safe for now.|board 1,2,5,2,7,6,3,4,0,3,1,5,4,5 *0 *1 *3
A good habit|Before you sow, count where your last seed lands. And keep one big pit on the right until your rival's side is full of ones and twos. Then it can take several at once.|board 0,1,0,2,1,9,8,1,2,1,1,2,4,16 *5
`,
  502: `
The goal|There are three rows of stones: three, four and five. Take turns removing some. Whoever takes the very last stone wins.|board 3,4,5
Your move|Take as many stones as you like, at least one, but only from a single row.|board 3,4,5 *22 *23 *24
How to take|Tap a stone and it comes off with everything to its right. This row keeps its first two stones.|board 3,4,2 *20 *21
Two equal rows|Here is the big secret. If you leave two rows with the same number, you win. Whatever your rival takes from one, you take from the other.|board 0,3,3
Try it|Make the two rows equal. Tap the stone to take, along with everything to its right.|board 0,3,5 !23|Three and three. Now copy every move and the last stone will be yours.
One, two, three|Leaving rows of one, two and three also wins. Whatever your rival does, you can answer with two equal rows, or with the last stone.|board 1,2,3
Check it|Your rival took the row of one. Tap the stone that makes the rows equal.|board 0,2,3 !22|Two and two. It works every time.
The best start|From three, four and five, take two from the top row. That leaves one, four and five, another winning pattern.|board 1,4,5
A good habit|Before you take, picture what is left. Is it two equal rows, or one of the patterns 1-2-3 and 1-4-5? If so, do it.|board 1,4,5 *0
`,
  503: `
The goal|Take turns placing stones on the crossings of the lines. The first to get five in a row wins. Yours are cream, your rival's are red.|board x58x59x60x61x62
Any direction|The row can go across, down or diagonally. Stones never move and are never taken.|board x36x48x60x72x84
Start in the middle|The middle crossing has room on every side, so it is the best place for a first stone.|board x60 *60
Finish it|You have four in a row and one end is blocked. Tap the winning spot.|board x58x59x60x61o57o48o37 !62|Five in a row. That is the game.
An open three|Three in a row with both ends free is a real threat. Next turn it becomes four with two open ends, and nobody can block both.|board x59x60x61o48o72 *58 *62
Block in time|Your rival has three in a row with both ends open. Tap either end to stop it.|board o47o58o69x59x70 !36 !80|Good. If you wait one more turn, it is too late.
Two at once|The strongest move makes two threats at the same time. Your rival can answer only one of them.|board x59x60x50x39o58o49o38 *61
Gaps count too|Three stones with a hole between them are just as dangerous. Fill the hole and there are four.|board x58x59x61 *60
A good habit|Before each move, look at your rival's last stone in all four directions. Only when nothing needs blocking, build your own line.|board o60x61x49o59 *58 *57
`,
  504: `
The goal|Make rows of three, called mills. Each new mill lets you take one enemy stone. Leave your rival with only two stones and you win.|board x0x1x2o9o13o19
The board|Stones stand on the crossings and the corners, 24 places in all. A mill must follow a drawn line.|board x3x11x19 *3 *11 *19
First you place|Each side has nine stones. Take turns putting one on any free crossing until all are placed.|board x9o4x15o7
Try a mill|Tap the crossing that gives you three in a line.|board x0x1o9o14 !2|A mill! Now you may take one of your rival's stones.
Taking a stone|You choose which enemy stone goes. Stones that are part of a mill are protected, as long as there are others to take.|board x0x1x2o8o9o10o20 *20
Then you slide|When all stones are placed, move one stone per turn along a line to the next free crossing.|board x3o9o20 *2 *4 *11
Open and close|Slide one stone out of your mill and back in again. Each time it closes you take another stone.|board x0x1x3o13o21o17 *2
Close it|Your mill is open. Tap the crossing where the stone returns.|board x0x1x3o13o21o17 !2|Closed again, and another enemy stone is gone.
The double mill|Best of all is one stone that swings between two mills. It makes a new one every single turn.|board x0x2x1x8x10o13o20 *1 *9
Three left|A player with only three stones may jump to any free crossing. So be careful: a weak rival suddenly becomes quick.|board o0o12o21x9x15x3x5
A good habit|While placing, take crossings where several lines meet, and always block two in a line. Do not fence yourself in: you will need room to slide.|board x9x15o11 *9 *15 *13
`,
})
Object.assign(quizzes, {
  500: [
    'Your last stone falls into your own store. What happens?',
    'You play again',
    'Your turn ends',
    'Ending in the store gives you another turn. It can happen several times in a row.',
    'board 4,4,0,5,5,5,1,4,4,4,4,4,4,0',
  ],
  501: [
    'Your last seed makes an enemy pit hold four. Do you capture?',
    'No',
    'Yes',
    'Only exactly two or three seeds can be taken.',
    'board 2,0,3,1,4,0,8,4,3,1,5,0,2,15 *7',
  ],
  502: [
    'You can leave 2 and 2, or 2 and 3. Which wins?',
    '2 and 2',
    '2 and 3',
    'With equal rows you can copy every move and take the last stone.',
    'board 0,2,3',
  ],
  503: [
    'Your rival has three in a row with both ends free. What now?',
    'Block at once',
    'Build your own two',
    'Next turn it would be four with two open ends, and you can only block one.',
    'board o59o60o61x48x72',
  ],
  504: [
    'You close a mill. What do you get?',
    'You take an enemy stone',
    'You win the game',
    'Each new mill takes one stone. You win when only two are left.',
    'board x0x1x2o9o14o20',
  ],
})
Object.assign(sets.stones, {
  basics: `
What you need|Almost nothing. Pebbles, beans, buttons, glass beads or coins all work. People have played with stones for thousands of years, often on boards scratched into the ground.|board #502 3,4,5
Two colors|Some games need two kinds of stones so you can tell the players apart. Here yours are cream and your rival's are red. At home, take light and dark pebbles or two kinds of beans.|board #503 x59x61o60o49
Pits|For mancala you need two rows of six pits. An egg carton is perfect. Add a cup at each end for the stores.|board #500 4,4,4,4,4,4,0,4,4,4,4,4,4,0
Lines|Other games use a drawn board. Stones go on the crossings of the lines, not inside the squares.|board #504 x1x9o7o15
Try a crossing|Tap the crossing in the very middle of this grid.|board #503 x49x71 !60|Right where the lines meet. That is how you place a stone in nearly all of these games.
Words you will hear|To sow is to drop stones one at a time as you go around. To capture is to take stones for yourself. A mill is three in a line.|board #500 0,5,5,5,5,4,0,4,4,4,4,4,4,0 *1 *2 *3 *4
Nothing is hidden|There is no luck in any of these games. Both players see everything. So when you lose, you can always find out why.|board #502 1,4,5
Tip: count before you touch|In sowing games the last stone decides everything. Count with your eyes first and only then pick up the pit.|board #500 4,4,4,4,4,4,0,4,4,4,4,4,4,0 *2 *6
Tip: work backward|Think about the end first. Which position do you want to leave your rival? Then look for a move that gets you there.|board #502 0,2,2
Tip: two threats beat one|If one move makes two threats, your rival can stop only one. Look for the place where two of your lines cross.|board #503 x59x60x50x39 *61
`,
  ...duelLessons,
})
