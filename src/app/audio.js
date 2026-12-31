// Card sounds built from filtered noise, a soft room and a few warm notes. No audio files.
export function createEffects(context) {
  const rate = context.sampleRate,
    buffer = (seconds, shape) => {
      const b = context.createBuffer(1, Math.ceil(rate * seconds), rate),
        d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length)
      return b
    },
    noise = buffer(0.5, () => 1),
    out = context.createDynamicsCompressor(),
    master = context.createGain(),
    room = context.createConvolver(),
    wet = context.createGain()
  // A short decaying tail makes taps sound like a table in a room.
  room.buffer = buffer(0.28, (t) => (1 - t) ** 3 * 0.5)
  wet.gain.value = 0.16
  master.gain.value = 0.9
  out.threshold.value = -16
  out.ratio.value = 5
  master.connect(out)
  master.connect(room).connect(wet).connect(out)
  out.connect(context.destination)
  const vary = (n, by = 0.08) => n * (1 + (Math.random() * 2 - 1) * by)
  function envelope(at, attack, length, volume) {
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume, at + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    gain.connect(master)
    return gain
  }
  // Paper: a band of noise that sweeps from one pitch to another.
  function paper(delay, from, to, length, volume, attack = 0.004, q = 0.8) {
    const at = context.currentTime + delay,
      source = context.createBufferSource(),
      filter = context.createBiquadFilter()
    source.buffer = noise
    filter.type = 'bandpass'
    filter.Q.value = q
    filter.frequency.setValueAtTime(vary(from), at)
    filter.frequency.exponentialRampToValueAtTime(vary(to), at + length)
    source.connect(filter).connect(envelope(at, attack, length, volume))
    source.start(at, Math.random() * 0.2, length + 0.02)
  }
  // Wood: a low knock that drops in pitch.
  function knock(delay, pitch, length, volume) {
    const at = context.currentTime + delay,
      source = context.createOscillator()
    source.frequency.setValueAtTime(vary(pitch), at)
    source.frequency.exponentialRampToValueAtTime(pitch * 0.55, at + length)
    source.connect(envelope(at, 0.002, length, volume))
    source.start(at)
    source.stop(at + length)
  }
  function note(delay, pitch, length, volume) {
    const at = context.currentTime + delay
    for (const [times, level] of [
      [1, 1],
      [2, 0.28],
      [3.01, 0.09],
    ]) {
      const source = context.createOscillator()
      source.frequency.value = pitch * times
      source.connect(envelope(at, 0.006, length / times ** 0.5, volume * level))
      source.start(at)
      source.stop(at + length)
    }
  }
  const place = (delay = 0, v = 1) => {
    paper(delay, 2600, 1100, 0.05, 0.42 * v, 0.002)
    knock(delay + 0.004, 150, 0.09, 0.34 * v)
  }
  const sounds = {
    tap: () => {
      knock(0, 310, 0.06, 0.34)
      paper(0, 3200, 2200, 0.03, 0.3, 0.001)
    },
    pick: () => paper(0, 1700, 4200, 0.09, 0.75, 0.02),
    slide: () => {
      paper(0, 1500, 3400, 0.12, 0.2, 0.05)
      place(0.1, 0.55)
    },
    place: () => place(vary(0.13, 0.1)),
    deal: () => {
      for (let i = 0; i < 6; i++) {
        paper(i * 0.058, 2100, 4300, 0.055, 0.2, 0.015)
        place(i * 0.058 + 0.035, 0.34)
      }
    },
    // Dice: a handful of quick wooden knocks that settle.
    roll: () => {
      for (const [at, v] of [
        [0, 1],
        [0.07, 0.7],
        [0.13, 0.85],
        [0.21, 0.5],
        [0.3, 0.35],
        [0.36, 0.2],
      ]) {
        knock(at, 420, 0.05, 0.4 * v)
        paper(at, 2800, 1900, 0.03, 0.34 * v, 0.001)
      }
    },
    no: () => {
      knock(0, 128, 0.09, 0.26)
      knock(0.085, 104, 0.11, 0.22)
    },
    hint: () => {
      note(0, 659.3, 0.5, 0.1)
      note(0.12, 880, 0.7, 0.09)
    },
    success: () =>
      [523.3, 659.3, 784, 1046.5].forEach((pitch, i) => note(i * 0.085, pitch, 0.75, 0.13)),
  }
  let recent = {}
  return (type) => {
    // Several cards landing together should sound like one event.
    if (context.currentTime - (recent[type] ?? -1) < 0.045) return
    recent[type] = context.currentTime
    sounds[type]?.()
  }
}
