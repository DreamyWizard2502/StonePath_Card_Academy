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
  1103: `
The Hong Kong game|This is the mahjong most families in Hong Kong play. You still need four sets and a pair, but the hand must also be worth something. New to sets? Play the plain Mahjong lesson first.|Four sets, one pair: b2 b3 b4 / d5 d5 d5 / c7 c8 c9 / E E E / R R
Faan|The value of a hand is counted in faan. You need at least three to win. So choose a plan early, not just any four sets.|One suit with honors: b2 b3 b4 / b6 b6 b6 / E E E / R R / [3 faan]
All pungs|Four sets of three alike are worth three faan. Anyone’s discard can become a pung, so this plan is quick when you start with many pairs.|d2 d2 d2 / c5 c5 c5 / S S S / b9 b9 b9 / c8 c8 / [3 faan]
One suit|Use one suit together with winds and dragons for three faan. Leave out the winds and dragons too and it is worth seven.|Mixed: c1 c2 c3 / c5 c5 c5 / N N N / [3 faan] / Pure: c1 c2 c3 / c5 c5 c5 / c7 c8 c9 / [7 faan]
Choose a plan|You want one suit with honors. Tap the tile to throw.|b1 b3 b4 b7 b8 E E R R !d6|The lone dot is the only tile that does not fit.
Extra faan|A pung of dragons adds one. So does a pung of your own wind, or of East, the wind of the round. Winning with a drawn tile adds one, and so does claiming nothing.|Dragons: G G G / [1 faan] / Round wind: E E E / [1 faan]
Your wind|The seats are called East, South, West and North. East deals. The name of your wind stands beside your score.|You sit South: S S S / [1 faan] / But not: W W W / [nothing]
Flowers|Flowers are laid aside at once and you draw another tile. Flower one and season one belong to East, two to South, and so on. Your own adds a faan, but flowers never help you reach three.|You drew: *f2 / Laid aside: f2 / New tile: d7
Is it enough?|All chows are worth one faan and nothing claimed is worth one. Tap the tile that would lift this hidden hand to three: you need to draw it yourself.|b1 b2 b3 d4 d5 d6 c2 c3 c4 b7 b8 / R R / Draw: !b9 b5 R|One for chows, one for claiming nothing and one for drawing it yourself.
Kongs|With all four you may lay a kong. It counts as a set and brings another tile. If you add the fourth tile to a pung on the table, a rival who needs exactly that tile may rob it and win.|On the table: d8 d8 d8 / You draw: *d8 / [Kong!]
Who pays|The value doubles with almost every faan. Whoever threw the winning tile pays twice and the others once. If you drew it yourself, everybody pays twice.|[3 faan: 8 points] / [4 faan: 16 points] / [7 faan: 48 points] / [10 faan: 128 points]
One round|Everyone is East once. East stays when East wins or when nobody does. Then the next player becomes East. After the fourth, most points wins.|E S W N
A good habit|Count your faan before every claim. An open set that does not belong to your plan makes the hand faster and worthless.|Plan: b2 b3 b4 b6 b6 R R / Mei throws: d3 / [Pass]
`,
  1104: `
The Japanese game|Riichi is mahjong with a bet. You need four sets and a pair, and at least one pattern, called a yaku. There are no flowers. New to sets? Play the plain Mahjong lesson first.|b2 b3 b4 / d5 d6 d7 / c3 c4 c5 / b6 b7 b8 / d2 d2
The bet|If you claimed nothing and are one tile away, you may say “riichi”. You put down 1,000 points and your hand is locked. That bet is itself a yaku, so any hidden hand can win.|One away: b2 b3 b4 d5 d6 d7 c3 c4 c5 b6 b7 d2 d2 / [Riichi!] / You wait for: b5 b8
Keep it hidden|Claiming a tile opens your hand, and then you cannot bet. So in this game you usually pass on claims.|Mei throws: *c6 / You hold: c4 c5 / [Pass]
Ready to bet|You hold fourteen. Tap the tile that leaves you one away.|b2 b3 b4 d5 d6 d7 c3 c4 c5 b6 b7 d2 d2 !N|Then a five or an eight of bamboo finishes your hand.
No ones, nines or honors|The easiest yaku without a bet: use only twos to eights. It even counts when you have claimed tiles.|b2 b3 b4 / d6 d6 d6 / c4 c5 c6 / b7 b8 *b6 / d3 d3 / [1 han]
Dragons and winds|A pung of dragons is a yaku. So is a pung of your own wind, or of East. With one of these you may open your hand safely.|Red dragons: R R R / [1 han]
No yaku, no win|This hand is complete, but one set was claimed and it has no pattern, so it may not win. Tap a tile that spoils “no ones, nines or honors”.|d3 d4 d5 b2 b3 b4 / c6 c6 c4 c5 c6 !d9 !d9 !d9|Hidden, it could have been a riichi. Open, and with nines, it has nothing.
Bonus tiles|One tile lies open beside the wall. The tile that follows it is the bonus, and each one in a winning hand adds a han. After nine comes one, after North comes East. Bonus tiles alone are not a yaku.|Shown: d4 / Bonus: *d5
Which is the bonus?|The tile shown is the nine of characters. Tap the bonus tile.|Shown: c9 / Choose: c8 !c1 R d9|The numbers start again at one.
Han and fu|Patterns and bonus tiles are counted in han, and each one doubles the price. Fu are small points for pungs and waits. The table counts them for you. From five han on there are fixed prices.|[1 han: about 1,000] / [3 han: about 4,000] / [5 han: 8,000] / [13 han: 32,000]
Your own discards|You may not win with a thrown tile if any tile you wait for lies among your own discards. You can still win by drawing it. So look back before you bet.|You wait for: b5 b8 / You threw: E *b8 c1 / [Only a drawn tile wins]
Somebody bet|When a rival bets, tiles they threw themselves are safe: they cannot win with them. If you are far from finishing, throw those. Tap the safe tile.|Hiro bet and threw: N c9 d1 / You hold: b5 !c9 d6 c4|Hiro threw the nine of characters, so it cannot finish that hand.
Who pays|The thrower pays everything. If you draw the tile yourself, all three share, and the dealer pays more. The dealer also wins half as much again.|[Thrown: one pays all] / [Drawn: all three pay]
The end|Everyone starts with 25,000. The dealer stays after winning. When everybody has been East, most points wins. If the tiles run out, players one tile away share 3,000 points from the others.|E S W N
A good habit|Aim for waits on two sides and bet early. A cheap bet in the sixth turn beats a beautiful hand that never arrives.|Good: b6 b7 / [wait for two kinds] / Weak: b6 b8 / [wait for one kind]
`,
  1105: `
The official game|These are the rules of Chinese tournaments. Four sets and a pair, as always, but a win needs eight points from a long list of patterns. New to sets? Play the plain Mahjong lesson first.|b1 b2 b3 / d4 d5 d6 / c7 c8 c9 / d2 d3 d4 / W W
Eighty-one patterns|Nobody learns them all at once. Six or seven cover most hands. The table counts for you and the hint suggests a plan.|[8 points to win]
One to nine across three suits|A chow 1-2-3 in one suit, 4-5-6 in the second and 7-8-9 in the third. That is eight points, enough by itself.|b1 b2 b3 / d4 d5 d6 / c7 c8 c9 / [8 points]
Same chow in three suits|The same three numbers in every suit are also worth eight.|b3 b4 b5 / d3 d4 d5 / c3 c4 c5 / [8 points]
Finish the pattern|You are building the same chow in three suits. Tap the tile you need.|b3 b4 b5 d3 d4 d5 c3 c5 / Choose: c6 !c4 d4 b6|Three, four, five in bamboo, dots and characters.
Stepped chows|Each chow starts one higher, and every suit appears once. That is worth six, so you need two more points.|b2 b3 b4 / d3 d4 d5 / c4 c5 c6 / [6 points]
Small points add up|All chows without honors add two. Claiming nothing adds two. Drawing the last tile yourself makes that four.|[All chows: 2] / [Nothing claimed: 2] / [All on your own: 4]
Enough?|Stepped chows are worth six, and this hand is all chows without honors. Tap the fitting sum.|b2 b3 b4 d3 d4 d5 c4 c5 c6 d7 d8 d9 b5 b5 / Points: d6 d7 !d8|Six and two are eight. That is just enough.
All pungs and one suit|Four pungs are worth six. One suit with winds and dragons is worth six too. A dragon pung adds two, which makes eight.|b2 b3 b4 / b6 b6 b6 / b7 b8 b9 / R R R / E E / [6 + 2]
Big hands|Seven pairs are worth 24, one suit alone 24 and 1 to 9 in one suit 16. All of them are more common than you would think.|Seven pairs: b2 b2 d4 d4 c6 c6 E E / c9 c9 d1 d1 R R
Each pattern once|When one pattern is always part of another, only the larger counts. Four pungs that are all dragons and winds do not also score “all pungs”.|[The table takes care of this]
Flowers|Flowers are laid aside and replaced. Each is worth one point, but only on top of your eight.|f1 s3 / [+2, after the eight]
Who pays|Everybody always pays eight points to the winner. The thrower also pays what the hand is worth. If the tile was drawn, all three pay that.|[Hand worth 12] / [Thrower: 20] / [Others: 8 each]
A good habit|After the deal, ask which eight points are closest. Then claim only what belongs to that plan. Four hands are played, and everyone deals once.|b1 b2 d4 d6 c8 c9 b3 d5 / [One to nine across three suits]
`,
  1106: `
The game of Taiwan|Here everybody holds sixteen tiles, not thirteen. A finished hand is five sets and a pair: seventeen tiles. New to sets? Play the plain Mahjong lesson first.|b1 b2 b3 / d4 d5 d6 / c7 c7 c7 / d8 d8 d8 / b6 b7 b8 / E E
Every win counts|There is no minimum. The winner gets a base of three points, plus one for each tai. So speed matters more than beauty.|[Win: 3 points] / [Each tai: +1]
Five sets|Tap the tile that completes the fifth set.|b1 b2 b3 d4 d5 d6 c7 c7 c7 d8 d8 d8 R R / b6 b7 / Choose: !b8 b9 R d7|A five of bamboo would have worked as well.
Small tai|One tai each: claiming nothing, drawing the last tile, a pung of dragons, your own wind, East as wind of the round, or waiting for a single kind of tile.|G G G / [1 tai]
All chows|Five chows with no honors, no flowers and a wait on two sides are worth two, if somebody throws the last tile.|b1 b2 b3 / b4 b5 b6 / d2 d3 d4 / c2 c3 c4 / c6 c7 c8 / c5 c5
Bigger hands|All pungs are worth four. One suit with honors is worth four as well, and one suit alone eight.|All pungs: b2 b2 b2 / d4 d4 d4 / c9 c9 c9 / S S S / G G G / [4 tai]
Claim more often|Since every win counts, claim whatever brings you closer. Tap the tile you would take for a chow.|You hold: d3 d4 b8 b8 E / Thrown before you: !d5 c6 d8 N|It finishes 3-4-5 of dots.
Everything claimed|If all five sets are open and a thrown tile makes your pair, that alone is worth two.|On the table: b2 b2 b2 / d5 d6 d7 / c9 c9 c9 / W W W / b4 b5 b6 / You wait for: *N
Flowers|Laid aside at once, with a new tile drawn. A flower that matches your seat is worth one tai. One belongs to East, two to South, three to West and four to North.|You sit West: f3 / [1 tai]
The dealer|East wins one tai more, and loses one more too. Every time East stays, that grows by two. So stop a lucky dealer early.|[Dealer: +1] / [Stays once: +3] / [Twice: +5]
Who pays|Only the person who threw the last tile pays. If it was drawn, all three pay. The last sixteen tiles of the wall are never drawn.|[Thrown: one pays] / [Drawn: three pay]
One round|East stays after winning and when nobody wins. When everyone has been East, most points wins.|E S W N
A good habit|With sixteen tiles nearly everything finds a neighbor. Throw lonely honors first, then ones and nines, and keep pairs.|b2 b3 d5 d6 c4 c4 / Throw: *N
`,
  1107: `
The American game|Forget chows. In America you copy a hand from a card. Each group is two, three, four or even five tiles that are exactly alike.|d2 d2 / d4 d4 d4 / d6 d6 / d8 d8 d8 / P P P P
Jokers|Eight jokers are in the box. A joker can stand in for any tile, but only in a group of three or more. Never in a pair.|Good: d5 d5 J / Good: b8 b8 J J / Not allowed: c3 J
Spot the mistake|One of these jokers is not allowed. Tap it.|Kong: d4 d4 d4 J / Pung: R R J / Pair: c7 !J|A pair needs two real tiles.
Reading the card|A line shows the groups and their suits. This one wants two flowers and a kong of the same number in each suit. You choose the number.|f1 f2 / d6 d6 d6 d6 / b6 b6 b6 b6 / c6 c6 c6 c6
Dragons belong to suits|Red goes with characters, green with bamboo and white with dots. Tap the dragon that matches this suit.|b2 b2 b4 b4 b4 / Choose: R !G P|Green dragon, green bamboo.
The passing round|Before play, everyone gives away three tiles to the right, then three across, then three to the left. You may do it all once more. Jokers are never passed.|You give: N c1 b9 / You get: d4 d4 f3
What to give away|Your best hand is even numbers in dots. Tap the tile to pass on.|d2 d2 d4 d4 d6 d8 d8 J !b7|It fits nothing here. And never give away a joker.
Your closest hands|The table always shows the three hands you are closest to. Pale tiles are the ones you still need. Keep two plans open for as long as you can.|d2 d2 d4 d4 / Still missing: d4 d6 d6
Play|Draw one, throw one. Any player may take a thrown tile for three, four or five alike, with jokers for what is missing. It must fit a hand on the card.|Mei throws: *b5 / You hold: b5 b5 J / [Kong!]
Pairs|You cannot claim a tile just to make a pair, unless it finishes your whole hand. So collect pairs early, by drawing and passing.|You hold: E / Ana throws: E / [Not yet]
Swapping jokers|If a joker lies in someone’s open group and you draw the real tile, swap them on your turn. The joker is yours.|On the table: d8 d8 J / You draw: *d8 / You get: *J
Hidden hands|Hands marked “hidden” may not claim anything except the very last tile. They are only pairs, so jokers do not help, and they are worth the most.|N N / E E / W W / S S / R R / G G / P P
Who pays|The thrower of the winning tile pays double. If you drew it, everybody pays double. A hand without any joker is worth twice as much.|[Worth 25: thrower 50, others 25]
About the card|The National Mah Jongg League prints a new card every year. That card belongs to them, so this table has its own, in the same style. What you learn here works with theirs too.|f1 f2 / N N N / E E E / W W W / S S S
A good habit|Jokers are for pungs and kongs, so spend your luck on the pairs. And when a hand needs a pair whose tiles are already thrown, change plans at once.|J J / d9 d9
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
  1103: [
    'Your hand is complete and worth two faan. You also have your own flower. Can you win?',
    'No, flowers do not help you reach three',
    'Yes, that makes three',
    'The hand itself needs three faan. Flowers only add to a hand that is already good enough.',
    'b1 b2 b3 d4 d5 d6 c2 c3 c4 / f1',
  ],
  1104: [
    'You claimed a chow. May you still bet riichi?',
    'No, the hand must be hidden',
    'Yes, when you are one tile away',
    'Riichi is a bet on a hidden hand. After a claim you need another yaku.',
    'Claimed: c4 c5 c6 / Hidden: b2 b3 b4 d5 d6 d7',
  ],
  1105: [
    'Your hand has stepped chows, worth six, and nothing else. Is that a win?',
    'No, two points are missing',
    'Yes, six is enough',
    'You need eight. All chows, or a hidden hand, would bring the missing two.',
    'b2 b3 b4 / d3 d4 d5 / c4 c5 c6',
  ],
  1106: [
    'How many sets does a finished hand have in Taiwan?',
    'Five and a pair',
    'Four and a pair',
    'Sixteen tiles in the hand and one more: five sets of three and a pair are seventeen.',
    'b1 b2 b3 / d4 d5 d6 / c7 c7 c7 / d8 d8 d8 / b6 b7 b8 / E E',
  ],
  1107: [
    'You hold one seven of dots and a joker. Is that a pair?',
    'No, a joker never makes a pair',
    'Yes, a joker can be anything',
    'Jokers work only in groups of three or more.',
    'd7 J',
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
