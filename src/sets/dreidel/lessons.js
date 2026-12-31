// Dreidel lessons. app/learn.js explains the format. N G H S are the four sides, ? a spinning
// dreidel and c5 a heap of five coins.
Object.assign(lessons, {
  800: `
The goal|Everyone puts coins into a pot and spins a four-sided top for them. After ten rounds, whoever has the most coins wins.|You: c10 / Pot: c4
Setting up|Four players start with ten chocolate coins each. Everyone puts one into the pot, so it begins with four.|You: c9 / Pot: *c4
Your turn|Spin the dreidel. When it falls over, the letter facing up tells you what to do.|Spin: ? / Lands on: *G
Nun|Nun means nothing happens. The next player spins.|Lands on: *N / Pot: c4 / [Nothing]
Gimel|Gimel is what everyone hopes for. You take the whole pot.|Lands on: *G / You get: *c8 / [Everything]
Hei|Hei gives you half the pot. If the number is odd, you get the bigger half.|Lands on: *H / Pot: c7 / You get: *c4 / [Half, rounded up]
Shin|Shin costs you. Put one of your coins into the pot.|Lands on: *S / You pay: *c1 / [Put one in]
Read a spin|There are six coins in the pot. Tap the letter that gives you three.|Pot: c6 / N G !H S|Hei is half, and half of six is three.
Empty pot|When someone takes the last coin, the pot is empty. Then every player puts one in and the game goes on.|Pot: c0 / Everyone pays: c1 c1 c1 c1 / New pot: *c4
Out of coins|If you land on Shin or owe the pot and have nothing left, you are out. With friends you can borrow a coin and keep playing.|You: c0 / Lands on: S
A good habit|There is nothing to decide, so enjoy it. Each letter comes up one time in four. At home, cheer for Gimel, groan at Shin and eat the winnings.|N G H S
`,
})
Object.assign(quizzes, {
  800: [
    'You spin Hei with five coins in the pot. How many do you get?',
    'Three',
    'Two',
    'Half of five is two and a half, and you round up.',
    'Lands on: H / Pot: c5',
  ],
})
Object.assign(sets.dreidel, {
  basics: `
Meet the dreidel|A dreidel is a small top with four sides. It is spun at Hanukkah, the Jewish festival of lights, by children and grown-ups alike.|*?
Four letters|Each side shows a Hebrew letter: Nun, Gimel, Hei and Shin.|N G H S
What they stand for|Together they stand for the words "Nes gadol haya sham", a great miracle happened there. In Israel the last letter is Pei, for "here", and it plays the same way as Shin.|N G H S
The names|This one is Nun. It looks like a corner with a short foot.|Nun: *N
Gimel|Gimel has a small leg that steps forward. It is the best letter to land on, so learn this one first.|Gimel: *G
Hei and Shin|Hei looks like a doorway with a gap at the upper left. Shin has three arms reaching up.|Hei: *H / Shin: *S
Find it|Tap Gimel.|S !G H N|That is the one. Everybody at the table will be shouting its name.
What you play for|Chocolate coins, called gelt, are traditional. Nuts, raisins, buttons or beans do the job too. Ten to fifteen each is a good start.|Gelt: c10
Tip: a good spin|Hold the stem between thumb and finger, turn it with a quick snap and let go just above the table. A hard, smooth surface works best.|?
Tip: keep it moving|Decide beforehand how many rounds you will play. With ten rounds nobody waits too long, and the youngest can stay in until the end.|[Ten rounds]
Tip: spinning contest|No coins at hand? See whose dreidel spins the longest, or try to spin it upside down on its stem.|? ?
`,
  piece: (name, tap, look) => {
    if (name === 'c0') return '<span class="sign">none</span>'
    if (/^c\d+$/.test(name)) return `<span class="heap4 ${look}">${heap4(+name.slice(1))}</span>`
    const n = 'NGHS'.indexOf(name)
    if (name !== '?' && n < 0) throw Error('Unknown side ' + name)
    return top4(name === '?' ? null : n, look, tap)
  },
})
