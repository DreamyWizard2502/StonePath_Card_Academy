// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Mancala
  500: 'This is Kalah, the version most boxes teach. Each side has six pits of four stones and a store. Pick up every stone in one of your pits and drop them one at a time to the right, including your store but not your rival’s. End in your store and you go again. End in an empty pit of your own and you take that stone and all the stones opposite. When one side has no stones left, the other player keeps what remains on theirs: tap each pit to collect it. Most stones wins. Choose your rival next to the board. Normal looks a few moves ahead. Impossible knows the best move in every position. With perfect play on both sides, whoever starts wins by eight stones. Impossible starts, so it cannot lose. Start yourself and you have a chance, if you play almost perfectly.',
  // Oware
  501: 'Six pits each, four seeds in every pit. Pick up one of your pits and sow to the right, skipping the pit you started from. If the last seed brings an enemy pit to two or three, take them, and keep taking backward while the pits before it also hold two or three. A move that would take everything your rival has takes nothing. If your rival has no seeds you must give them some when you can. First to 25 wins. After sixty moves with nothing taken, each side keeps its own seeds.',
  // Nim
  502: 'Three rows hold 3, 4 and 5 stones. On your turn take as many as you like from one row, at least one. Whoever takes the last stone on the table wins.',
  // Gomoku
  503: 'Take turns placing one stone on an empty crossing of an 11 by 11 grid. The first to line up five or more in a row wins: across, down or diagonally. Stones never move. A full board is a draw.',
  // Nine Men’s Morris
  504: 'Place nine stones each, one at a time, on the crossings. Then take turns sliding one stone along a line to the next free crossing. Three in a row along a line is a mill, and making one lets you take an enemy stone. Stones in a mill are safe unless there are no others. With three stones left you may jump anywhere. Leave your rival with two stones, or with no move, to win. Fifty moves each with no mill is a draw.',
})
