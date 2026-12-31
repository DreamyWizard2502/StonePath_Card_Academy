// The full rules, shown by the Rules button. Each says which version of the game this is.
Object.assign(rules, {
  // Tic-Tac-Toe
  600: 'Take turns marking an empty square. You are X and go first. Three of your marks in a row, column or diagonal wins. A full grid with no line is a draw.',
  // Dots and Boxes
  601: 'The grid has sixteen boxes. Take turns drawing one line between two neighboring dots. Draw the fourth side of a box and it is yours, and you must draw again. When every line is drawn, most boxes wins.',
  // Hangman
  602: 'A word is hidden. Guess one letter at a time. Every place it appears is filled in. A letter that is not in the word costs a petal, and the flower has eight. Find the word before the petals run out.',
  // Battleships
  603: 'Both sides hide five ships on a ten by ten grid: lengths 5, 4, 3, 3 and 2, straight across or down. They may touch but not overlap. Take turns calling one square. You are told hit or miss, and when a ship is sunk. Sink all five first to win.',
})
