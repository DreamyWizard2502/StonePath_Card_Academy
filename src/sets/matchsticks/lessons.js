// Matchstick lessons. app/learn.js explains the format.
// "board 6+4=4 *03 !2" draws a sum. Each place is digit * 10 + stick: digit 0 is the first number,
// 1 the sign, 2 the second number and 3 the result. Sticks run 0 top, 1 top left, 2 top right,
// 3 middle, 4 bottom left, 5 bottom right, 6 bottom. "board 12" is a row of twelve matches.
Object.assign(lessons, {
  1000: `
The goal|Someone built a sum out of matches, but it is wrong. Move exactly one match to make it true.|board 0+4=4
What is wrong here?|Read it out loud: six plus four equals four. That is not right. Somewhere, one match is in the wrong place.|board 6+4=4
How you move|Tap a match to pick it up. Gaps light up wherever it could go. Tap a gap to put it down.|board 6+4=4 *3 *2
Try it|Move the glowing match so that the 6 turns into a 0. Tap the gap.|board 6+4=4 *3 !2|Zero plus four is four. The sum is true.
Same number of matches|Two, three and five all use five matches. Zero, six and nine use six. So these can change into each other by moving one match inside the number, if the shapes are close.|board 2+3=5
Give and take|Often a match leaves one number and joins another. Take one from an 8 and it can become a 0, a 6 or a 9.|board 8+0=8 *3
Plus and minus|A minus is one match and a plus is two. Take the upright from a plus and you have a minus and a match to spare.|board 5+3=8 *11
Use the sign|Nine minus three is not eight. Tap the match in the 9 that should become the upright of a plus.|board 9-3=8 *11 !2|Without that match the 9 is a 5, and the minus becomes a plus: 5 + 3 = 8.
One match apart|Learn these pairs. Add one match and 3 becomes 9, 5 becomes 6 or 9, 1 becomes 7, and 6, 9 and 0 become 8.|board 3+0=9
A good habit|First ask what the sum should be. If the result is too big, look for a way to make a number smaller. If nothing works, try the sign.|board 6-1=8
`,
  1001: `
The goal|A row of matches lies on the table. Take turns removing some. Whoever has to take the very last one loses.|board 12
Your move|Take one, two or three matches each turn. You must take at least one. Tap the match where your group begins.|board 12 *3
Look at the end|Work backward. If your rival is left with one match, they must take it and you win.|board 1
Four left|It is your turn and four are left. Tap where to take from, so that only one stays.|board 4 !3|You took three. One is left, and it is your rival's.
Five is a trap|Now think one step further. If you leave five, your rival can take one, two or three. You answer so that one is left, every time.|board 5
The magic numbers|Leave your rival with 1, 5, 9, 13, 17 or 21. Each is four more than the one before.|board 9
Always make four|After that it is easy. If they take one, you take three. If they take two, you take two. If they take three, you take one. Together it is always four.|[1 + 3 = 4, 2 + 2 = 4, 3 + 1 = 4]
Try it|Eleven are left. Tap where to take from, so that nine stay.|board 11 !2|Two matches gone, nine left. From here you cannot lose if you keep making four.
If they know it too|If your rival leaves you on a magic number, take just one and hope. The longer the row, the more chances they have to slip.|board 13 *1
A good habit|Count the row before each move and find the next magic number below it. That is the number to leave.|board 15 *2
`,
})
Object.assign(quizzes, {
  1000: [
    'How can a plus help you when a number needs one more match?',
    'Take its upright and leave a minus',
    'It cannot, the sign is fixed',
    'Only the equals sign must stay. The plus can give a match away.',
    'board 5+3=8 *11',
  ],
  1001: [
    'Seven matches are left and it is your turn. How many do you take?',
    'Two, to leave five',
    'Three, to leave four',
    'Leave 5. From four, your rival takes three and you are stuck with the last one.',
    'board 7',
  ],
})
Object.assign(sets.matchsticks, {
  basics: `
What you need|One box of matches, and nobody lights any of them. Toothpicks, cotton swabs or cut straws work just as well, and they are the better choice with small children around.|board 5
Two kinds of games|With matches you either build a picture and change it, or you lay out a row and take some away.|board 1+2=3
Numbers from matches|These are the ten numbers, the same shapes as on a digital clock. The 8 uses all seven matches. The 1 uses only two.|board #n 0 1 2 3 4 / board #n 5 6 7 8 9
Read one|Tap the number that uses the most matches.|board #n 3 5 !8 9|Eight has all seven. Take one away and it is a 0, a 6 or a 9.
Plus, minus, equals|A plus is two crossed matches, a minus is one, and the equals sign is two side by side.|board 3+4=7
Moving a match|To move means to lift one match and lay it somewhere else. You may not break it, stack it or take it away.|board 6+4=4 *3 *2
Tip: change your view|If you are stuck, stop looking at the numbers and look at single matches. Which one is not really needed where it is?|board 8-0=9 *4
Tip: count them|Moving a match never changes how many there are. Count the matches your answer needs. If the count is different, that answer is impossible.|board 1+1=2
Tip: work backward|In games where you take matches away, start with the end. Which row do you want to leave your rival? Then find the way there.|board 5
`,
  piece: () => '',
  diagram(row, solved) {
    const words = row.split(' ')
    if (words[0] === '#n') {
      const asks = row.includes('!') && !solved
      return (
        '<div class="sum">' +
        words
          .slice(1)
          .map((word) => {
            const right = word[0] === '!',
              sticks = arr(7)
                .filter((b) => (digitMask[+last([...word])] >> b) & 1)
                .map((b) => stick(b, 'stick', '', right && solved ? 'glow' : ''))
                .join('')
            return asks
              ? `<button class="glyph digitpick" aria-label="${last([...word])}" onclick="lessonTap(${right},this)">${sticks}</button>`
              : `<div class="glyph">${sticks}</div>`
          })
          .join('') +
        '</div>'
      )
    }
    const marks = words.slice(1),
      glow = marks.filter((m) => m[0] === '*').map((m) => +m.slice(1)),
      right = marks.filter((m) => m[0] === '!').map((m) => +m.slice(1))[0]
    if (/^\d+$/.test(words[0]))
      return drawRow(
        +words[0],
        (k) =>
          solved && right ? (k <= right ? 'glow' : '') : glow.length && k <= glow[0] ? 'glow' : '',
        right && !solved ? (k) => `lessonTap(${k === right},this)` : null,
      )
    const [, a, sign, b, c] = /^(\d)([+-])(\d)=(\d)$/.exec(words[0])
    return drawSum([digitMask[a], sign === '+' ? 3 : 1, digitMask[b], digitMask[c]], {
      glow: right != null && solved ? [...glow, right] : glow,
      right: right != null && !solved ? right : null,
    })
  },
})
