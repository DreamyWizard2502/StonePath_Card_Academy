// Domino lessons for someone who has never opened the box. app/learn.js explains the format.
// 6-4 is a tile standing up and ?? is face down. "board 5-6 6-6" is a line on the table.
// "board trains 9 You:9-4,4-2 West^:9-6 Mexican:9-1" is a Mexican Train table and ^ is a marker.
// "board foot 6-6 0:6-1 1:1-1" is a chicken foot: each tile names the one it touches, from 0.
// "board cross 5-5 r5-1 l5-3 u5-0 d5-2" is a spinner with tiles to its right, left, top and bottom.
Object.assign(lessons, {
  100: `
The goal|You and one rival take turns adding tiles to a line. Get rid of all your tiles first and you win.|board 3-6 6-4 4-4 4-1
The deal|You each take seven tiles and keep them hidden from each other. The other fourteen stay face down. That pile is called the boneyard.|Your tiles: 6-4 5-1 3-3 2-0 / Boneyard: ?? ?? ??
Who starts?|Whoever holds the highest double puts it down first. A double has the same number on both halves. If nobody has a double, the heaviest tile starts.|Highest double: *6-6 / Then: 5-5 4-4
Matching|Each new tile goes at an open end of the line. The halves that touch must show the same number.|board 6-6 *6-2
Two ends|The line has two ends and you may use either one. Here one end shows a 3 and the other a 5. Tap the tile you can play.|board 3-6 6-5 / Your tiles: 4-2 !5-1 6-0|The 5 on your tile meets the 5 at the end. After that, the open ends are 3 and 1.
The middle is closed|Only the two ends count. This line has a 6 in the middle, but you cannot build on it.|board 2-6 6-4 / [Open ends: 2 and 4]
Stuck? Draw|If nothing in your hand matches, take tiles from the boneyard one at a time until one fits. If the boneyard runs out, you pass.|Ends: 3-1 / Your tiles: 6-6 5-4 / Draw: *??
Blocked|Sometimes nobody can play and the boneyard is empty. Then you both count the dots you still hold. Those dots are called pips. Fewer pips wins.|You: 1-0 2-1 / [4 pips] / Rival: 6-3 / [9 pips]
Doubles first|A double only matches one number, so it is harder to play later. Both of these fit the 4. Tap the one to play first.|board 6-1 1-4 / Your tiles: !4-4 4-2|The double goes now. The 4-2 has two numbers, so it will find a place later.
A good habit|Keep a mix of numbers in your hand. If you can choose, play heavy tiles early and hold on to numbers you have several of.|Play early: 6-5 5-5 / Keep a mix: 3-1 4-2 5-0
`,
  101: `
The goal|Empty your hand before your rival does. This is the strict version: there is no drawing, so getting stuck really hurts.|board 5-2 2-2 2-6
The deal|You each take seven tiles. The other fourteen are put aside and never used. Nobody knows which ones they are.|Your tiles: 5-3 4-4 2-1 6-0 / Out of play: ?? ?? ??
The start|The highest double goes first. If nobody has a double, the heaviest tile does.|First tile: *5-5
Match an end|Touching halves must show the same number. Tap the tile that fits this line.|board 1-3 3-6 / Your tiles: 5-4 2-2 !6-4|The 6 end takes your 6. Now the ends are 1 and 4.
Passing|If nothing fits, you pass and your rival plays again. You keep passing until an end changes to something you hold.|Ends: 2-3 / Your tiles: 6-5 4-4 / [Pass]
Watch when they pass|A pass tells you something. If your rival passed when the ends were 3 and 5, they hold no 3s and no 5s.|board 3-1 1-5 / Rival passes: ?? ?? ??
Block them|Your rival has no 3s and no 5s. Tap the tile that leaves only those two numbers at the ends.|board 3-1 1-6 / Your tiles: !6-5 6-2|Now the ends are 3 and 5, and your rival has to pass again.
The end|The game stops when someone plays their last tile. If both players are stuck, whoever holds fewer pips wins.|You: 0-0 1-0 / [1 pip] / Rival: 5-4 / [9 pips]
A good habit|Count a number you want to block with. There are seven tiles with each number. If you hold five of them, you decide when that number is open.|Five of the seven 4s: 4-0 4-1 4-2 4-4 4-6
`,
  102: `
The goal|Here you score points during play, not only at the end. First to 100 points wins, usually over several hands.|board 5-6 6-6 6-0 / [First to 100]
How you score|After you play, add up the open ends. If the total is a multiple of five, you score that total. Five, ten, fifteen and twenty all count.|board 5-6 6-0 / [5 + 0 = 5 points]
Try it|The ends show 4 and 2. Tap the tile that makes them add up to five.|board 4-3 3-2 / Your tiles: 2-5 !2-1 4-6|The 2 end becomes a 1, and 4 + 1 = 5. The 2-5 would make 9 and the 4-6 would make 8.
Doubles count twice|A double lies crosswise at the end of the line, so both its halves are showing. This one counts 6, not 3.|board 4-3 *3-3 / [4 + 6 = 10 points]
The spinner|The first double of the hand is special. It is called the spinner, because in the end you can build from all four of its sides.|board cross *5-5
Two sides first|You start with the long sides, left and right. While one long side is open, the spinner still counts both halves.|board cross 5-5 r5-0 / [10 + 0 = 10 points]
Then the other two|Once both long sides are covered, the spinner stops counting. Now its two short ends are open for building too. They count only after a tile is there.|board cross 5-5 r5-1 l5-4 u5-0 / [1 + 4 + 0 = 5 points]
If you cannot play|Draw from the boneyard until something fits. If it is empty, you pass.|Your tiles: 6-4 3-3 / Draw: *??
Going out|Play your last tile and you also score the pips your rival is still holding, rounded to the nearest five. If play is blocked, the lighter hand scores the difference.|Rival holds: 6-4 3-1 / [14 pips → 15 points]
Your turn|The ends show 6 and 1. Tap the tile that scores.|board 6-2 2-1 / Your tiles: 1-3 6-5 !1-4 6-0|6 + 4 = 10. The others make 9, 6 and 1.
A good habit|Before you play, add the ends and ask which number would bring you to a multiple of five. The 5-0 is a handy tile: it swaps a 5 for a 0 and leaves the total a multiple of five.|board 5-1 1-5 / [10] / Play: *5-0 / [5]
`,
  103: `
The goal|Four people, two teams. You and North, across the table, are partners against West and East. Your team wins when either of you runs out of tiles.|North, your partner: ?? / You: ?? / West and East: ?? ??
The deal|All 28 tiles are dealt, seven each. There is nothing to draw, so everything you do not hold is in someone else's hand.|Your tiles: 6-6 5-3 4-2 4-0 3-1 2-2 1-0
Who starts|The player with the double six puts it down. Play then goes around the table: you, West, North, East.|First tile: *6-6
Matching|Touching halves must show the same number. If you cannot match either end, you pass.|board 6-6 6-1 *1-4
Listen to passes|When someone passes, they have neither of the numbers at the ends. Remember who passed on what.|board 2-6 6-5 / West passes: ?? / [West has no 2 and no 5]
Help your partner|North passed when a 5 was open, and West passed when a 2 was open. Tap the tile that helps your side.|board 2-6 6-5 / Your tiles: !5-2 2-4|Now both ends show a 2. North can play and West is stuck. Covering the 2 would have done the opposite.
Your strong number|If you hold many tiles of one number, keep opening it. Your partner will notice and leave it open for you.|Your 4s: 4-0 4-1 4-2 4-6
Do not block North|If the end North just made is a number North likes, build on the other end when you can.|North played: *3-1 / board 5-3 3-1 / [Leave the 1. Play on the 5]
Counting up|If all four players are stuck, both teams add up their pips. The lighter team wins.|You and North: 1-0 2-0 / [3] / West and East: 5-4 3-3 / [15]
A good habit|Play doubles and heavy tiles early, and think of both hands on your side as one. It does not matter which of you goes out.|Early: 5-5 6-5 / Later: 2-1 1-0
`,
  104: `
The goal|Run out of tiles before your rival. It looks like ordinary dominoes, but one rule is turned upside down.|board 6-3 4-2 5-1
Make seven|The halves that touch do not match. They have to add up to seven.|board 6-3 *4-2 / [3 + 4 = 7]
Three pairs|Only three pairs make seven: 6 and 1, 5 and 2, 4 and 3. Learn them and you know the game.|6-1 5-2 4-3
Try it|The ends show a 6 and a 2. Tap the tile that fits.|board 6-3 4-2 / Your tiles: 6-4 !5-3 2-2|The 2 needs a 5, and the 6 needs a 1. Only the 5-3 has one of them.
The matadors|Four tiles are special: the three that make seven on their own, and the double blank. They are called matadors and may go on any end.|*6-1 *5-2 *4-3 *0-0
Either way round|A matador may touch with either half. You choose which half stays open. Here the 5-2 could leave the 5 or the 2.|board 3-6 *5-2 / [Or turn it: 2-5]
A blank stops everybody|Nothing adds up to seven with a blank. Only a matador can go there. Tap one that works.|board 3-0 / Your tiles: 6-5 !6-1 4-0|The 6-1 is a matador, so the blank is no problem.
Doubles lie flat|A double is nothing special here. It lies along the line and counts once. After a 3-3 you need a 4.|board 1-4 *3-3 4-0
If you cannot play|Draw until something fits. The last two tiles always stay in the boneyard.|Your tiles: 6-5 5-5 / Draw: *?? / Stay: ?? ??
A good habit|Save your matadors. They are the only way past a blank, so the player who still has one at the end is rarely stuck.|Play early: 6-5 5-4 / Save: 0-0 6-1
`,
  105: `
The goal|Score points by making both ends of the line show the same number. First to 15 wins.|board 4-2 2-6 6-4 / [Both ends are 4]
The deal|Six tiles each. The lowest double starts, and because both its sides are the same, it scores two points straight away.|First tile: *1-1 / [2 points]
Double header|When your tile makes both ends the same, it is a double header. You score two points.|board 3-5 5-1 *1-3 / [3 and 3: 2 points]
Try it|The ends show a 2 and a 6. Tap the tile that makes them the same.|board 2-4 4-6 / Your tiles: 6-5 !6-2 4-1|The 6 goes on the 6, and now both ends are 2. Two points.
Triple header|If one of the two equal ends is a double, that is three of the same number. It is a triple header and scores three.|board *3-3 3-5 5-1 1-3 / [3-3 and 3: 3 points]
Try a triple|Both ends show a 4 already. Tap the tile that turns this into a triple header.|board 4-2 2-5 5-4 / Your tiles: 4-1 !4-4 6-2|The double lies across the end, and the other end is still a 4. Three points.
If you cannot play|Draw until something fits. The last two tiles stay in the boneyard.|Your tiles: 6-5 3-3 / Draw: *?? / Stay: ?? ??
Going out|Play your last tile and you score two more. If nobody can play, the hand with fewer pips scores them.|You: 1-0 / [1 pip, 2 points] / Rival: 6-4 / [10 pips]
A good habit|Before you leave two equal ends, look at your own doubles. Your rival may hold the double that makes it a triple.|board 5-1 1-5 / Danger: *5-5
`,
  106: `
The goal|This is the game of British pubs. Score with the ends of the line until you have exactly 61 points.|board 5-2 2-4 4-4 / [Exactly 61]
Add the ends|After every tile, add up the two ends. Here they make nine.|board 6-2 2-3 / [6 + 3 = 9]
Count fives and threes|If the total divides by three, you score one point for each three in it. If it divides by five, one point for each five.|[9 is three threes: 3 points] / [10 is two fives: 2 points]
Try it|The ends show a 4 and a 1. Tap the tile that makes them add up to six, which is two threes.|board 4-3 3-1 / Your tiles: !1-2 1-3 4-0|4 + 2 = 6, and you score 2. The others make 7 and 1.
Doubles count twice|A double lies across the end, so both halves count.|board 4-1 1-3 *3-3 / [4 + 6 = 10: 2 points]
The magic fifteen|Fifteen is five threes and also three fives. That is eight points, the best score there is.|board *6-6 6-2 2-3 / [12 + 3 = 15: 8 points]
Try for eight|The left end is a double five, so it counts ten. Tap the tile that makes fifteen.|board 5-5 5-1 1-4 / Your tiles: 4-2 !4-5 4-4|10 + 5 = 15. Five threes and three fives make eight points.
No drawing|You have seven tiles and that is all. If nothing fits, you pass.|Ends: 2-3 / Your tiles: 6-5 4-4 / [Pass]
Exactly 61|At the end the score has to fit. With 59 points you need exactly two. A bigger score does not count.|[59 + 2 = 61, you win] / [59 + 8 is too many, no score]
A good habit|Learn the totals that score: 3, 5, 6, 9, 10, 12, 15, 18 and 20. All the others score nothing, so leave your rival far away from a fifteen.|[3 and 5: 1 point] / [6 and 10: 2 points] / [9: 3 points] / [12 and 20: 4 points] / [18: 6 points] / [15: 8 points]
`,
  107: `
The goal|Get rid of your tiles by building a train. Each round you count the pips you could not play, and the lowest total wins.|board trains 9 You:9-4,4-2,2-6
A bigger box|This game uses a double-nine set. The numbers go up to nine, so there are 55 tiles.|9-9 9-8 8-7 7-7 / [9, 8 and 7 pips]
The middle|The double of the round lies in the middle. Every train starts from it. In the first round that is the double nine.|board trains 9 You: West: East: Mexican:
Your own train|Your first tile has to match the middle. Then each tile matches the one before it, just like in other domino games.|board trains 9 You:9-4,*4-2 West: East: Mexican:
Try it|Your train ends in a 2. Tap the tile that goes on it.|board trains 9 You:9-4,4-2 / Your tiles: 9-5 !2-7 6-3|The 2 meets the 2, and your train now ends in a 7.
The Mexican train|One more train belongs to everybody. It starts from the middle as well, and anyone may add to it in their turn.|board trains 9 You:9-4 West:9-1 East:9-6 Mexican:*9-3
Stuck? Draw one|If nothing fits, draw one tile. Play it if you can. If not, your turn is over.|Your tiles: 6-6 8-1 / Draw: *??
Your train opens|When you had to pass, your train gets a marker. Now everyone may add to it, until you play on it yourself.|board trains 9 You^:9-4,4-2 West:9-1 East:9-6 Mexican:9-3
Use an open train|West had to pass, so their train is open. Your own train needs a 5, the Mexican one a 3. Tap the tile you can play.|board trains 9 You:9-5 West^:9-1,1-6 East:9-8 Mexican:9-3 / Your tiles: 7-2 !6-4 8-4|The 6 fits on the train of West. You may not use the 8-4, because East’s train is closed.
Cover your doubles|A double has to be covered straight away. If you play one, you go again and put a tile on it.|board trains 9 You:9-4,4-4,*4-7
If you cannot cover it|Draw one tile. If that does not help, the next player must cover your double before doing anything else.|board trains 9 You^:9-4,*4-4 West:9-1 East:9-6 Mexican:9-3
Plan your train|At the start, look for the longest chain in your hand and keep it together. Everything else is for the other trains.|Your train: 9-5 5-2 2-8 8-3 / For other trains: 7-6 4-1
A good habit|Spend the tiles outside your chain first, while the Mexican train has room. Your own train can wait, because nobody else may use it.|Early: 7-6 / Later: 9-5 5-2
`,
  108: `
The goal|Get rid of your tiles on a line that grows like a tree. Each round you count the pips you still hold, and the lowest total wins.|board foot 6-6 0:6-1 0:6-3 0:6-4 0:6-2 1:1-5
The first double|The double of the round lies in the middle. The first four tiles all have to go on it.|board foot 6-6 0:6-1 0:6-3
Then every end is open|After those four, match any open end you like. This table has four of them. Tap the tile you can play.|board foot 6-6 0:6-1 0:6-3 0:6-4 0:6-2 / Your tiles: 5-5 !3-5 6-0|The 3 meets the 3. The 6 in the middle is closed now.
Chicken foot!|When somebody plays a double, everything stops. The double needs three tiles on its other side, like the toes of a chicken.|board foot 6-6 0:6-1 0:6-3 0:6-4 0:6-2 1:*1-1
Fill the toes|Until the foot is complete, nobody may play anywhere else. Tap the tile you may play.|board foot 6-6 0:6-1 0:6-3 0:6-4 0:6-2 1:1-1 / Your tiles: 3-5 !1-4 2-2|Only tiles with a 1 count now. The 3-5 has to wait.
One line becomes three|With three toes the foot is done. Now each toe is a new end, and there are more places to play than before.|board foot 6-6 0:6-1 0:6-3 0:6-4 0:6-2 1:1-1 5:1-4 5:1-0 5:1-5
Stuck? Draw one|If nothing fits, draw one tile. Play it if you can. Otherwise pass.|Your tiles: 2-0 5-5 / Draw: *??
The end of a round|Somebody runs out, or nobody can play. Everyone else adds up the pips in their hand. Then the next double starts a new round.|You: 2-0 / [2 points] / West: 6-5 4-4 / [19 points]
Seven rounds|The rounds start with the double six, then the double five, and so on down to the double blank. The lowest total wins.|6-6 5-5 4-4 3-3 2-2 1-1 0-0
A good habit|Play a double when you hold another tile with that number. Then you can fill a toe yourself while the others have to draw.|Good together: 4-4 4-1 4-6
`,
})
Object.assign(quizzes, {
  100: [
    'The ends show 2 and 5. Which tile can you play?',
    'The 5-3',
    'The 6-4',
    'One half has to match an open end. The 5 does. Neither 6 nor 4 is open.',
    'board 2-6 6-5',
  ],
  101: [
    'Your rival passes while the ends are 1 and 4. What do you know?',
    'They hold no 1s and no 4s',
    'They hold only doubles',
    'Anyone who has a match must play it, so a pass gives both numbers away.',
    'board 1-3 3-4',
  ],
  102: [
    'The ends are a 4 and a crosswise 3-3. What do you score?',
    '10',
    'Nothing, because 4 + 3 = 7',
    'A double at the end counts both halves: 4 + 3 + 3 = 10.',
    'board 4-3 3-3',
  ],
  103: [
    'North plays their last tile while you still hold three. Who wins?',
    'Your team',
    'Nobody yet',
    'You win together. As soon as one partner is out, the team has won.',
    'North: 2-1 / You: ?? ?? ??',
  ],
  104: [
    'An end shows a blank. What can go there?',
    'Only a matador',
    'Any other blank',
    'Nothing makes seven with zero, so only a 6-1, 5-2, 4-3 or 0-0 fits.',
    'board 3-0',
  ],
  105: [
    'One end is a double five, the other end is a five. What do you score?',
    'Three points',
    'Ten points',
    'Three equal halves at the ends make a triple header, and that is three points.',
    'board 5-5 5-2 2-5',
  ],
  106: [
    'The ends add up to fifteen. What do you score?',
    'Eight points',
    'Fifteen points',
    'Fifteen is five threes and three fives: 5 + 3 = 8.',
    'board 6-6 6-2 2-3',
  ],
  107: [
    'You cannot play, and the tile you draw does not fit. What happens?',
    'Your train opens to everyone',
    'You draw until something fits',
    'You draw only once. Then your train carries a marker until you play on it again.',
    'board trains 9 You^:9-4,4-2 West:9-1 East:9-6 Mexican:9-3',
  ],
  108: [
    'West plays a double two. What can you play?',
    'Only a tile with a 2',
    'Anything that matches an open end',
    'The foot needs three toes before anyone may play somewhere else.',
    'board foot 6-6 0:6-2 0:6-3 0:6-4 0:6-1 1:2-2',
  ],
})
Object.assign(sets.dominoes, {
  basics: `
Meet the tiles|A domino is a flat tile with a line across the middle. Each half shows a number of dots, from none up to six. This is a six-four.|*6-4
The dots are pips|Dots on dominoes are called pips. No dots at all is called a blank and counts as zero.|6-5 3-0 *0-0 / [11 pips, 3 pips, 0 pips]
The whole set|There are 28 tiles. Every pair of numbers appears exactly once, so there is only one six-four in the box. Each number is on seven different tiles.|All the 2s: 2-0 2-1 2-2 / 2-3 2-4 2-5 2-6
Doubles|A tile with the same number on both halves is a double. In a line, doubles lie crosswise so everyone can spot them.|board 4-1 *1-1 1-3
Try reading one|Tap the five-two. It does not matter which half is on top.|5-3 !2-5 5-5 2-0|Right. A tile reads the same both ways, so two-five and five-two are one tile.
Words you will hear|Shuffling is called washing: spread the tiles face down and swirl them around. The spare pile is the boneyard. To knock or rap means to pass.|Boneyard: ?? ?? ?? ?? / Your tiles: 6-1 3-3 2-0
How to build a line|You add tiles at the ends of a line, and the halves that touch must match. That one idea is in nearly every domino game.|board 2-5 5-6 *6-1
Tip: stand them up|At a real table, stand your tiles on edge facing you, sorted by number. Then you see at a glance what you have many of and what you lack.|4-0 4-1 4-5 / 2-2 2-6
Tip: count to seven|Seven tiles carry each number. If you can see six 3s on the table and in your hand, you know exactly which one is missing.|3-0 3-1 3-2 3-3 3-4 3-5 / Missing: *3-6
Tip: watch, do not just play|Look at what others pass on and which numbers they play a lot. After a few turns you can guess half their tiles.|They passed on: 6-2 / [No 6 and no 2]
`,
  piece: (name, tap, look) =>
    name === '??' ? bone(null, null, 'up', tap, look) : bone(+name[0], +name[2], 'up', tap, look),
  diagram(row, solved) {
    const words = row.split(' '),
      pair = (text) => [+text[0], +text[2]]
    if (words[0] === 'trains')
      return drawRails(
        +words[1],
        words.slice(2).map((word) => {
          const [name, list] = word.split(':')
          return {
            name: name.replace('^', ''),
            open: name.endsWith('^'),
            glow: list.includes('*'),
            tiles: list ? list.replace('*', '').split(',').map(pair) : [],
          }
        }),
        true,
      )
    if (words[0] === 'foot') {
      const nodes = [{ t: pair(words[1]), up: -1 }]
      let glow = -1
      for (const word of words.slice(2)) {
        const [up, tile] = word.split(':')
        if (tile[0] === '*') glow = nodes.length
        nodes.push({ t: pair(tile.replace('*', '')), up: +up })
      }
      // A double without all its toes comes first.
      const need = nodes.findIndex((n, i) => isPair(n.t) && footRoom(nodes, i) > 0)
      return drawFoot(nodes, need < 0 ? null : need, undefined, glow, true)
    }
    if (words[0] !== 'cross')
      return (
        '<div class="run28">' +
        words
          .map((word) => {
            const mark = '*!'.includes(word[0]) ? word[0] : '',
              [a, b] = pair(word.slice(mark.length))
            return bone(
              a,
              b,
              a === b && id !== 104 ? 'up' : 'flat',
              '',
              mark === '*' || (mark && solved) ? 'glow' : '',
            )
          })
          .join('') +
        '</div>'
      )
    const arms = [[], [], [], []]
    let root,
      glow = ''
    for (const word of words.slice(1)) {
      const k = 'rlud'.indexOf(word[0])
      if (k < 0) {
        if (word[0] === '*') glow = 'glow'
        root = pair(word.replace('*', ''))
      } else arms[k].push(pair(word.slice(1)))
    }
    const { spots, width } = layLine(root, arms, 14, true),
      top = Math.min(...spots.map((s) => s.y - s.h / 2)),
      low = Math.max(...spots.map((s) => s.y + s.h / 2)),
      u = `calc(min(100cqw, 380px) / ${width})`
    return `<div class="line28 cross28"><div style="--u:${u};position:relative;margin:auto;width:calc(var(--u) * ${width});height:calc(var(--u) * ${low - top})">${spots
      .map((s) =>
        drawTile(
          s,
          `left:calc(var(--u) * ${s.x - s.w / 2 + width / 2});top:calc(var(--u) * ${s.y - s.h / 2 - top});width:calc(var(--u) * ${s.w})`,
          s.arm < 0 ? glow : '',
        ),
      )
      .join('')}</div></div>`
  },
})
