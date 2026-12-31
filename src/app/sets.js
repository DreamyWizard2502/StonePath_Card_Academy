// Every set in the house registers itself here from sets/<name>/catalog.js.
//
//   name        shown on the shelf            noun       what one piece is called
//   first       number of its first game      categories filter names, used by index
//   featured    [game number, one line]       art        (i, large) => svg for covers
//   scripts     (i) => files to load to play  engine     (i) => function (mode, x, y)
//   games       [{ name, category, players, about }]
//
// The full rules are long, so they wait in sets/<name>/rules.js until a table opens.
//
// An engine answers three calls: 'init' fills g, 'play' handles act(x, y), 'view' returns
// [table html, title, text, buttons, tip]. If it sets g.auto to a delay in milliseconds, the
// core calls 'step' after that long, which is how opponents take visible turns. Setting g.rolled
// marks a roll of the dice: it animates and cannot be undone.
//
// Game numbers are the keys of saved games, so a set keeps its first number forever and new
// games go at the end of its list.
const sets = {},
  catalog = {},
  gameIds = [],
  rules = {}
function addSet(key, set) {
  sets[key] = { key, noun: 'piece', ...set, ids: [] }
  set.games.forEach((game, n) => {
    const i = set.first + n
    catalog[i] = { ...game, set: key }
    sets[key].ids.push(i)
    gameIds.push(i)
  })
}
const setOf = (i) => sets[catalog[i].set]
