/**
 * Los sonidos de la escena, sintetizados con Web Audio.
 *
 * Diecisiete efectos y cero kilobytes descargados: son osciladores y ruido
 * filtrado, no archivos. El contexto se crea en el primer clic del visitante,
 * que es lo que exigen los navegadores.
 */

type ToneOpts = { type?: OscillatorType; vol?: number; to?: number; at?: number; vib?: number }
type NoiseOpts = { f?: number; q?: number; kind?: BiquadFilterType; vol?: number; at?: number; to?: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

export class Sound {
  private ac: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null
  muted = false

  /** Despierta el audio. Hay que llamarlo desde un gesto del visitante. */
  resume() {
    if (!this.ac) {
      const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return
      this.ac = new Ctor()
      this.master = this.ac.createGain()
      this.master.gain.value = 0.55
      this.master.connect(this.ac.destination)
    }
    if (this.ac.state === 'suspended') void this.ac.resume()
  }

  close() {
    void this.ac?.close()
    this.ac = null
  }

  private tone(f: number, dur: number, o: ToneOpts = {}) {
    const { type = 'square', vol = 0.15, to, at = 0, vib = 0 } = o
    if (this.muted || !this.ac || !this.master) return
    const t = this.ac.currentTime + at
    const osc = this.ac.createOscillator()
    const gain = this.ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(f, t)
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
    if (vib) {
      const lfo = this.ac.createOscillator()
      const lfoGain = this.ac.createGain()
      lfo.frequency.value = vib
      lfoGain.gain.value = f * 0.06
      lfo.connect(lfoGain).connect(osc.frequency)
      lfo.start(t)
      lfo.stop(t + dur)
    }
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(vol, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(gain).connect(this.master)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private noise(dur: number, o: NoiseOpts = {}) {
    const { f = 1000, q = 1, kind = 'bandpass', vol = 0.2, at = 0, to } = o
    if (this.muted || !this.ac || !this.master) return
    if (!this.noiseBuf) {
      this.noiseBuf = this.ac.createBuffer(1, this.ac.sampleRate * 2, this.ac.sampleRate)
      const data = this.noiseBuf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const t = this.ac.currentTime + at
    const src = this.ac.createBufferSource()
    const filter = this.ac.createBiquadFilter()
    const gain = this.ac.createGain()
    src.buffer = this.noiseBuf
    filter.type = kind
    filter.frequency.setValueAtTime(f, t)
    filter.Q.value = q
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(vol, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filter).connect(gain).connect(this.master)
    src.start(t, Math.random())
    src.stop(t + dur + 0.02)
  }

  jump = () => this.tone(260, 0.22, { to: 820, vol: 0.12 })
  coin = () => {
    this.tone(1175, 0.08, { vol: 0.1 })
    this.tone(1760, 0.35, { vol: 0.1, at: 0.08 })
  }
  chime = () => [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.5, { type: 'triangle', vol: 0.12, at: i * 0.09 }))
  chord = () => [440, 554, 659, 880].forEach((f, i) => this.tone(f, 1.4, { type: 'sine', vol: 0.09, at: i * 0.04 }))
  roar = (k = 1) => {
    this.noise(1.1 * k, { f: 900, to: 180, kind: 'lowpass', vol: 0.35 })
    this.tone(110, 1.1 * k, { type: 'sawtooth', to: 50, vol: 0.14, vib: 18 })
  }
  click = () => this.noise(0.03, { f: 3000, kind: 'highpass', vol: 0.25 })
  key = () => this.noise(0.025, { f: rnd(2500, 4500), q: 2, vol: 0.06 })
  slurp = () => {
    this.noise(0.5, { f: 700, to: 1600, q: 4, vol: 0.18 })
    this.noise(0.25, { f: 900, q: 6, vol: 0.1, at: 0.5 })
  }
  rustle = () => {
    for (let i = 0; i < 6; i++) this.noise(0.09, { f: rnd(3000, 6000), kind: 'highpass', vol: 0.07, at: i * 0.06 })
  }
  power = () => this.tone(180, 0.5, { type: 'triangle', to: 900, vol: 0.12 })
  pop = () => this.tone(600, 0.08, { type: 'sine', to: 1200, vol: 0.12 })
  kick = () => this.tone(130, 0.18, { type: 'sine', to: 40, vol: 0.35 })
  hat = () => this.noise(0.04, { f: 8000, kind: 'highpass', vol: 0.06 })
}
