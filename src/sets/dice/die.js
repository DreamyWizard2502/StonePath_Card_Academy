// One die on the table. look can hold fresh (just thrown), held, used, theirs or cup (hidden).
const words6 = ['', 'one', 'two', 'three', 'four', 'five', 'six'],
  roll = () => realDice.next(),
  rollMany = (n) => arr(n).map(roll)
function die(n, look = '', tap = '', name = '') {
  const tag = tap ? 'button' : 'span',
    label = (name ? name + ': ' : '') + (n ? words6[n] : 'hidden')
  return `<${tag} class="die ${look}${n ? '' : ' cup'}"${n ? ` data-n="${n}"` : ''} aria-label="${label}" ${tap ? `onclick="${tap}"` : ''} ${/held/.test(look) ? 'aria-pressed="true"' : ''}>${n ? `<b class="pips p${n}"></b>` : ''}</${tag}>`
}
const diceRow = (inner) => '<div class="dicerow">' + inner + '</div>'
const scoreline = (list) =>
  '<div class="scores">' +
  list.map(([name, n]) => `<div>${name}<b>${n.toLocaleString('en-US')}</b></div>`).join('') +
  '</div>'
const tally = (text) => '<div class="tally">' + text + '</div>'
const rollLabel = (n) => `Roll ${n} ${n === 1 ? 'die' : 'dice'}`
