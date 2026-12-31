// Lessons for pen and paper. app/learn.js explains the format.
// Tic-tac-toe is nine marks from X, O and a dot. Dots and Boxes lists the lines drawn: 0 to 19 run
// across, 20 to 39 run down. "board sea sA1 sA2 hB3 mC4 !D5" is a sea with ships, hits and misses.
Object.assign(lessons, {
  600: `
The goal|Take turns marking the squares of a small grid. The first to get three marks in a row wins. You draw X and go first.|board XXXO.O...
Which rows count|Across, down and diagonal all count. That makes eight possible lines.|board X...X...X
Take a square|Draw in any empty square. A mark stays for good.|board ....X.... *5
Win when you can|Always look for this first. Tap the square that wins.|board XX.OO.... !3|Three across the top. Done!
Block when you must|If you cannot win, see whether your rival is about to. Tap the square that stops them.|board X.O.O.... !7|They had two on the diagonal. Now the way is closed.
The center|The middle square is part of four lines, more than any other. Take it if it is free, or start in a corner.|board ......... *5
Two threats|Here is how games are won. Make two lines of two at once. Your rival can only block one.|board XO..X...O *4 *7
Try it|Tap a square that makes two threats at the same time.|board XO..X...O !4 !7|Now you can win in two places. Whatever they do, you have it.
A perfect game|If both players are careful, nobody wins. So the fun is in setting traps and waiting for a slip.|board XOXXOOOXX
A good habit|Go through the same list every turn. Can I win? Must I block? Can I make two threats? Only then take the center or a corner.|board X...O.... *3 *7
`,
  601: `
The goal|Close more boxes than your rival. There are sixteen small boxes between these dots.|board -
Drawing a line|On your turn, draw one line between two dots that are next to each other.|board 5 *5
Closing a box|Every box has four sides. Whoever draws the fourth side owns the box.|board 0,4,20,21
Close it|Three sides are done. Tap the missing one.|board 0,4,20,39 !21|The box is yours.
And again|After closing a box you must draw another line. So one good turn can win several boxes.|board 0,4,20,21 *22
Never draw the third side|A box with three sides is a gift: your rival closes it right away. In the early game, avoid making one.|board 0,20,17,33,37 *21 *4
Spot the mistake|This box has two sides. Tap a line that would hand it to your rival.|board 0,4,30,39 !20 !21|Either one makes the third side, and your rival closes the box next turn. Draw anywhere else instead.
Chains|Later, boxes with two sides line up next to each other. Open one and your rival takes the whole row, one box after another.|board 0,1,2,3,4,5,6,7,20 *21 *22 *23 *24
Give the small one|At some point every line gives something away. Then open the shortest chain and keep the long ones for yourself.|board 0,1,2,3,4,5,6,7,12,16,13,17 *35
Who wins?|When all the lines are drawn, count the boxes. Eight each is a draw.|board 0,4,20,21,1,5,22,10,14,32,33
A good habit|Count the safe lines that are left. When only one or two remain, think about who will be forced to open the first chain. It should be your rival.|board 0,20,2,24,17,35,19,39
`,
  602: `
The goal|There is a hidden word. Find it by guessing letters before the flower loses all its petals.|board word _ _ _ _ _ _ / board flower 8
A good guess|Pick a letter. If it is in the word, it is written in every place where it appears.|board word _ E _ _ _ E / [You guessed E]
A miss|If the letter is not in the word, one petal falls. You have eight petals, so seven misses are allowed.|board word _ E _ _ _ E / board flower 7 / [You guessed S: a miss]
No repeats|Letters you have used are marked, so you cannot lose a petal twice for the same one.|Used: *E *S / Still free: A I O T
Start with vowels|Nearly every word has an E, A, O or I. Tap the best first guess.|Q !E Z X|E is the most common letter in English. Vowels also show you the shape of the word.
Then common consonants|After the vowels try T, R, N, S and L. Keep Q, X, Z and J for last.|Good: T R N S L / Rare: Q X Z J
Read the pattern|Look at what you have and say it out loud. Tap the letter that finishes this kitchen word.|board word K E _ _ L E / P !T M|KETTLE. Double letters are filled in together with one guess.
Use the topic|The line under the word tells you what kind of word it is. Think of words in that group with the right length.|board word _ I R _ F F E / [Topic: animals]
Common endings|Many words end in ER, LE, ON or ING. One letter at the end often gives you its neighbor.|board word _ _ _ _ L E / [LE at the end: then a consonant before it]
A good habit|When you have a word in mind, check that it fits every letter you see and uses none you have missed. Then guess the letter that would prove it.|board word _ A _ _ E R N / board flower 5
`,
  603: `
The goal|You and your rival each hide five ships in a square of sea. Take turns calling squares. Sink all five enemy ships first.|board sea sB2 sC2 sD2 sF4 sF5
The fleet|The ships are 5, 4, 3, 3 and 2 squares long. They lie straight, across or down, never diagonally. They may touch each other.|board sea sA1 sB1 sC1 sD1 sE1 sA3 sA4 sA5 sA6 sC3 sD3 sE3 sC5 sC6 sC7 sF6 sG6
Hiding|On this site the computer places your ships and you can shuffle them until you are happy. On paper you draw them yourself and keep your page hidden.|board sea sB2 sC2 sD2 sF4 sF5
Squares have names|Columns have letters and rows have numbers. Go across to C and down to 4. Tap C4.|board sea !C4|Column C, row 4. That is how you call a shot.
Hit or miss|After each call you hear hit or miss. A red mark is a hit. A small dot is a miss.|board sea hC3 mE5 mB6
Look around a hit|A hit means a ship goes on from there: up, down, left or right. Tap a square to try next.|board sea hD4 mC4 !D3 !D5 !E4|Good. You already know it does not go left.
Follow the line|Two hits in a row tell you the direction. Tap an end of the line.|board sea hC4 hD4 !B4 !E4|Keep going until you hear that the ship is sunk.
Sunk|When every square of a ship is hit, it is sunk and your rival has to say so. Then go hunting for the next one.|board sea xB4 xC4 xD4 xE4 mF4
Search smartly|The smallest ship covers two squares. So you only need to try every second square, like the dark squares of a chessboard.|board sea mA1 mC1 mE1 mG1 mB2 mD2 mF2 mA3 mC3 mE3 mG3
Aim where they fit|Do not shoot into a tight corner between misses. No big ship can be there. Large open water is the better bet.|board sea mA2 mB1 mC2 mB3 *E5
A good habit|Finish one ship before you look for the next, and spread your own fleet out so one hit does not lead to another.|board sea sA1 sB1 sG3 sG4 sG5 sC6 sD6 sE6
`,
})
Object.assign(quizzes, {
  600: [
    'You can win now, or block your rival. What do you do?',
    'Win',
    'Block',
    'Three in a row ends the game, so there is nothing left to block.',
    'board XX.OO....',
  ],
  601: [
    'A box has two sides. You draw the third. What happens?',
    'Your rival can close it',
    'It is yours',
    'The fourth side wins the box, not the third.',
    'board 0,20,21',
  ],
  602: [
    'Which letter is the best first guess?',
    'E',
    'Z',
    'E appears in more English words than any other letter.',
    'board word _ _ _ _ _ / board flower 8',
  ],
  603: [
    'You hit D4 and then D5. Where do you shoot next?',
    'D3 or D6',
    'C4 or E4',
    'The two hits lie one above the other, so the ship runs up and down.',
    'board sea hD4 hD5',
  ],
})
Object.assign(sets.paper, {
  basics: `
What you need|A pencil and any scrap of paper. That is the whole set. These games fit a waiting room, a train or the back of an envelope.|A B C / X O
Whose mark is whose|Before you start, agree on the marks. One player draws crosses, the other circles. Two different colors work just as well.|You: *X / Rival: *O
Grids|Most paper games need a grid. Two lines down and two across give you nine squares. Squared paper saves you the drawing.|board #600 .........
Dots|Other games start with rows of dots. You join two that are next to each other, across or down, never slanted.|board #601 5,26
Try a mark|Tap the middle square of this grid.|board #600 X........ !5|There it is. A mark stays where it is drawn.
Letters and numbers|Bigger grids give every square a name: a letter for the column and a number for the row. A map works the same way.|board sea *C4
Words you will hear|To block is to spoil your rival's line. A fork is a move that makes two threats at once. A chain is a row of boxes that fall one after another.|board #601 0,1,2,3,4,5,6,7
Tip: agree first|Say the house rules before the first mark: who starts, how big the grid is, and what happens in a draw. It saves arguments later.|[Loser starts the next game]
Tip: look for forks|A single threat gets blocked. Two at once cannot be. In almost every grid game, look for the square where two of your lines meet.|board #600 XO..X...O *4 *7
Tip: hide your page|In guessing games, sit across from each other and stand a book between you. And write down every guess, so you never ask twice.|Asked: A E T / Not yet: O I R
`,
  piece: (name, tap, look) =>
    `<${tap ? 'button' : 'span'} class="key ${look}" ${tap ? `onclick="${tap}"` : ''}>${name}</${tap ? 'button' : 'span'}>`,
  diagram(row, solved) {
    const [kind, ...rest] = row.split(' ')
    if (kind === 'word') return '<div class="paper wordpage">' + drawWord(rest) + '</div>'
    if (kind === 'flower') return '<div class="paper petalpage">' + drawFlower(+rest[0]) + '</div>'
    if (kind !== 'sea') return duelDiagram(row, solved)
    // A small sea of seven by seven. s ship, h hit, m miss, x sunk.
    const marks = {},
      asks = row.includes('!') && !solved
    for (const word of rest) {
      const [, mark, name] = /^(.)(\w\d)$/.exec(word)
      marks[name] = mark
    }
    const looks = { s: 'ship', h: 'hit', m: 'miss', x: 'ship hit sunk', '*': 'aimed', '!': '' }
    return (
      '<div class="paper"><div class="sea small7">' +
      arr(64)
        .map((i) => {
          const x = i % 8,
            y = i >> 3,
            name = ' ABCDEFG'[x] + y
          if (!x || !y) return `<small>${x ? ' ABCDEFG'[x] : y || ''}</small>`
          const mark = marks[name],
            look = mark === '!' && solved ? 'aimed' : looks[mark] || ''
          return asks && (!mark || mark === '!')
            ? `<button class="sq ${look}" aria-label="${name}" onclick="lessonTap(${mark === '!'},this)"></button>`
            : `<span class="sq ${look}"></span>`
        })
        .join('') +
      '</div></div>'
    )
  },
})
