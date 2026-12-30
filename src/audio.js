// Short paper rustles and damped wooden taps. Reuse one noise buffer per page.
export function createEffects(context) {
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.2), context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function strike(delay, frequency, duration, volume, paper = false) {
    const t = context.currentTime + delay
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume, t + duration * 0.14)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    gain.connect(context.destination)
    const source = paper ? context.createBufferSource() : context.createOscillator()
    if (paper) {
      source.buffer = noise
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(frequency, t)
      filter.frequency.exponentialRampToValueAtTime(frequency * 0.36, t + duration)
      source.connect(filter).connect(gain)
    } else {
      source.frequency.setValueAtTime(frequency, t)
      source.frequency.exponentialRampToValueAtTime(frequency * 0.72, t + duration)
      source.connect(gain)
    }
    source.start(t)
    source.stop(t + duration)
  }
  return (type) => {
    if (type === 'tap') return strike(0, 420, 0.046, 0.055)
    if (type === 'success') {
      strike(0, 780, 0.11, 0.06)
      strike(0.075, 1180, 0.16, 0.055)
      return
    }
    for (let i = 0; i < (type === 'deal' ? 3 : 1); i++) {
      strike(i * 0.067, 3300 + Math.random() * 600, 0.115, 0.16, true)
      strike(i * 0.067 + 0.056, 190, 0.065, 0.08)
    }
  }
}
