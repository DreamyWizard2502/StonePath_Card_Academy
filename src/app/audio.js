// Plays short recordings of real cards, wood, tiles, dice, glass, coins and pencil.
// scripts/sounds.py mixes them into sounds.mp3 and prints this table of [start, length] in seconds.
const clips = {
  wood: [
    [0.1, 0.2],
    [0.36, 0.2],
    [0.62, 0.2],
    [0.88, 0.2],
  ],
  cardPlace: [
    [1.14, 0.24],
    [1.44, 0.24],
    [1.74, 0.24],
    [2.04, 0.24],
  ],
  cardSlide: [
    [2.34, 0.24],
    [2.64, 0.24],
    [2.94, 0.24],
    [3.24, 0.24],
  ],
  tile: [
    [3.54, 0.16],
    [3.76, 0.16],
    [3.98, 0.16],
    [4.2, 0.16],
  ],
  dice: [
    [4.42, 0.55],
    [5.03, 0.55],
    [5.64, 0.55],
    [6.25, 0.55],
  ],
  stone: [
    [6.86, 0.2],
    [7.12, 0.2],
    [7.38, 0.2],
    [7.64, 0.2],
  ],
  coin: [
    [7.9, 0.34],
    [8.3, 0.3],
    [8.66, 0.3],
  ],
  pencil: [
    [9.02, 0.24],
    [9.32, 0.24],
    [9.62, 0.24],
  ],
  no: [[9.92, 0.2]],
  hint: [[10.18, 0.75]],
  success: [[10.99, 0.9]],
  win: [[11.95, 1.3]],
}
// What each set is made of: [clip, speed, volume]. Sets that are not listed are cards.
const wood = ['wood', 1, 1],
  ivory = ['tile', 1, 1],
  materials = {
    dominoes: ivory,
    mahjong: ivory,
    backgammon: wood,
    chessboard: wood,
    dreidel: wood,
    dice: ['wood', 1.2, 0.8],
    matchsticks: ['wood', 1.5, 0.6],
    stones: ['stone', 1, 1],
    marbles: ['stone', 1.15, 1],
    coins: ['coin', 1, 1],
    paper: ['pencil', 1, 1],
  },
  rolls = { coins: 'coin', dreidel: 'wood' }

export async function createEffects(context) {
  const file = await fetch(
      new URL('sounds.mp3' + new URL(import.meta.url).search, import.meta.url),
    ),
    sheet = await context.decodeAudioData(await file.arrayBuffer()),
    samples = sheet.getChannelData(0),
    out = context.createGain(),
    last = {},
    recent = {}
  out.gain.value = 0.9
  out.connect(context.destination)
  // Some decoders add a little silence in front. The first clip is a sharp knock: line up with it.
  const shift = samples.findIndex((v) => Math.abs(v) > 0.03) / sheet.sampleRate - clips.wood[0][0],
    early = Math.max(-0.05, Math.min(0.1, shift))
  // No two hits in a row are the same recording, pitch or loudness, just as at a real table.
  function hit(name, volume = 1, delay = 0, speed = 1) {
    const list = clips[name],
      source = context.createBufferSource(),
      gain = context.createGain()
    let n = Math.floor(Math.random() * list.length)
    if (n === last[name]) n = (n + 1) % list.length
    last[name] = n
    source.buffer = sheet
    if (list.length > 1) {
      speed *= 0.96 + Math.random() * 0.08
      volume *= 0.82 + Math.random() * 0.18
    }
    source.playbackRate.value = speed
    gain.gain.value = volume
    source.connect(gain).connect(out)
    source.start(context.currentTime + delay, list[n][0] + early, list[n][1])
  }
  // kit is the set being played, delay the time a piece needs to land, volume lower for a rival.
  return (type, kit, delay = 0, volume = 1) => {
    // Dice and sown stones: one knock for every time one lands, as hard as it hit.
    if (type === 'throw') {
      for (const [at, force] of delay)
        hit(
          kit === 'stones' ? 'stone' : 'wood',
          volume * (0.12 + force * 0.8),
          at,
          kit === 'stones' ? 1 : 1.3,
        )
      return
    }
    // Several pieces landing together should sound like one event.
    if (context.currentTime - (recent[type] ?? -1) < 0.07) return
    recent[type] = context.currentTime
    const [name, speed, loud] = materials[kit] || ['cardPlace', 1, 1],
      v = volume * loud,
      soft = materials[kit] ? name : 'cardSlide'
    if (type === 'place') hit(name, v, delay, speed)
    // A card slides in, but a stone or a tile is set down.
    else if (type === 'slide') hit(soft, v * (materials[kit] ? 0.85 : 0.6), delay, speed)
    else if (type === 'pick') hit(soft, v * 0.35, 0, speed * 1.15)
    else if (type === 'deal')
      for (let i = 0; i < 4; i++) hit(soft, v * (0.5 - i * 0.07), i * 0.085, speed)
    else if (type === 'roll') hit(rolls[kit] || 'dice', volume, 0.06)
    else if (clips[type]) hit(type, type === 'no' ? 0.7 : 0.8)
  }
}
