// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Chess
  400: 'You are White and move first. Pawns go forward one, or two from their start, and capture diagonally. Rooks go straight, bishops diagonally, the queen both ways, knights in an L, the king one step. You may not leave your king attacked. Attack the king with no escape to win. Castling and en passant are allowed. A pawn that reaches the far side becomes a queen. No legal move without check is a draw, and so are three repeats, fifty quiet moves each or too few pieces to win.',
  // King of the Hill
  401: 'All the rules of chess, plus one more way to win: move your king safely onto one of the four middle squares, d4, e4, d5 or e5.',
  // Pawn Battle
  402: 'Each side has eight pawns and nothing else. Pawns go forward one, or two from their start, and capture diagonally forward. En passant is allowed. Reach the far row or take every enemy pawn to win. If the player to move is stuck, it is a draw.',
  // Checkers
  403: 'Play on the dark squares. Men move one step diagonally forward. Jump over an enemy piece into the empty square behind it to take it, and keep jumping with the same piece while you can. If you can jump, you must. A man that reaches the far row becomes a king, which also moves backward, and its turn ends. Take everything or leave your rival without a move to win. Forty quiet moves each is a draw.',
  // Giveaway Checkers
  404: 'Checkers turned around. The moves are the same and you must still jump when you can, but the first player with no pieces, or no legal move, wins.',
  // Fox and Hounds
  405: 'You play four hounds, your rival plays one fox, all on the dark squares. The fox starts. Hounds move one step diagonally forward and never back. The fox moves one step diagonally in any direction. Nobody captures. Trap the fox so it cannot move and you win. If the fox reaches your home row, or you run out of moves, it gets away.',
})
