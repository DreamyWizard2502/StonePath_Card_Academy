// Mahjong lessons. app/learn.js explains the format. d3 b7 c1 are dots, bamboo and characters,
// E S W N the winds, R G P the dragons, f1 s2 flower and season, ?? face down, -E a tile held in
// place. "board E@0,0 d2@1,0 R@0.5,0^" places tiles by column and row, and ^ lifts one up.
// "~1,0~1,-1~3,-1~3,0" at the end draws a line through the middles of those places.
Object.assign(lessons, {
  1100: `
The goal|All 144 tiles are piled up in a mound. Take them away two at a time until the table is empty.|board d2@0,0 b5@1,0 E@2,0 R@3,0 c4@0,1 d7@1,1 b2@2,1 G@3,1 d2@1,0.5^ R@2,0.5^
Matching pairs|You may take two tiles that show exactly the same face. Tap the twin of the three of dots.|You have: d3 / Table: d5 b3 !d3 c3|Same suit, same number. Both leave the table.
Only free tiles|A tile must be free before you can take it. That means nothing lies on top of it and at least one long side, left or right, is open.|board *b4@0,0 -c6@1,0 *d9@2,0
Wedged in|The middle tile has a neighbor on both sides, so it is stuck. Take one of the outer ones first.|board b4@0,0 *-c6@1,0 d9@2,0
Covered|These two carry another tile on their backs. Only the top one is free.|board -b4@0,0 -c6@1,0 *R@0.5,0^
Find the pair|Tap the free tile that matches the one on the left end.|board *E@0,0 -d4@1,0 -E@2,0 -b8@3,0 !E@4,0|Both ends are open. The East wind in the middle is held by its neighbors.
Four of each|Almost every face is there four times. So a twin you cannot reach yet may not matter: maybe another one is free.|All four: b7 b7 b7 b7
Flowers and seasons|These eight are special. Any flower goes with any other flower, and any season with any other season. The pictures do not have to match.|Flowers: f1 f2 f3 f4 / Seasons: s1 s2 s3 s4
Which pair first?|Not every pair is equally good. Take the one that sets the most other tiles free. The top of the pile and the ends of long rows come first.|board -d1@0,0 -d5@1,0 -b2@2,0 -b6@3,0 *W@1.5,0^ *W@4,0
Three in sight|If three of the same are free, think before you take two. The fourth may be buried, and you will need the third for it later.|Free: c8 c8 c8 / Buried: ??
A good habit|Every deal here can be solved, so take your time. If you get stuck, undo a few pairs and try the other twin.|b3 b3 / N N / d6 d6
`,
  1101: `
The goal|Eighty tiles lie flat, side by side. Take them away in pairs until none is left.|board d2@0,0 b5@1,0 E@2,0 R@3,0 c4@0,1 R@1,1 b5@2,1 G@3,1 d2@0,2 c4@1,2 G@2,2 E@3,2
A line must join them|Two equal tiles go if you can draw a line from one to the other without crossing any tile. The line runs straight along rows and columns.|board R@0,0 R@3,0 b2@0,1 d4@1,1 c5@2,1 b7@3,1 ~0,0~3,0
Neighbors are easy|Two equal tiles side by side can always go.|board b2@0,0 *d4@1,0 *d4@2,0 c5@3,0 ~1,0~2,0
Turns|The line may bend, but only twice. This one bends once.|board G@0,0 b2@1,1 d4@0,2 G@3,2 ~0,0~3,0~3,2
Around the outside|There is free space all around the tiles. A line may leave the grid and come back in.|board E@0,1 b2@1,1 d4@2,1 E@3,1 c5@0,2 b7@1,2 d1@2,2 c2@3,2 ~0,1~0,0~3,0~3,1
No way through|These two match, but both are walled in, so no line can reach them. A line that needs a third turn does not count either. Something else must go first.|board c5@0,0 b2@1,0 d8@2,0 b7@3,0 d4@0,1 *R@1,1 d6@2,1 c3@3,1 b9@0,2 c1@1,2 *R@2,2 N@3,2 S@0,3 b4@1,3 W@2,3 d3@3,3
Try it|Which tile can be joined with the West wind on the left? Tap it.|board *W@0,0 b2@1,0 d8@2,0 !W@3,0 d4@0,1 W@1,1 c5@2,1 b7@3,1 b9@0,2 c2@1,2 d6@2,2 c1@3,2|The line runs around the top edge. The West in the middle is walled in.
Every gap helps|Each pair you take leaves a hole, and lines can run through it. So it gets easier as you go.|board R@0,0 R@3,2 b2@0,1 c5@3,0 d4@0,2 ~0,0~2,0~2,2~3,2
A good habit|Start at the edges, where lines can run around the outside. Then look for equal tiles that are side by side.|board *b5@0,0 d2@1,0 c8@2,0 *b5@3,0 E@0,1 S@1,1 d9@2,1 c3@3,1
`,
  1102: `
The goal|Four people draw and throw away tiles. The first to complete a hand of fourteen tiles wins it.|Finished: b2 b3 b4 / d5 d5 d5 / c7 c8 c9 / E E E / R R
Four sets and a pair|That is what a finished hand looks like: four groups of three, plus two of a kind. The pair is sometimes called the eyes.|Set: b2 b3 b4 / Pair: *R *R
Pung|Three identical tiles are a pung.|d5 d5 d5
Chow|Three numbers in a row in the same suit are a chow. Winds and dragons have no order, so they cannot form one.|c7 c8 c9
Kong|All four of a kind make a kong. It counts as one set, and you draw an extra tile to make up for it.|G G G G
Your turn|Draw a tile, then throw one away. You always end your turn with thirteen.|You draw: *b4 / You throw: *N
Complete a set|You hold these. Tap the tile that makes a chow.|You hold: d3 d4 / Choose: d7 !d5 b5 c5|3, 4, 5 of dots. A 2 of dots would have worked too.
Claiming|When someone throws a tile you need, you may take it. For a pung or kong anyone may claim. For a chow only the next player in line may.|You hold: S S / Mei throws: *S / [Pung!]
Claims are open|A claimed set lies face up for all to see, and you must throw a tile right away. A hidden hand scores more, so do not claim everything.|Open: S S S / Hidden: b2 b3 b4 d6 d6 c1 c2 / c3 E E
Out!|If a thrown tile finishes your hand, claim it and win, whoever threw it. If you draw it yourself, you get an extra point.|You wait for: *c6 / You hold: c4 c5 / R R
What to throw|At the start, throw lonely winds and dragons first. Tap the tile that helps you least.|b4 b5 d7 d7 !N c2 c3|A single wind can only become a pung or a pair. The others are already halfway to something.
Wait on two sides|Four and five can be finished by a three or a six. Four and six only by a five. Keep the shape with two chances.|Good: d4 d5 / [needs 3 or 6] / Weak: d4 d6 / [needs 5]
Score|A win is worth 1. You get more for drawing the last tile, claiming nothing, dragons, all pungs or a single suit. First to 8 points wins the match.|One suit: b1 b2 b3 b5 b5 b5 / b7 b8 b9 b4 b5 b6 / b9 b9
A good habit|Watch what others throw. A tile that was just thrown and not claimed is fairly safe to throw yourself. That matters when somebody seems close to winning.|Thrown before: c9 E d1 / Your safe throw: *E
`,
})
Object.assign(quizzes, {
  1100: [
    'A tile has neighbors left and right and nothing on top. Can you take it?',
    'No, it is wedged in',
    'Yes, the top is open',
    'You need the top open and at least one long side as well.',
    'board b4@0,0 *c6@1,0 d9@2,0',
  ],
  1101: [
    'How often may the line between two tiles turn?',
    'Twice at most',
    'As often as you like',
    'Straight, one corner or two corners. Three is too many.',
    'board E@0,1 b2@1,1 E@2,1 ~0,1~0,0~2,0~2,1',
  ],
  1102: [
    'Is 8 of dots, 9 of dots, 1 of dots a chow?',
    'No',
    'Yes',
    'The numbers do not wrap around. After the 9 the suit ends.',
    'd8 d9 d1',
  ],
})
Object.assign(sets.mahjong, {
  basics: `
Meet the tiles|A mahjong set has 144 thick little tiles. They look strange at first, but there are only a few families, and small numbers in the corners help you.|d3 b5 c7 E R f1
Dots|The first family is dots. Count the circles, from one to nine.|d1 d2 d3 / d4 d5 d6 / d7 d8 d9
Bamboo|The second is bamboo. Count the sticks. On many real sets the one of bamboo shows a bird instead of a stick.|b1 b2 b3 / b4 b5 b6 / b7 b8 b9
Characters|The third family shows the Chinese sign for ten thousand under a number. You do not have to read it. The number in the corner tells you which one it is.|c1 c2 c3 / c4 c5 c6 / c7 c8 c9
Try reading one|Tap the five of bamboo.|d5 !b5 c5 b6|Five sticks. Family first, then number.
Winds|There are four winds: East, South, West and North. The letter in the corner is the English initial.|E S W N
Dragons|And three dragons: red, green and white. The white one is only an empty frame.|R G P
How many of each|Every tile so far is in the box four times. That makes 136. Eight more show flowers and seasons, one of each.|Four alike: G G G G / Flowers: f1 f2 f3 f4 / Seasons: s1 s2 s3 s4
Words you will hear|Winds and dragons together are called honors. The wall is the stack that people draw from. A set of three alike is a pung, three in a row is a chow.|Pung: E E E / Chow: b1 b2 b3
Tip: learn by family|When you scan the table, look for color and shape first and for the number second. Sticks, circles, writing. Your eyes get fast within a game or two.|b2 d2 c2
Tip: look-alikes|Some tiles are easy to mix up at a glance: six and nine of dots, or seven and eight of bamboo. Check the corner before you tap.|d6 d9 / b7 b8
Tip: mixing at home|Turn all tiles face down and stir them with both hands. That clicking sound has a name: the twittering of the sparrows. Here the tiles are mixed with your device's secure random numbers.|?? ?? ?? ?? ??
`,
  piece: (name, tap, look) =>
    mj(readFace(name.replace(/^-/, '')), tap, look + (name[0] === '-' ? ' shut' : '')),
  diagram(row, solved) {
    const asks = row.includes('!') && !solved,
      tiles = []
    let line = ''
    for (const word of row.split(' ')) {
      if (word[0] === '~') {
        line = word.slice(1).split('~')
        continue
      }
      const [, marks, name, x, y, up] = /^([*!-]*)(\w+|\?\?)@(-?[\d.]+),(-?[\d.]+)(\^?)$/.exec(word)
      tiles.push({ marks, f: readFace(name), x: +x, y: +y, up: !!up })
    }
    const spots = [
        ...tiles.map((t) => [t.x, t.y]),
        ...(line ? line.map((p) => p.split(',').map(Number)) : []),
      ],
      w = Math.max(...spots.map((p) => p[0])) + 1,
      h = Math.max(...spots.map((p) => p[1])) + 1
    return (
      `<div class="layout14" style="--w:${w};--h:${h}">` +
      tiles
        .map(({ marks, f, x, y, up }) =>
          mj(
            f,
            asks ? `lessonTap(${marks.includes('!')},this)` : '',
            (marks.includes('*') || (solved && marks.includes('!')) ? 'glow ' : '') +
              (marks.includes('-') ? 'shut' : ''),
            '',
            `--x:${x};--y:${y};z-index:${up ? 2 : 1}${up ? ';translate:5px -7px' : ''}`,
          ),
        )
        .join('') +
      (line
        ? `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line
            .map((p) =>
              p
                .split(',')
                .map((n) => +n + 0.5)
                .join(),
            )
            .join(' ')}"/></svg>`
        : '') +
      '</div>'
    )
  },
})
