// Step-by-step lessons. Each set brings its own text in lessons.js and registers it here.
// A step is title | words | table | feedback. Table rows are split by " / ", with an optional
// "Label:". Marks: *piece glows, !piece is the one to tap. Words in [brackets] are signs.
// A row that starts with "board " is drawn by the set's diagram function.
const lessons = {},
  quizzes = {}
const parseSteps = (text) =>
  text
    .trim()
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
function lessonSteps(i) {
  const primers = setOf(i).primers || {}
  return lessons[i].split(/(@[a-z]+)/).flatMap((part) => {
    const text = (primers[part] || part).trim()
    return text ? parseSteps(text) : []
  })
}
// Does this table have something to tap? A "!" at the end of a word on a sign does not count.
const asksTap = (board) => /(^| )!\S/.test(board)
function lessonTable(board, solved) {
  const asks = asksTap(board),
    { piece, diagram } = setOf(id)
  return board
    .split(' / ')
    .map((row) => {
      if (row[0] === '[') return '<div class="sign">' + row.slice(1, -1) + '</div>'
      if (row.startsWith('board ')) return diagram(row.slice(6), solved)
      const cut = row.lastIndexOf(': '),
        name = cut < 0 ? '' : row.slice(0, cut),
        tokens = (cut < 0 ? row : row.slice(cut + 2)).trim().split(/\s+/),
        pickable = asks && !solved && (!board.includes(' / ') || asksTap(row))
      return (
        '<div class="line">' +
        (name ? '<span class="cap">' + name + '</span>' : '') +
        '<div class="hand">' +
        tokens
          .map((token) => {
            const mark = '*!'.includes(token[0]) ? token[0] : ''
            return piece(
              token.slice(mark.length),
              pickable ? 'lessonTap(' + (mark === '!') + ',this)' : '',
              mark === '*' || (solved && mark === '!') ? 'glow' : '',
            )
          })
          .join('') +
        '</div></div>'
      )
    })
    .join('')
}
let course,
  stepNo = 0,
  solved = false,
  lessonNo = 0
function showLesson(i, fromBasics = !data.basics[catalog[i].set]) {
  id = i
  lessonNo++
  course = [
    ...(fromBasics ? parseSteps(setOf(i).basics).map((s) => ({ s, part: 'The basics' })) : []),
    ...lessonSteps(i).map((s) => ({ s, part: catalog[i].name })),
    { part: 'Quick check' },
  ]
  goStep(0)
}
function goStep(n) {
  // Finishing or skipping the basics of a set once is enough. A button brings them back.
  if (course[n].part !== 'The basics' && !data.basics[catalog[id].set]) {
    data.basics[catalog[id].set] = true
    save()
  }
  stepNo = n
  solved = false
  drawStep()
}
function drawStep() {
  const { s, part } = course[stepNo],
    name = catalog[id].name,
    basicsLeft = course.filter((c) => c.part === 'The basics').length,
    last = !s,
    quiz = quizzes[id],
    asks = s && asksTap(s[2])
  const dots =
    '<div class="dots" aria-hidden="true">' +
    course.map((c, i) => '<i class="' + (i <= stepNo ? 'on' : '') + '"></i>').join('') +
    '</div>'
  const say = last ? quiz[0] : s[1]
  motion.paint(
    app,
    head(name, btn('Play now', 'enter(' + id + ')')) +
      '<div class="stage" data-live="lesson over"><div class="felt lesson ' +
      (setOf(id).felt || '') +
      '" ' +
      mat(id) +
      '>' +
      (!last ? lessonTable(s[2], solved) : quiz[4] ? lessonTable(quiz[4]) : setOf(id).sample(id)) +
      '</div><div class="aside">' +
      dots +
      '<div class="eyebrow">' +
      part +
      ' · Step ' +
      (stepNo + 1) +
      ' of ' +
      course.length +
      '</div><h2>' +
      (last ? 'One last question' : s[0]) +
      '</h2><p class="say" aria-live="polite">' +
      say +
      '</p>' +
      (last && !solved
        ? '<div class="actions" id="choices">' +
          (lessonNo % 2 ? [true, false] : [false, true])
            .map((ok) => btn(quiz[ok ? 1 : 2], 'lessonAnswer(' + ok + ')'))
            .join('') +
          '</div>'
        : '') +
      '<div id="feedback">' +
      (solved
        ? note('Correct', last ? quiz[3] : s[3])
        : asks
          ? note('Your turn', 'Tap it on the table.')
          : '') +
      '</div><div class="actions">' +
      btn('Back', 'goStep(' + (stepNo - 1) + ')', 'outline', !stepNo) +
      (last
        ? solved
          ? btn(
              'Play with coaching →',
              classicIds.includes(id) ? 'enter(' + id + ')' : 'enter(' + id + ',true)',
              'primary',
            )
          : ''
        : btn(
            asks && !solved ? 'Skip' : 'Next →',
            'goStep(' + (stepNo + 1) + ')',
            asks && !solved ? 'outline' : 'primary',
          )) +
      '</div><div class="actions quiet">' +
      (part === 'The basics'
        ? btn('I know this, skip to ' + name, 'goStep(' + basicsLeft + ')')
        : basicsLeft
          ? ''
          : btn('Never used these? Start with the basics', 'showLesson(' + id + ',true)')) +
      '</div></div></div>',
    'lesson' + id + '.' + lessonNo,
  )
}
function lessonTap(ok, el) {
  if (!ok) {
    motion.nudge(el)
    $('feedback').innerHTML = note(
      'Not that one',
      'Have another look at the text above and try again.',
    )
    return
  }
  solved = true
  drawStep()
  tableCue('success')
}
function lessonAnswer(ok) {
  if (!ok) {
    const quiz = quizzes[id]
    $('feedback').innerHTML = note('Not quite', quiz[3] + ' Try again.')
    tableCue('no')
    return
  }
  solved = true
  data.lessons[id] = true
  save()
  drawStep()
  tableCue('success')
}
