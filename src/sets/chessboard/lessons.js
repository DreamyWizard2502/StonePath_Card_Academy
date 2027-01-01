// Lessons for chess, checkers and friends. app/learn.js explains the format.
// "board <rows> *e4 !d5" lists the rows from the top. A number is that many empty squares.
// Chess: PNBRQK are yours and pnbrqk the rival's. Checkers: m and K are yours, r and k are not.
const chessStart = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
Object.assign(lessons, {
  400: `
The goal|Two armies face each other. You win by trapping the enemy king so that it cannot escape. You are White, at the bottom, and you move first.|board ${chessStart} *e8
Moving and taking|You take turns moving one piece. Land on an enemy piece and you capture it: it leaves the board. Two pieces of your own can never share a square.|board 8/8/8/3p4/8/3R4/8/8 *d5
The rook|The rook looks like a tower. It goes straight, up, down or sideways, as far as the way is clear.|board 8/8/8/8/3R4/8/8/8 *d8 *d1 *a4 *h4
The bishop|The bishop moves diagonally, as far as it likes. It always stays on squares of one color.|board 8/8/8/8/3B4/8/8/8 *a7 *h8 *a1 *g1
The queen|The queen moves like a rook and a bishop together. She is your strongest piece, so look after her.|board 8/8/8/8/3Q4/8/8/8 *d8 *d1 *a4 *h4 *a7 *h8 *a1 *g1
The king|The king takes one step in any direction. He may never step onto a square the enemy attacks.|board 8/8/8/8/3K4/8/8/8 *c5 *d5 *e5 *c4 *e4 *c3 *d3 *e3
The knight|The knight is the horse. It goes two squares straight and one to the side, like the letter L. It is the only piece that jumps over others.|board 8/8/8/8/3N4/8/8/8 *c6 *e6 *b5 *f5 *b3 *f3 *c2 *e2
Try the knight|Tap a square this knight can reach. Your own pawn is on one of them.|board 8/8/8/8/8/8/4P3/6N1 !f3 !h3|Two up and one to the side. The third square, e2, is taken by your pawn.
The pawns|Pawns step one square forward and never back. From where they start they may take two steps at once.|board 8/8/8/8/8/8/4P3/8 *e3 *e4
Pawns capture sideways|A pawn captures one square diagonally forward, not straight ahead. Anything right in front of it blocks it.|board 8/8/8/3ppp2/4P3/8/8/8 *d5 *f5
A new queen|If a pawn gets all the way across, it turns into a queen. That makes even a small pawn dangerous.|board 8/4P3/8/8/8/8/8/8 *e8
Check|When a piece attacks a king, that is check. The king must get out of it at once: step away, block the line or capture the attacker.|board 4k3/8/8/8/8/8/8/K3R3 *e8
Checkmate|If there is no way out of check, it is checkmate and the game is over. The king here is stuck behind his own pawns. Tap the square where your rook ends the game.|board 6k1/5ppp/8/8/8/8/8/4R1K1 !e8|The rook attacks along the back row, and the pawns leave the king nowhere to go. Checkmate!
Stalemate|Careful when you are winning. If the enemy is not in check but has no legal move, the game is a draw.|board k7/2Q5/1K6/8/8/8/8/8 *a8
Castling|Once per game the king may hide. He slides two squares toward a rook and the rook hops over him. Neither may have moved before, the way must be clear, and he may not pass through check.|board 8/8/8/8/8/8/8/4K2R *g1 *f1
What they are worth|Count like this when you trade: pawn 1, knight 3, bishop 3, rook 5, queen 9. Giving up a rook for a knight is a bad deal.|[Pawn 1, knight 3, bishop 3, rook 5, queen 9]
A good start|Put a pawn in the middle, bring out knights and bishops, then castle. Do not move the same piece again and again.|board r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R *e4 *f3 *c4
A good habit|Before every move, ask one question: what does my rival want to do next? Most games between beginners are lost to a piece left where it could simply be taken.|board 4k3/8/2n5/8/3Q4/8/8/4K3 *d4
`,
  401: `
The goal|This is chess with a second way to win. Checkmate still works. But if your king reaches one of the four middle squares, you win on the spot.|board ${chessStart}
The hill|The four squares are d4, e4, d5 and e5. They glow during the whole game.|board 8/8/8/8/8/8/8/4K3 *d4 *e4 *d5 *e5
Same pieces|Everything moves exactly as in chess. If chess is new to you, take that lesson first and come back.|board ${chessStart}
A king that walks|In chess the king hides. Here he is also a runner. Your king starts three steps from the hill, on e1, and so does your rival's.|board 4k3/8/8/8/8/8/8/4K3 *e2 *e3 *e4
Only if it is safe|The king may not step into check, not even to win. The rook guards the d squares. Tap the way to victory.|board 3r3k/8/8/8/8/4K3/8/8 !e4|e4 is not attacked, so your king steps up and wins.
Guard the hill|Pieces that attack the middle keep the enemy king away. Bishops, knights and pawns do it well.|board 4k3/8/8/8/4P3/2N5/8/4K3 *d5
Watch both kings|Count the steps each king needs. If your rival is one step from the hill, you must give check or guard the way right now. This rook guards both squares in front of the king.|board 8/8/4k3/R7/8/8/8/4K3 *d5 *e5
Trading queens|With the queens gone, kings can walk more freely. A trade that is dull in chess can win here.|board 3qk3/8/8/8/8/8/8/3QK3
A good habit|Do not open the way in front of your rival's king without a plan. And when yours is close, look every turn: can I step up now?|board 7k/8/8/8/8/3K4/8/8 *d4 *e4
`,
  402: `
The goal|Only pawns. Get one of yours to the far row, or take every enemy pawn, and you win. It is the best training for chess there is.|board 8/pppppppp/8/8/8/8/PPPPPPPP/8
Moving|A pawn goes one step forward. On its first move it may take two. It never goes back.|board 8/8/8/8/8/8/4P3/8 *e3 *e4
Capturing|A pawn captures one step diagonally forward. It cannot capture what is straight ahead.|board 8/8/8/3ppp2/4P3/8/8/8 *d5 *f5
Try a capture|Your pawn can take something. Tap the square it lands on.|board 8/8/8/1ppp4/2P5/8/8/8 !b5 !d5|Diagonally forward, to either side. The pawn right in front is only in the way.
Stuck|Two pawns nose to nose block each other. Neither can move until something changes beside them.|board 8/8/8/4p3/4P3/8/8/8
Protect each other|Place pawns side by side and one step back, like a staircase. If the front one is taken, the one behind takes back.|board 8/8/8/8/3P4/2P5/8/8 *d4
A free runner|A pawn with no enemy pawn ahead of it, on its own column or the ones beside it, cannot be stopped by pawns. Tap the runner.|board 8/8/8/p3P3/P7/8/8/8 !e5|Three more steps and it wins. The other pawn is blocked.
In passing|There is one odd rule. If an enemy pawn uses its double step to land right beside yours, you may take it on the very next move as if it had moved only one step. It is called en passant.|board 8/8/8/3pP3/8/8/8/8 *d6
Count the race|If both sides have a runner, count the steps. You need fewer, or the same number when it is your move.|board 8/8/8/4P3/p7/8/8/8 *e8 *a1
A good habit|Do not rush single pawns forward. Keep them in pairs, trade when you take back, and hold a spare pawn move for the moment everything is stuck.|board 8/8/8/8/2PP4/8/6P1/8 *g3
`,
  403: `
The goal|Take all of your rival's pieces, or leave them without a move. You are cream, at the bottom, and you start.|board 1r1r1r1r/r1r1r1r1/1r1r1r1r/8/8/m1m1m1m1/1m1m1m1m/m1m1m1m1
Dark squares only|Every piece stays on the dark squares for the whole game. The light ones are never used. The letters and numbers on the frame name each square: this piece stands on c3.|board 8/8/8/8/8/2m5/8/8
Moving|A normal piece is called a man. It moves one step diagonally forward, left or right.|board 8/8/8/8/8/2m5/8/8 *b4 *d4
Jumping|If an enemy piece is next to yours and the square behind it is empty, jump over it. The jumped piece comes off.|board 8/8/8/8/3r4/2m5/8/8 *e5
Try a jump|One of these can be jumped and the other has a friend behind it. Tap the square you land on.|board 8/8/8/6r1/3r1r2/4m3/8/8 !c5|You jump over the piece on the left. The one on the right is protected from behind.
Keep jumping|If you land and can jump again with the same piece, you keep going. Two or three in a single turn can decide a game.|board 8/8/8/8/5r2/8/3r4/2m5 *e3 *g5
You must jump|If a jump is possible you have to take it, even if you do not like where it leads. If there are several, you choose which.|board 8/8/8/8/1r1r4/2m5/8/8 *a5 *e5
Kings|A man that reaches the far row becomes a king. It gets a crown and its turn ends.|board 8/2m5/8/8/8/8/8/8 *b8 *d8
What kings do|A king moves and jumps both forward and backward, one step at a time. That makes it worth nearly two men.|board 8/8/8/4K3/8/8/8/8 *d6 *f6 *d4 *f4
Set a trap|Because jumping is forced, you can make your rival go where you want. Here you offered the man on d4. Red has to jump it and lands on c3. Then your man on b2 jumps twice.|board 8/8/8/2r1r3/3m4/4m3/1m6/8 *d4 *c3 *b2
Guard the back row|As long as men stand on your back row, no enemy can become a king there. Keep two or more at home for as long as you can.|board 8/8/8/8/8/8/8/m1m1m1m1 *c1 *g1
A good habit|Move toward the middle, where a man has two ways to go. At the edge it has only one. And before each move, check what your rival could jump next.|board 8/8/8/8/3m4/8/8/8 *c5 *e5
`,
  404: `
The goal|Checkers turned upside down. You want to lose! The first player with no pieces left, or with no legal move, wins.|board 1r1r1r1r/r1r1r1r1/1r1r1r1r/8/8/m1m1m1m1/1m1m1m1m/m1m1m1m1
Same moves|Men step diagonally forward and jump over enemies. Reach the far row and a man becomes a king. Nothing has changed there.|board 8/8/8/8/8/2m5/8/8 *b4 *d4
Jumps are forced|This is the heart of the game. If your rival can jump, they must. So you can make them take your pieces.|board 8/8/8/4r3/3m4/8/8/8 *c3
Offer one|Tap the square where your man has to be taken.|board 8/8/8/4r3/8/2m5/8/8 !d4|The red man must now jump over yours. One less for you.
Do not get caught|The rule works on you too. If you can jump, you must, and then your rival has one piece less to get rid of.|board 8/8/8/8/3r4/2m5/8/8 *e5
Give away several|The best offers make one enemy piece jump two or three of yours in a row.|board 8/8/5r2/4m3/8/2m5/8/8 *d4 *b2
Kings are a burden|A king can jump in every direction, so it is forced to take more often. Try not to make one.|board 8/2m5/8/8/8/8/8/8
Keep your freedom|A single last piece can be hard to give away. Two pieces near the enemy are easier to lose than one far off.|board 8/r7/8/8/8/8/8/6m1
A good habit|Before you offer a piece, look at where the enemy lands. If that forces you to jump back, it may not be a gift after all.|board 8/8/8/4r3/3m4/8/1m6/8 *c3
`,
  405: `
The goal|You lead four hounds and hunt one fox. Surround it so that it cannot move and you win. If the fox slips past you, it gets away.|board 3f4/8/8/8/8/8/8/h1h1h1h1
The fox|Your rival moves the fox, and it goes first. It steps one square diagonally, forward or back, on the dark squares.|board 8/8/8/4f3/8/8/8/8 *d6 *f6 *d4 *f4
The hounds|You move one hound per turn, one step diagonally forward. Hounds never go back, so every step counts.|board 8/8/8/8/8/2h5/8/8 *b4 *d4
No captures|Nobody takes anything in this game. A square with a piece on it is simply closed.|board 8/8/8/4f3/3h1h2/8/8/8
Trapped|The fox on b8 has two ways out, a7 and c7. Tap the move that closes the last one.|board 1f6/h7/3h4/8/8/8/8/8 !c7|No free square is left. You caught it.
Stay in line|A row of hounds side by side has no gap wide enough for the fox. Try to move so that the line is whole again after every second move.|board 8/8/8/4f3/8/h1h1h1h1/8/8
Gaps|Run ahead with one hound and you leave a hole behind it. The fox is always looking for exactly that.|board 8/8/3h4/4f3/8/8/8/h1h1h3 *d4 *f4
Use the edge|The fox has fewer ways to go at the edge of the board. Push it there.|board 8/f7/8/8/1h6/8/8/8 *b8 *b6
Do not waste steps|If your hounds run out of moves, the fox is free. Advance slowly and move the hound that is furthest back first.|board 8/8/8/2f5/8/2h1h1h1/1h6/8 *a3
A good habit|Before you move, find the fox's path to your home row. If your move opens it, choose another. With careful play, the hounds can always win.|board 8/8/3f4/8/8/h1h1h1h1/8/8
`,
})
Object.assign(quizzes, {
  400: [
    'The enemy king is attacked and has no way out. What is that?',
    'Checkmate, and you win',
    'Stalemate, and it is a draw',
    'In stalemate the king is not attacked. Here he is, and nothing helps.',
    'board 6k1/5ppp/8/8/8/8/8/4R1K1',
  ],
  401: [
    'Your king can step to e4, but an enemy rook guards it. May you?',
    'No, that is check',
    'Yes, reaching the hill wins at once',
    'A king may never step onto an attacked square.',
    'board 7k/8/8/8/r7/4K3/8/8 *e4',
  ],
  402: [
    'An enemy pawn stands right in front of yours. Can you take it?',
    'No, pawns capture diagonally',
    'Yes, by stepping onto it',
    'Straight ahead is only for moving, and only onto a free square.',
    'board 8/8/8/4p3/4P3/8/8/8',
  ],
  403: [
    'You could jump, but you would rather move another piece. What must you do?',
    'Jump',
    'Choose freely',
    'Jumping is not optional. With several jumps you may pick which one.',
    'board 8/8/8/8/3r4/2m3m1/8/8',
  ],
  404: [
    'You have no pieces left. Who wins?',
    'You',
    'Your rival',
    'In this game losing everything is the whole idea.',
    'board 8/r1r5/8/8/8/8/8/8',
  ],
  405: [
    'Can a hound step backward?',
    'Never',
    'Only when the fox is close',
    'Hounds only go forward. That is why you should not hurry.',
    'board 8/8/8/8/8/2h5/8/8 *b4 *d4',
  ],
})
Object.assign(sets.chessboard, {
  basics: `
Meet the board|The board has 64 squares, eight by eight, light and dark in turn. Set it up so that each player has a light square in the lower right corner.|board #400 8/8/8/8/8/8/8/8 *h1
Rows and columns|The columns have letters, a to h from the left. The rows have numbers, 1 to 8 from the bottom. They are written along the frame, so every square has a name.|board #400 8/8/8/8/8/8/8/8 *a1 *h8
Try naming one|Find e4. Go right to the fifth column, e, then up to the fourth row.|board #400 8/8/8/8/8/8/8/8 !e4|Column first, then row. You will see names like this in books and hints.
Checkers|A checkers set has 24 flat round pieces, twelve of each color. They stand and move only on the dark squares.|board #403 1r1r1r1r/r1r1r1r1/1r1r1r1r/8/8/m1m1m1m1/1m1m1m1m/m1m1m1m1
Chess pieces|A chess set has 32 pieces. Each side has eight pawns in front and eight bigger pieces behind them.|board #400 ${chessStart}
Setting up chess|From the corner inward: rook, knight, bishop. The queen goes on the square of her own color, and the king takes the last place.|board #400 ${chessStart} *d1 *d8
More than two games|Is chess the only game for this board? Far from it. With checkers, pawns or just five pieces you get games that take five minutes.|board #405 3f4/8/8/8/8/8/8/h1h1h1h1
Words you will hear|To capture is to take a piece off the board. A diagonal is a slanted line of squares that touch at the corners. A trade is when both sides lose a piece.|board #400 8/8/8/8/8/8/8/8 *a1 *b2 *c3 *d4 *e5 *f6 *g7 *h8
Tip: look before you move|Say what your rival could do next before you let go of a piece. This one habit wins more games than any clever plan.|board #403 8/8/8/4r3/8/2m5/8/8 *d4
Tip: own the middle|A piece in the middle reaches more squares than one at the edge. That is true in chess, checkers and nearly everything else.|board #400 8/8/8/3N4/8/8/8/N7 *c7 *e7 *b6 *f6 *b4 *f4 *c3 *e3
Tip: touch and move|In friendly games agree on this rule: if you touch a piece, you move it. It teaches you to think first. On this site you can use Undo instead.|board #403 8/8/8/8/8/2m5/8/8 *c3
`,
  ...duelLessons,
})
