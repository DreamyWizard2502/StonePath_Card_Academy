// Marble lessons. app/learn.js explains the format. m0 to m4 are marbles and S a shooter.
// Ringer: "board m0,0 *m15,0 s0,96 a2700,70" gives places with the middle at 0,0 and an edge at
// 100, then the aim in tenths of a degree (2700 is straight up) and the power.
// Marble Solitaire: "board 24 *25 !26" lists full holes on a 7 by 7 square, "o" keeps one empty.
// Chinese Checkers: "board x60o61" as in the other duels, holes numbered from the top.
const fullCross =
    '2 3 4 9 10 11 14 15 16 17 18 19 20 21 22 23 25 26 27 28 29 30 31 32 33 34 37 38 39 44 45 46',
  fullStar = 'x111x112x113x114x115x116x117x118x119x120o0o1o2o3o4o5o6o7o8o9',
  ringCross = 'm0,0 m16,0 m32,0 m48,0 m-16,0 m-32,0 m-48,0 m0,16 m0,32 m0,48 m0,-16 m0,-32 m0,-48'
Object.assign(lessons, {
  1200: `
The goal|Thirteen marbles lie in a cross inside a ring. Knock them out with your shooter. The first to get seven wins.|board ${ringCross} s0,96
The shooter|The bigger, light marble is yours. It is called a shooter or taw. You start from the edge of the ring, anywhere you like.|Your shooter: *S / The others: m0 m1 m2
Aiming|Pull back from the target like a slingshot. The dashed line shows where the shooter will go. The further you pull, the harder it rolls.|board ${ringCross} s0,96 a2700,80
Out of the ring|Any marble that leaves the ring is yours to keep. It counts even if one marble knocks out another.|board m0,0 m20,-10 *m60,-88 s0,96
Shoot again|Knock one out while your shooter stays inside the ring and you go again, from where it stopped.|board m-30,10 m24,-20 s40,-60
Turn over|If nothing leaves the ring, or your shooter rolls out itself, your turn ends. Your shooter goes back to the edge.|board m-30,10 m24,-20 s60,92
Hit it full|Strike a marble right in the middle and it takes over almost all your speed. Your shooter nearly stops, and that keeps it in the ring.|board *m0,40 m-40,-20 m35,-10 s0,96 a2700,70
Thin hits|Touch a marble on its side and it goes off at an angle, while your shooter keeps rolling. Useful for steering, but risky.|board *m9,40 m-40,-20 m35,-10 s0,96 a2700,70
Pick the easy one|Marbles near the edge need only a small push. Look there first, and take the big group in the middle when nothing else is easy.|board m0,0 m16,0 *m-78,10 m0,-16 s-20,94 a2360,60
Soft or hard?|A marble close to the edge wants a gentle shot, so your shooter stays in. The full cross at the start wants all the power you have.|board ${ringCross} s0,96 a2700,100
A good habit|Think about where your shooter will stop, not only about the hit. A good shot leaves it near the next marble.|board *m0,-70 *m30,-62 s2,-20 a2700,45
`,
  1201: `
The goal|The board has 33 holes and 32 marbles. Take marbles off by jumping until only one is left. In the middle is best of all.|board ${fullCross}
A jump|A marble jumps over a neighbor into the empty hole right behind it. The one it jumped comes off the board.|board 22 *23 o24
Which way|Jumps go left, right, up or down. Never diagonally, and never over an empty hole.|board *10 *17 o24 *22 *23 *25 *26 *38 *31
The first move|At the start only the middle is empty. Tap a marble that can jump into it.|board ${fullCross.replace(' 10 ', ' !10 ').replace(' 22 ', ' !22 ').replace(' 26 ', ' !26 ').replace(' 38 ', ' !38 ')}|Any of the four works. The board looks the same from every side, so they are all equally good.
What is left|After that jump two holes are open, and the middle is full again. Every jump takes one marble away.|board ${fullCross.replace(' 22 ', ' o22 ').replace(' 23 ', ' o23 24 ')}
Several in a row|One marble can make many jumps, one after another. That is the way to clear a whole corner.|board *16 17 o18 25 o32
Loners are trouble|A marble with nobody nearby cannot jump and cannot be jumped. Bring the others to it, or never leave it behind.|board 24 25 31 *2
Clear the arms|Work from the outside in. The four arms of the cross are the hardest places to come back to.|board *2 *3 *4 *9 *10 *11 16 17 18 23 24 25
A useful trick|Three in a row can be cleared by one helper beside the end. The helper jumps the nearest one, the far one jumps the middle one, and then the helper jumps back home.|board *9 *16 *23 24 o22
Finish it|Two marbles are left. Tap the one that should jump, so the last one ends in the middle.|board !22 23 o24|One marble, right in the middle. A perfect game!
A good habit|Before each jump, ask whether it leaves somebody stranded. If you get stuck with a handful, undo a few moves. That teaches more than starting over.|board 17 23 24 25 31
`,
  1202: `
The goal|Move all ten of your marbles across the star into the point on the other side. The first to fill it wins.|board ${fullStar}
Where you are|You are blue, in the bottom point. Your rival is red, in the top point. You change places.|board ${fullStar} *0 *1 *2 *3 *4 *5 *6 *7 *8 *9
A step|A marble may step into any free hole next to it. There are six directions.|board x60 *59 *61 *50 *51 *69 *70
A hop|Or it hops over one marble next to it, into the hole right behind. It does not matter whose marble that is, and nothing is taken off.|board x60o51 *41
Hop again|After a hop you may hop again in any direction, as long as there is another marble to hop over.|board x60o51x29 *41 *16
Find the long hop|Tap the farthest hole this marble can reach at the bottom.|board x104x91x69x50 *104 !39|Three hops in one turn. That beats three turns of single steps.
Ladders|A row of marbles with a gap after each one is a ladder. The marbles behind can race up along it.|board x104x91x69x50 *79 *60 *39
Use your rival|Their marbles are rungs too. When both sides meet in the middle, look for hops over red ones.|board x79o69o50 *60 *39
Leave no one behind|A last marble all alone has nothing to hop over. It needs one turn for every step, so keep your group together.|board x3x4x5x6x16x17 *118
Fill the tip first|When you arrive, move to the far end of the point. If you stop at its door, you block your own marbles.|board x3x4x5x7x8x15x29 *0 *1 *2
Finished|A rival who will not leave cannot keep you out. The point counts as filled when every hole is taken and most of the marbles are yours.|board x0x1x2x3x4x5x6x7x8o9
A good habit|Before you step, look for a hop. Before you hop, look for a longer one. And think about whether your rival could use the ladder you are building.|board x79x69o50 *60
`,
})
Object.assign(quizzes, {
  1200: [
    'You knock a marble out, but your shooter leaves the ring too. What now?',
    'You keep the marble and your turn ends',
    'You shoot again',
    'You only go again if your shooter stays inside.',
    'board m-30,10 m24,-20 s0,96',
  ],
  1201: [
    'Can a marble jump diagonally?',
    'No',
    'Yes, if the hole is free',
    'Only up, down, left and right.',
    'board 16 *24 o32',
  ],
  1202: [
    'You hop over a red marble. Does it come off the board?',
    'No, it stays',
    'Yes, you capture it',
    'Nothing is ever taken in this game.',
    'board x60o51 *41',
  ],
})
Object.assign(sets.marbles, {
  basics: `
Meet the marbles|A marble is a small ball of glass, about as wide as a fingertip. Every one looks a little different, and that is half the fun of owning a bag of them.|m0 m1 m2 m3 m4
The shooter|One marble is larger. That is the shooter, or taw. You flick it at the smaller ones, which are called mibs or ducks.|Shooter: *S / Mibs: m0 m1 m4
Find it|Tap the shooter.|m2 m0 !S m3|Bigger and heavier. It can push the others around.
How to flick|Rest your knuckles on the ground. Put the marble in the bend of your pointing finger, with your thumb behind it, and flick the thumb forward. Keeping a knuckle down is called knuckling down.|S
A place to play|Outside, scratch a ring into dirt or draw one with chalk. Inside, lay a piece of string in a circle on a carpet, so the marbles do not roll away.|m0 m1 m2 m3
Not only for flicking|Marbles also sit nicely in holes. That makes them perfect for boards where you jump and hop, like solitaire and Chinese checkers.|m0 m0 m0 / m4 m4 m4
Words you will hear|To play for fair means everyone gets their marbles back. To play for keeps means the winner keeps them. Agree on it before the first shot.|You: m0 m1 / Me: m4 m3
Tip: slow is steady|Beginners shoot too hard. Aim first, breathe, then flick just as hard as the shot needs. Straight beats strong.|S / m2
Tip: watch how they part|Hit a marble full on and it takes your speed. Hit it on the side and both of you roll away at an angle. This is true for billiards too.|S m1
Tip: keep them close|In hopping games one marble alone goes nowhere. Two or three together help each other along.|Together: m0 m0 m0 / Alone: m0
Safety first|Marbles are the perfect size to swallow, and nasty to step on. Count them back into the bag when you finish, and keep them away from small children.|m0 m1 m2 m3 m4 S
`,
  piece: (name, tap, look) => {
    const kind = { S: 'shot6' }[name] || (/^m[0-4]$/.test(name) && 't' + name[1])
    if (!kind) throw Error('Unknown marble ' + name)
    const tag = tap ? 'button' : 'span'
    return `<${tag} class="card man glass ${kind} ${look}" aria-label="${name === 'S' ? 'Shooter' : 'Marble'}" ${tap ? `onclick="${tap}"` : ''}></${tag}>`
  },
  diagram: (row, solved) =>
    (id === 1202 ? duelDiagram : id === 1201 ? hopDiagram : ringDiagram)(row, solved),
})
