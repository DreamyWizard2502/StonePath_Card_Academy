// Coin lessons. app/learn.js explains the format. H and T are coins showing heads or tails and ?
// one not flipped yet. In Swap the Coins p is a penny, d a dime and _ the gap.
Object.assign(lessons, {
  900: `
The goal|You and your rival each pick a pattern of three flips. One coin is flipped again and again. If your pattern shows up first, you score.|You: H H T / Rival: T H H
Choosing|There are eight patterns, from three heads to three tails. You may not pick the one your rival has.|H H H / H T H / T T H
Flipping|After each flip, look at the last three coins. They have to match your pattern in the same order.|Your pattern: H T T / Flips: T T *H *T *T
Did it come up?|Your pattern is tails, tails, heads. Tap the coin that completes it.|Your pattern: T T H / Flips: H T H T T !H|Tails, tails, heads. Your point!
Equal, but not fair|With three flips, every pattern is equally likely. But here two patterns race each other, and that changes everything.|H H H / T H H
An extreme case|Say your rival picks three heads. Pick tails, heads, heads. Unless the first three flips are all heads, some tail comes before their run, and you get there first. You win 7 times out of 8.|Rival: H H H / You: *T H H
The trick|Whoever chooses second can always get ahead. Take the opposite of their middle coin, then add their first two.|Rival: H *T T / You: *H H T
Try it|Your rival picked tails, tails, heads. Tap the first coin of your answer: the opposite of their middle one.|Rival: T *T H / Your first coin: !H T|Now add their first two, T and T. Heads, tails, tails wins three times out of four.
When you go first|You are at a disadvantage, so limit the damage. Patterns such as heads, tails, tails lose less often than three alike.|Fair enough: H T T / Poor: H H H
A good habit|At a real table, be polite and let the other person choose first. They will thank you, and you will win about three games in four.|Rival: ? ? ? / You: ? ? ?
`,
  901: `
The goal|You both choose heads or tails in secret and show at the same time. If the coins differ, you score. If they match, your rival does. First to ten.|You: H / Rival: T / [Different: your point]
A round|Choose a side. Your rival has already chosen. Then both coins are shown.|You: ? / Rival: ?
Who scores?|Your rival shows tails. Tap the coin you need to win the round.|Rival: T / You: !H T|Heads and tails differ, so the point is yours.
It is not luck|A real flip is luck. But here you choose, and people have habits. Your rival is watching for yours.|You so far: H T H T H T / [What comes next?]
The common mistake|Most people switch too often because it feels random. Real coins repeat themselves about half the time.|Feels random: H T H H T H / Is random: H H H T T H
Streaks are fine|Three or four of the same in a row happen all the time with a real coin. Do not be afraid of them.|T T T T H H T
Read your rival|It works both ways. If your rival expects heads after two tails, do the opposite of what they expect.|You so far: T T / They expect: H / Play: *T
The perfect plan|If you truly choose at random, nobody can do better than even against you. You cannot be read.|[Half heads, half tails, no pattern]
A good habit|Take your choice from something outside your head, like the second hand of a clock. Even means heads, odd means tails.|[34 seconds: heads]
`,
  902: `
The goal|Three pennies stand on the left and three dimes on the right, with one gap between them. Make them trade sides.|board p p p _ d d d / board d d d _ p p p
Who moves where|Pennies only move to the right. Dimes only move to the left. Nobody ever goes back.|board *p *p *p _ d d d
Sliding|A coin right next to the gap can slide into it.|board p p *p _ d d d / board p p _ p d d d
Jumping|A coin can also jump over one coin of the other kind if the gap is right behind it.|board p p _ p *d d d / board p p d p _ d d
Try a jump|Tap the coin that can jump into the gap.|board p p !p d _ d d|The penny hops over the dime. Pennies always go right.
No jumping your own|A coin cannot jump over its own kind. Two pennies side by side with dimes right in front can block everything.|board p p d d _ p d
Keep them mixed|The secret is to alternate: penny, dime, penny, dime. Whenever a jump keeps them alternating, jump.|board p _ p d p d d
Slide or jump?|Tap the coin to move. Think about what keeps pennies and dimes alternating.|board p p d p _ !d d|Slide the dime. Now penny and dime alternate, and jumps open up one after another.
Fifteen moves|The whole swap takes fifteen moves: nine jumps and six slides. If you get stuck, go back a few steps.|board d d d _ p p p / [15 moves]
A good habit|You do not need to learn the moves by heart. Before each slide, just ask: will two of a kind end up side by side in the middle? If so, find another move.|board d p d p d p _
`,
})
Object.assign(quizzes, {
  900: [
    'Your rival picks heads, heads, heads. What is your best answer?',
    'Tails, heads, heads',
    'Tails, tails, tails',
    'Opposite of their middle coin, then their first two. It wins 7 times in 8.',
    'Rival: H H H',
  ],
  901: [
    'You played H, T, H, T, H. What does a clever rival expect next?',
    'Tails',
    'Heads',
    'You have switched every time. So this is a good moment to repeat.',
    'You so far: H T H T H',
  ],
  902: [
    'Can a penny move to the left?',
    'Never',
    'Yes, by jumping',
    'Pennies go right and dimes go left. That is why the order matters.',
    'board p p _ p d d d',
  ],
})
Object.assign(sets.coins, {
  basics: `
What you need|A little change from your pocket. One coin is enough for many games. For others you want a few of two kinds, like pennies and dimes.|H T
Heads and tails|The side with a face is called heads. The other side is tails. Here they are marked H and T.|Heads: *H / Tails: *T
Flipping|Rest the coin on your thumb, flick it up so it spins, then catch it and lay it flat. Only the side facing up counts.|Up in the air: ?
What are the odds?|Heads and tails are equally likely. The coin has no memory. After five heads, tails is still only one chance in two.|H H H H H ?
Read the row|Flips are read from left to right. Tap the first tails.|H H !T H T|The third flip. The order matters in a lot of coin games.
Words you will hear|A toss is a flip. A streak or run is the same side several times in a row. To call it is to say heads or tails while the coin is in the air.|A streak: H *T *T *T H
Tip: a fair start|Any game can begin with a toss. One player flips, the other calls. Nobody can complain about who goes first.|?
Tip: fair with a bad coin|If you do not trust a coin, flip it twice. Heads then tails means one player, tails then heads the other. If both are the same, start over. It is fair even with a bent coin.|You: H T / Me: T H / Again: H H
Tip: slide, do not lift|In sliding puzzles, keep one finger on the coin and push it. You will see mistakes sooner, and you can slide back to try again.|H H ? T T
About these coins|The coin here uses your device's secure random numbers. No one can predict it, not even your rival.|? ? ?
`,
  piece: (name, tap, look) => {
    if (!/^[HT?]$/.test(name)) throw Error('Unknown coin ' + name)
    return coin2(name === '?' ? null : +(name === 'T'), look, tap)
  },
  diagram(row, solved) {
    const asks = row.includes('!') && !solved
    return `<div class="track">${row
      .split(' ')
      .map((word) => {
        const mark = '*!'.includes(word[0]) ? word[0] : '',
          name = word.slice(mark.length),
          kind = { p: 'penny', d: 'dime', _: '' }[name],
          tag = asks && kind ? 'button' : 'div'
        if (kind == null) throw Error('Unknown coin ' + word)
        return `<div class="cell">${kind ? `<${tag} class="card man ${kind} ${mark === '*' || (mark && solved) ? 'glow' : ''}" aria-label="${kind}" ${asks ? `onclick="lessonTap(${mark === '!'},this)"` : ''}>${kind === 'penny' ? '1¢' : '10¢'}</${tag}>` : ''}</div>`
      })
      .join('')}</div>`
  },
})
